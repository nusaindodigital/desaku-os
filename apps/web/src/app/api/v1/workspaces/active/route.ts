import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/server/auth/session";
import { getDatabasePool } from "@/server/db/pool";
import { withUserTransaction } from "@/server/db/with-user-transaction";
import { activeWorkspaceCookie, signTenantId } from "@/server/tenants/active-workspace";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const current = await getCurrentSession();
  if (!current) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });

  const origin = request.headers.get("origin");
  const expectedOrigin = process.env.BETTER_AUTH_URL || "http://localhost:3000";
  if (!origin || new URL(origin).origin !== new URL(expectedOrigin).origin) {
    return NextResponse.json({ error: "invalid_origin" }, { status: 403 });
  }

  let body: unknown;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  const tenantId = typeof body === "object" && body !== null && "tenantId" in body
    ? (body as { tenantId?: unknown }).tenantId
    : null;
  if (typeof tenantId !== "string" || !/^[0-9a-f-]{36}$/i.test(tenantId)) {
    return NextResponse.json({ error: "invalid_workspace" }, { status: 400 });
  }

  try {
    const allowed = await withUserTransaction(getDatabasePool(), current.user.id, async (client) => {
      const result = await client.query(
        `SELECT 1
         FROM public.tenant_memberships AS membership
         JOIN public.tenants AS tenant ON tenant.id = membership.tenant_id
         WHERE membership.user_id = $1 AND membership.tenant_id = $2
           AND membership.status = 'active' AND tenant.status = 'active'
         LIMIT 1`,
        [current.user.id, tenantId],
      );
      return result.rowCount === 1;
    });
    if (!allowed) return NextResponse.json({ error: "workspace_not_available" }, { status: 403 });

    const response = NextResponse.json({ success: true });
    response.cookies.set(activeWorkspaceCookie, signTenantId(tenantId), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 12,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "workspace_selection_unavailable" }, { status: 503 });
  }
}
