import { redirect } from "next/navigation";
import { getCurrentSession } from "@/server/auth/session";
import { getCurrentUserWorkspaces } from "@/server/tenants/workspaces";
import { WorkspacePicker } from "./workspace-picker";
import { SignOutButton } from "@/components/sign-out-button";

export const dynamic = "force-dynamic";

export default async function WorkspacesPage() {
  const current = await getCurrentSession();
  if (!current) redirect("/login");
  const workspaces = await getCurrentUserWorkspaces();

  return (
    <main className="workspace-page">
      <div className="workspace-brand"><div className="login-logo">D</div><div className="eyebrow">DESAKU OS · WORKSPACE</div></div>
      <h1>Pilih workspace desa</h1>
      <p className="workspace-intro">Halo, {(current.user_metadata?.full_name as string | undefined) || current.email || "Pengguna"}. Pilih desa yang akan Anda kelola. Akses hanya diberikan untuk keanggotaan yang aktif.</p>
      {workspaces.length ? <WorkspacePicker workspaces={workspaces}/> : <div className="workspace-empty"><strong>Belum ada workspace yang terhubung.</strong><p>Akun Anda belum memiliki keanggotaan desa aktif. Hubungi administrator platform untuk proses undangan dan aktivasi.</p></div>}
      <p className="workspace-intro">Workspace baru yang masih dalam tahap penyiapan dapat dilengkapi melalui <a href="/onboarding/village" style={{color:"var(--green)",fontWeight:700}}>formulir profil desa</a>.</p><SignOutButton className="workspace-signout" label="Keluar dari akun" />
    </main>
  );
}
