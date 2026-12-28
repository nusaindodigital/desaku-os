import { redirect } from "next/navigation";
import { getCurrentSession } from "@/server/auth/session";
import { createClient } from "@/lib/supabase/server";
import { VillageProfileForm } from "./village-profile-form";
import { SignOutButton } from "@/components/sign-out-button";

export const dynamic = "force-dynamic";
type Workspace = { id: string; slug: string; name: string };

export default async function VillageOnboardingPage() {
  const user = await getCurrentSession();
  if (!user) redirect("/login");
  const supabase = await createClient();
  const { data } = await supabase.from("tenant_memberships")
    .select("tenant_id, tenants!inner(id, slug, name, status)")
    .eq("user_id", user.id).eq("status", "active").eq("tenants.status", "provisioning");
  const workspaces: Workspace[] = (data ?? []).flatMap((membership) => {
    const tenant = membership.tenants as unknown as { id: string; slug: string; name: string; status: string } | null;
    return tenant ? [{ id: tenant.id, slug: tenant.slug, name: tenant.name }] : [];
  });

  return <main className="workspace-page"><div className="workspace-brand"><div className="login-logo">D</div><div className="eyebrow">DESAKU OS · PENYIAPAN DESA</div></div><h1>Lengkapi profil desa</h1><p className="workspace-intro">Isi identitas dan alamat pemerintahan desa. Simpanan pertama berstatus draf; data belum terverifikasi dan workspace belum aktif.</p>{workspaces.length ? <VillageProfileForm workspaces={workspaces} /> : <div className="workspace-empty"><strong>Tidak ada workspace yang perlu disiapkan.</strong><p>Jika baru menerima akses, hubungi administrator platform.</p></div>}<SignOutButton className="workspace-signout" label="Keluar dari akun" /></main>;
}
