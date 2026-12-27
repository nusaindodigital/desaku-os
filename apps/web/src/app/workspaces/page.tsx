import { redirect } from "next/navigation";
import { getCurrentSession } from "@/server/auth/session";
import { getCurrentUserWorkspaces } from "@/server/tenants/workspaces";
import { WorkspacePicker } from "./workspace-picker";

export const dynamic = "force-dynamic";

export default async function WorkspacesPage() {
  const current = await getCurrentSession();
  if (!current) redirect("/login");
  const workspaces = await getCurrentUserWorkspaces();

  return (
    <main className="workspace-page">
      <div className="workspace-brand"><div className="login-logo">D</div><div className="eyebrow">DESAKU OS · WORKSPACE</div></div>
      <h1>Pilih workspace desa</h1>
      <p className="workspace-intro">Halo, {current.user.name}. Pilih desa yang akan Anda kelola. Akses hanya diberikan untuk keanggotaan yang aktif.</p>
      {workspaces.length ? <WorkspacePicker workspaces={workspaces}/> : <div className="workspace-empty"><strong>Belum ada workspace yang terhubung.</strong><p>Akun Anda belum memiliki keanggotaan desa aktif. Hubungi administrator platform untuk proses undangan dan aktivasi.</p></div>}
      <form action="/api/auth/sign-out" method="post"><button className="workspace-signout" type="submit">Keluar dari akun</button></form>
    </main>
  );
}
