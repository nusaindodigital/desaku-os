import { redirect } from "next/navigation";
import { getCurrentSession } from "@/server/auth/session";
import { getActiveWorkspace } from "@/server/tenants/active-workspace";
import { SignOutButton } from "@/components/sign-out-button";
import { GovernmentOrganizationManager } from "./government-organization-manager";
export const dynamic="force-dynamic";
export default async function GovernmentOrganizationPage(){
 const session=await getCurrentSession();if(!session)redirect("/login");
 const workspace=await getActiveWorkspace();if(!workspace)redirect("/workspaces");
 return <main className="workspace-page"><div className="workspace-brand"><div className="login-logo">D</div><div><div className="eyebrow">PEMERINTAHAN · ORGANISASI</div><strong>{workspace.name}</strong></div></div><h1>Organisasi Pemerintahan Desa</h1><p className="workspace-intro">Catat unit organisasi dan riwayat penugasan jabatan. Susunan dan nomenklatur mengikuti dokumen resmi desa yang telah diverifikasi.</p><GovernmentOrganizationManager/><SignOutButton className="workspace-signout" label="Keluar dari akun"/></main>;
}
