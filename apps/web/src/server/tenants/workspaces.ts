import { createClient } from "@/lib/supabase/server";
import { getCurrentSession } from "@/server/auth/session";

export type UserWorkspace = { id: string; slug: string; name: string; timezone: string };

export async function getCurrentUserWorkspaces(): Promise<UserWorkspace[]> {
  const user = await getCurrentSession();
  if (!user) return [];
  const supabase = await createClient();
  const { data, error } = await supabase.from("tenant_memberships")
    .select("tenant_id, tenants!inner(id, slug, name, timezone, status)")
    .eq("user_id", user.id).eq("status", "active").eq("tenants.status", "active");
  if (error || !data) return [];
  return data.flatMap((membership) => {
    const tenant = membership.tenants as unknown as (UserWorkspace & { status: string }) | null;
    return tenant ? [{ id: tenant.id, slug: tenant.slug, name: tenant.name, timezone: tenant.timezone }] : [];
  }).sort((a, b) => a.name.localeCompare(b.name, "id"));
}
