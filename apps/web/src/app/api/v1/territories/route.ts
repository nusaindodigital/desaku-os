import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/server/auth/session";
import { getDatabasePool } from "@/server/db/pool";
import { withUserTenantTransaction } from "@/server/db/with-user-tenant-transaction";
import { getActiveWorkspace } from "@/server/tenants/active-workspace";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type TerritoryType = "village" | "dusun" | "rw" | "rt";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
function sameOrigin(req: NextRequest) {
  const origin = req.headers.get("origin");
  const expected = process.env.BETTER_AUTH_URL || "http://localhost:3000";
  try { return !!origin && new URL(origin).origin === new URL(expected).origin; }
  catch { return false; }
}
async function access(userId: string, tenantId: string, permission: string, work: (client: import("pg").PoolClient) => Promise<unknown>) {
  return withUserTenantTransaction(getDatabasePool(), userId, tenantId, async (client) => {
    const allowed = await client.query(
      `SELECT 1 FROM tenant_memberships m
       JOIN membership_roles mr ON mr.tenant_id=m.tenant_id AND mr.membership_id=m.id
       JOIN roles r ON r.tenant_id=mr.tenant_id AND r.id=mr.role_id
       JOIN role_permissions rp ON rp.tenant_id=r.tenant_id AND rp.role_id=r.id
       WHERE m.tenant_id=$1 AND m.user_id=$2 AND m.status='active'
         AND rp.permission_code=$3 LIMIT 1`,
      [tenantId, userId, permission],
    );
    if (allowed.rowCount !== 1) return { denied: true };
    return work(client);
  });
}
export async function GET() {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  const workspace = await getActiveWorkspace();
  if (!workspace) return NextResponse.json({ error: "active_workspace_required" }, { status: 409 });
  try {
    const result = await access(session.user.id, workspace.id, "territories.read", async (client) => {
      const rows = await client.query(
        `SELECT id, parent_id AS "parentId", code, name, territory_type AS "territoryType",
                is_active AS "isActive", sort_order AS "sortOrder"
         FROM territories WHERE tenant_id=$1
         ORDER BY CASE territory_type WHEN 'village' THEN 0 WHEN 'dusun' THEN 1 WHEN 'rw' THEN 2 ELSE 3 END,
                  sort_order, code NULLS LAST, name`,
        [workspace.id],
      );
      return rows.rows;
    });
    if (result && typeof result === "object" && "denied" in result) return NextResponse.json({ error: "forbidden" }, { status: 403 });
    return NextResponse.json({ data: result });
  } catch { return NextResponse.json({ error: "territory_lookup_unavailable" }, { status: 503 }); }
}
export async function POST(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  if (!sameOrigin(req)) return NextResponse.json({ error: "invalid_origin" }, { status: 403 });
  const workspace = await getActiveWorkspace();
  if (!workspace) return NextResponse.json({ error: "active_workspace_required" }, { status: 409 });
  let body: Record<string, unknown>;
  try { body = await req.json(); if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error(); }
  catch { return NextResponse.json({ error: "invalid_request" }, { status: 400 }); }
  const type = body.territoryType;
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const code = typeof body.code === "string" ? body.code.trim() : "";
  const parentId = body.parentId === null || body.parentId === "" ? null : body.parentId;
  if (!["village", "dusun", "rw", "rt"].includes(String(type)) || name.length < 1 || name.length > 120 ||
      (code && code.length > 32) || (parentId !== null && (typeof parentId !== "string" || !UUID.test(parentId))) ||
      (type === "village" ? parentId !== null : parentId === null)) {
    return NextResponse.json({ error: "invalid_territory_fields" }, { status: 400 });
  }
  try {
    const result = await access(session.user.id, workspace.id, "territories.manage", async (client) => {
      if (type === "village") {
        const existing = await client.query("SELECT id FROM territories WHERE tenant_id=$1 AND territory_type='village' FOR UPDATE", [workspace.id]);
        if (existing.rowCount) return { conflict: "village_root_exists" };
      } else {
        const parent = await client.query("SELECT territory_type FROM territories WHERE tenant_id=$1 AND id=$2 AND is_active=true", [workspace.id, parentId]);
        const expected = type === "dusun" ? "village" : type === "rw" ? "dusun" : "rw";
        if (parent.rows[0]?.territory_type !== expected) return { invalidParent: true };
      }
      const inserted = await client.query(
        `INSERT INTO territories(tenant_id,parent_id,code,name,territory_type)
         VALUES($1,$2,$3,$4,$5)
         RETURNING id,parent_id AS "parentId",code,name,territory_type AS "territoryType",is_active AS "isActive",sort_order AS "sortOrder"`,
        [workspace.id, parentId, code || null, name, type],
      );
      await client.query(
        "INSERT INTO audit_events(tenant_id,actor_user_id,action,object_type,object_id,outcome,reason) VALUES($1,$2,'territory.create','territory',$3,'success','Territory node created')",
        [workspace.id, session.user.id, inserted.rows[0].id],
      );
      return inserted.rows[0];
    });
    if (result && typeof result === "object" && "denied" in result) return NextResponse.json({ error: "forbidden" }, { status: 403 });
    if (result && typeof result === "object" && "invalidParent" in result) return NextResponse.json({ error: "invalid_parent_for_territory_type" }, { status: 422 });
    if (result && typeof result === "object" && "conflict" in result) return NextResponse.json({ error: "village_root_exists" }, { status: 409 });
    return NextResponse.json({ data: result }, { status: 201 });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && (error as {code:string}).code === "23505") return NextResponse.json({ error: "duplicate_territory_code" }, { status: 409 });
    return NextResponse.json({ error: "territory_create_unavailable" }, { status: 503 });
  }
}
export async function PATCH(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  if (!sameOrigin(req)) return NextResponse.json({ error: "invalid_origin" }, { status: 403 });
  const workspace = await getActiveWorkspace();
  if (!workspace) return NextResponse.json({ error: "active_workspace_required" }, { status: 409 });
  let body: Record<string, unknown>;
  try { body = await req.json(); if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error(); }
  catch { return NextResponse.json({ error: "invalid_request" }, { status: 400 }); }
  const id = typeof body.id === "string" ? body.id : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const code = typeof body.code === "string" ? body.code.trim() : "";
  if (!UUID.test(id) || name.length < 1 || name.length > 120 || (code && code.length > 32)) return NextResponse.json({ error: "invalid_territory_fields" }, { status: 400 });
  try {
    const result = await access(session.user.id, workspace.id, "territories.manage", async (client) => {
      const updated = await client.query(
        `UPDATE territories SET name=$3,code=$4,updated_at=now()
         WHERE tenant_id=$1 AND id=$2 AND is_active=true
         RETURNING id,parent_id AS "parentId",code,name,territory_type AS "territoryType",is_active AS "isActive",sort_order AS "sortOrder"`,
        [workspace.id, id, name, code || null],
      );
      if (!updated.rowCount) return { notFound: true };
      await client.query("INSERT INTO audit_events(tenant_id,actor_user_id,action,object_type,object_id,outcome,reason) VALUES($1,$2,'territory.update','territory',$3,'success','Territory node updated')", [workspace.id, session.user.id, id]);
      return updated.rows[0];
    });
    if (result && typeof result === "object" && "denied" in result) return NextResponse.json({ error: "forbidden" }, { status: 403 });
    if (result && typeof result === "object" && "notFound" in result) return NextResponse.json({ error: "territory_not_found" }, { status: 404 });
    return NextResponse.json({ data: result });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && (error as {code:string}).code === "23505") return NextResponse.json({ error: "duplicate_territory_code" }, { status: 409 });
    return NextResponse.json({ error: "territory_update_unavailable" }, { status: 503 });
  }
}
export async function DELETE(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  if (!sameOrigin(req)) return NextResponse.json({ error: "invalid_origin" }, { status: 403 });
  const workspace = await getActiveWorkspace();
  if (!workspace) return NextResponse.json({ error: "active_workspace_required" }, { status: 409 });
  let body: Record<string, unknown>;
  try { body = await req.json(); if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error(); }
  catch { return NextResponse.json({ error: "invalid_request" }, { status: 400 }); }
  const id = typeof body.id === "string" ? body.id : "";
  if (!UUID.test(id)) return NextResponse.json({ error: "invalid_territory_id" }, { status: 400 });
  try {
    const result = await access(session.user.id, workspace.id, "territories.manage", async (client) => {
      const node = await client.query("SELECT territory_type FROM territories WHERE tenant_id=$1 AND id=$2 AND is_active=true FOR UPDATE", [workspace.id, id]);
      if (!node.rowCount) return { notFound: true };
      const children = await client.query("SELECT 1 FROM territories WHERE tenant_id=$1 AND parent_id=$2 AND is_active=true LIMIT 1", [workspace.id, id]);
      if (children.rowCount) return { hasChildren: true };
      if (node.rows[0].territory_type === "village") return { rootProtected: true };
      await client.query("UPDATE territories SET is_active=false,updated_at=now() WHERE tenant_id=$1 AND id=$2", [workspace.id, id]);
      await client.query("INSERT INTO audit_events(tenant_id,actor_user_id,action,object_type,object_id,outcome,reason) VALUES($1,$2,'territory.deactivate','territory',$3,'success','Territory node deactivated; record retained')", [workspace.id, session.user.id, id]);
      return { success: true };
    });
    if (result && typeof result === "object" && "denied" in result) return NextResponse.json({ error: "forbidden" }, { status: 403 });
    if (result && typeof result === "object" && "notFound" in result) return NextResponse.json({ error: "territory_not_found" }, { status: 404 });
    if (result && typeof result === "object" && "hasChildren" in result) return NextResponse.json({ error: "territory_has_active_children" }, { status: 409 });
    if (result && typeof result === "object" && "rootProtected" in result) return NextResponse.json({ error: "village_root_cannot_be_deactivated" }, { status: 409 });
    return NextResponse.json({ data: result });
  } catch { return NextResponse.json({ error: "territory_deactivation_unavailable" }, { status: 503 }); }
}
