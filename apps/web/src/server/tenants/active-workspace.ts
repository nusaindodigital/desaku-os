import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { getCurrentSession } from "@/server/auth/session";

const COOKIE_NAME = "desaku_active_tenant";

export async function getActiveWorkspace() {
  const user = await getCurrentSession();
  if (!user) return null;
  const tenantId = (await cookies()).get(COOKIE_NAME)?.value;
  if (!tenantId || !/^[0-9a-f-]{36}$/i.test(tenantId)) return null;

  const supabase = await createClient();
  const { data, error } = await supabase.from("tenant_memberships")
    .select("tenant_id, tenants!inner(id, slug, name, timezone, status)")
    .eq("user_id", user.id).eq("tenant_id", tenantId)
    .eq("status", "active").eq("tenants.status", "active").maybeSingle();
  if (error || !data) return null;
  const tenant = data.tenants as unknown as { id: string; slug: string; name: string; timezone: string; status: string };
  return { id: tenant.id, slug: tenant.slug, name: tenant.name, timezone: tenant.timezone };
}

export const activeWorkspaceCookie = COOKIE_NAME;
