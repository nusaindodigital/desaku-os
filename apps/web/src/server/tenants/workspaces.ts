import { getCurrentSession } from "@/server/auth/session";
import { getDatabasePool } from "@/server/db/pool";
import { withUserTransaction } from "@/server/db/with-user-transaction";

export type UserWorkspace = {
  id: string;
  slug: string;
  name: string;
  timezone: string;
};

export async function getCurrentUserWorkspaces(): Promise<UserWorkspace[]> {
  const current = await getCurrentSession();
  if (!current) return [];

  return withUserTransaction(getDatabasePool(), current.user.id, async (client) => {
    const result = await client.query<UserWorkspace>(
      `SELECT tenant.id, tenant.slug, tenant.name, tenant.timezone
       FROM public.tenant_memberships AS membership
       JOIN public.tenants AS tenant ON tenant.id = membership.tenant_id
       WHERE membership.user_id = $1
         AND membership.status = 'active'
         AND tenant.status = 'active'
       ORDER BY tenant.name ASC`,
      [current.user.id],
    );
    return result.rows;
  });
}
