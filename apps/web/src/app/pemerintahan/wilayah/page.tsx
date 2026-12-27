import { redirect } from "next/navigation";
import { getCurrentSession } from "@/server/auth/session";
import { getActiveWorkspace } from "@/server/tenants/active-workspace";
import { TerritoryManager } from "./territory-manager";
import { SignOutButton } from "@/components/sign-out-button";
export const dynamic = "force-dynamic";
export default async function TerritoryPage() {
  const session = await getCurrentSession();
  if (!session) redirect("/login");
  const workspace = await getActiveWorkspace();
  if (!workspace) redirect("/workspaces");
  return <main className="workspace-page"><div className="workspace-brand"><div className="login-logo">D</div><div><div className="eyebrow">PEMERINTAHAN · DATA WILAYAH</div><strong>{workspace.name}</strong></div></div><h1>Wilayah Desa</h1><p className="workspace-intro">Kelola susunan wilayah dari desa, dusun, RW hingga RT. Perubahan disimpan sebagai data administrasi workspace aktif.</p><TerritoryManager/><SignOutButton className="workspace-signout" label="Keluar dari akun"/></main>;
}
