import {redirect} from "next/navigation";
import {getCurrentSession} from "@/server/auth/session";
import {getDatabasePool} from "@/server/db/pool";
import {withUserTransaction} from "@/server/db/with-user-transaction";
import {VillageProfileForm} from "./village-profile-form";
import {SignOutButton} from "@/components/sign-out-button";
export const dynamic="force-dynamic";
type Workspace={id:string;slug:string;name:string};
export default async function VillageOnboardingPage(){
 const session=await getCurrentSession();if(!session)redirect("/login");
 const workspaces=await withUserTransaction(getDatabasePool(),session.user.id,async c=>{
  const q=await c.query<Workspace>(`SELECT t.id,t.slug,t.name FROM tenant_memberships m JOIN tenants t ON t.id=m.tenant_id JOIN membership_roles mr ON mr.tenant_id=m.tenant_id AND mr.membership_id=m.id JOIN roles r ON r.tenant_id=mr.tenant_id AND r.id=mr.role_id JOIN role_permissions rp ON rp.tenant_id=r.tenant_id AND rp.role_id=r.id WHERE m.user_id=$1 AND m.status='active' AND t.status='provisioning' AND rp.permission_code='village_profile.manage' GROUP BY t.id,t.slug,t.name ORDER BY t.name`,[session.user.id]);return q.rows;
 });
 return <main className="workspace-page"><div className="workspace-brand"><div className="login-logo">D</div><div className="eyebrow">DESAKU OS · PENYIAPAN DESA</div></div><h1>Lengkapi profil desa</h1><p className="workspace-intro">Isi identitas dan alamat pemerintahan desa. Simpanan pertama berstatus draf; data belum terverifikasi dan workspace belum aktif.</p>{workspaces.length?<VillageProfileForm workspaces={workspaces}/>:<div className="workspace-empty"><strong>Tidak ada workspace yang perlu disiapkan.</strong><p>Jika baru menerima akses, hubungi administrator platform.</p></div>}<SignOutButton className="workspace-signout" label="Keluar dari akun"/></main>
}