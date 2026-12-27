import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { getCurrentSession } from "@/server/auth/session";
import { getDatabasePool } from "@/server/db/pool";
import { withUserTransaction } from "@/server/db/with-user-transaction";

const COOKIE_NAME = "desaku_active_tenant";

function signature(tenantId: string): string {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("BETTER_AUTH_SECRET must contain at least 32 characters");
  return createHmac("sha256", secret).update(tenantId).digest("base64url");
}

export function signTenantId(tenantId: string): string {
  return `${tenantId}.${signature(tenantId)}`;
}

function verifySignedTenant(value: string): string | null {
  const [tenantId, supplied, ...extra] = value.split(".");
  if (!tenantId || !supplied || extra.length || !/^[0-9a-f-]{36}$/i.test(tenantId)) return null;
  const expected = Buffer.from(signature(tenantId));
  const actual = Buffer.from(supplied);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  return tenantId;
}

export async function getActiveWorkspace() {
  const current = await getCurrentSession();
  if (!current) return null;

  const cookieStore = await cookies();
  const raw = cookieStore.get(COOKIE_NAME)?.value;
  if (!raw) return null;
  const tenantId = verifySignedTenant(raw);
  if (!tenantId) return null;

  return withUserTransaction(getDatabasePool(), current.user.id, async (client) => {
    const result = await client.query(
      `SELECT tenant.id, tenant.slug, tenant.name, tenant.timezone
       FROM public.tenant_memberships AS membership
       JOIN public.tenants AS tenant ON tenant.id = membership.tenant_id
       WHERE membership.user_id = $1
         AND membership.tenant_id = $2
         AND membership.status = 'active'
         AND tenant.status = 'active'
       LIMIT 1`,
      [current.user.id, tenantId],
    );
    return result.rows[0] ?? null;
  });
}

export const activeWorkspaceCookie = COOKIE_NAME;
