import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/server/auth/session";
import { getDatabasePool } from "@/server/db/pool";
import { withUserTenantTransaction } from "@/server/db/with-user-tenant-transaction";
import { getActiveWorkspace } from "@/server/tenants/active-workspace";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const TYPES = ["bpd_internal", "bpd_with_village", "musyawarah_desa", "musyawarah_perencanaan", "coordination", "public_consultation", "other"] as const;
const CONFIDENTIALITY = ["public", "internal", "confidential", "restricted"] as const;
const STATUSES = ["draft", "scheduled", "ongoing", "completed", "cancelled"] as const;
type Client = import("pg").PoolClient;

function sameOrigin(req: NextRequest) {
  try {
    const origin = req.headers.get("origin");
    return !!origin && new URL(origin).origin === new URL(process.env.BETTER_AUTH_URL || "http://localhost:3000").origin;
  } catch { return false; }
}

async function context() {
  const session = await getCurrentSession();
  if (!session) return { error: NextResponse.json({ error: "unauthenticated" }, { status: 401 }) };
  const workspace = await getActiveWorkspace();
  if (!workspace) return { error: NextResponse.json({ error: "active_workspace_required" }, { status: 409 }) };
  return { session, workspace };
}

async function authorized(userId: string, tenantId: string, permission: string, work: (client: Client) => Promise<unknown>) {
  return withUserTenantTransaction(getDatabasePool(), userId, tenantId, async (client) => {
    const q = await client.query(
      `SELECT 1 FROM tenant_memberships m
       JOIN membership_roles mr ON mr.tenant_id=m.tenant_id AND mr.membership_id=m.id
       JOIN roles r ON r.tenant_id=mr.tenant_id AND r.id=mr.role_id
       JOIN role_permissions rp ON rp.tenant_id=r.tenant_id AND rp.role_id=r.id
       WHERE m.tenant_id=$1 AND m.user_id=$2 AND m.status='active'
         AND rp.permission_code=$3 LIMIT 1`,
      [tenantId, userId, permission],
    );
    return q.rowCount === 1 ? work(client) : { denied: true };
  });
}

export async function GET() {
  const c = await context();
  if ("error" in c) return c.error;
  try {
    const result = await authorized(c.session.user.id, c.workspace.id, "meetings.read", async (client) => {
      const q = await client.query(
        `SELECT id, meeting_type AS "meetingType", title, purpose, scheduled_at AS "scheduledAt",
                location, confidentiality, status, institution_id AS "institutionId",
                minutes_document_id AS "minutesDocumentId", created_at AS "createdAt"
         FROM governance_meetings
         WHERE tenant_id=$1 AND confidentiality IN ('public','internal')
         ORDER BY scheduled_at DESC LIMIT 300`,
        [c.workspace.id],
      );
      return q.rows;
    });
    if (result && typeof result === "object" && "denied" in result) return NextResponse.json({ error: "forbidden" }, { status: 403 });
    return NextResponse.json({ data: result });
  } catch { return NextResponse.json({ error: "meetings_unavailable" }, { status: 503 }); }
}

export async function POST(req: NextRequest) {
  const c = await context();
  if ("error" in c) return c.error;
  if (!sameOrigin(req)) return NextResponse.json({ error: "invalid_origin" }, { status: 403 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error();
  } catch { return NextResponse.json({ error: "invalid_request" }, { status: 400 }); }

  const meetingType = body.meetingType;
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const purpose = typeof body.purpose === "string" ? body.purpose.trim() : "";
  const location = typeof body.location === "string" ? body.location.trim() : "";
  const confidentiality = body.confidentiality ?? "internal";
  const scheduledAt = typeof body.scheduledAt === "string" ? body.scheduledAt : "";
  const institutionId = body.institutionId === null || body.institutionId === "" || body.institutionId === undefined ? null : body.institutionId;
  const status = body.status ?? "draft";

  if (!TYPES.includes(meetingType as typeof TYPES[number]) ||
      title.length < 3 || title.length > 200 || purpose.length > 3000 || location.length > 240 ||
      !CONFIDENTIALITY.includes(confidentiality as typeof CONFIDENTIALITY[number]) ||
      !STATUSES.slice(0, 2).includes(status as typeof STATUSES[number]) ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/.test(scheduledAt) ||
      (institutionId !== null && (typeof institutionId !== "string" || !UUID.test(institutionId)))) {
    return NextResponse.json({ error: "invalid_meeting_fields" }, { status: 400 });
  }

  try {
    const result = await authorized(c.session.user.id, c.workspace.id, "meetings.manage", async (client) => {
      if (institutionId) {
        const institution = await client.query(
          "SELECT 1 FROM village_institutions WHERE tenant_id=$1 AND id=$2 AND status='active'",
          [c.workspace.id, institutionId],
        );
        if (!institution.rowCount) return { institutionUnavailable: true };
      }
      const inserted = await client.query(
        `INSERT INTO governance_meetings
          (tenant_id,institution_id,meeting_type,title,purpose,scheduled_at,location,confidentiality,status,created_by_user_id)
         VALUES ($1,$2,$3,$4,$5,$6::timestamptz,$7,$8,$9,$10)
         RETURNING id,meeting_type AS "meetingType",title,purpose,scheduled_at AS "scheduledAt",
                   location,confidentiality,status,institution_id AS "institutionId"`,
        [c.workspace.id, institutionId, meetingType, title, purpose || null, scheduledAt, location || null, confidentiality, status, c.session.user.id],
      );
      await client.query(
        `INSERT INTO audit_events(tenant_id,actor_user_id,action,object_type,object_id,outcome,reason)
         VALUES($1,$2,'meeting.create','governance_meeting',$3,'success','Meeting record created')`,
        [c.workspace.id, c.session.user.id, inserted.rows[0].id],
      );
      return inserted.rows[0];
    });
    if (result && typeof result === "object" && "denied" in result) return NextResponse.json({ error: "forbidden" }, { status: 403 });
    if (result && typeof result === "object" && "institutionUnavailable" in result) return NextResponse.json({ error: "institution_not_available" }, { status: 422 });
    return NextResponse.json({ data: result }, { status: 201 });
  } catch { return NextResponse.json({ error: "meeting_create_unavailable" }, { status: 503 }); }
}

export async function PATCH(req: NextRequest) {
  const c = await context();
  if ("error" in c) return c.error;
  if (!sameOrigin(req)) return NextResponse.json({ error: "invalid_origin" }, { status: 403 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error();
  } catch { return NextResponse.json({ error: "invalid_request" }, { status: 400 }); }

  const id = typeof body.id === "string" ? body.id : "";
  const status = body.status;
  if (!UUID.test(id) || !STATUSES.includes(status as typeof STATUSES[number])) {
    return NextResponse.json({ error: "invalid_meeting_update" }, { status: 400 });
  }

  const transitions: Record<string, string[]> = {
    draft: ["scheduled", "cancelled"],
    scheduled: ["ongoing", "cancelled"],
    ongoing: ["completed", "cancelled"],
    completed: [],
    cancelled: [],
  };

  try {
    const result = await authorized(c.session.user.id, c.workspace.id, "meetings.manage", async (client) => {
      const current = await client.query(
        "SELECT status FROM governance_meetings WHERE tenant_id=$1 AND id=$2 FOR UPDATE",
        [c.workspace.id, id],
      );
      if (!current.rowCount) return { notFound: true };
      if (!transitions[current.rows[0].status]?.includes(status as string)) return { invalidTransition: true };
      const updated = await client.query(
        "UPDATE governance_meetings SET status=$3,updated_at=now() WHERE tenant_id=$1 AND id=$2 RETURNING id,status",
        [c.workspace.id, id, status],
      );
      await client.query(
        `INSERT INTO audit_events(tenant_id,actor_user_id,action,object_type,object_id,outcome,reason)
         VALUES($1,$2,'meeting.status.update','governance_meeting',$3,'success',$4)`,
        [c.workspace.id, c.session.user.id, id, "Meeting status changed to " + status],
      );
      return updated.rows[0];
    });
    if (result && typeof result === "object" && "denied" in result) return NextResponse.json({ error: "forbidden" }, { status: 403 });
    if (result && typeof result === "object" && "notFound" in result) return NextResponse.json({ error: "meeting_not_found" }, { status: 404 });
    if (result && typeof result === "object" && "invalidTransition" in result) return NextResponse.json({ error: "invalid_status_transition" }, { status: 409 });
    return NextResponse.json({ data: result });
  } catch { return NextResponse.json({ error: "meeting_update_unavailable" }, { status: 503 }); }
}
