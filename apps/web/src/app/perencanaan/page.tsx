import { redirect } from "next/navigation";
import { getCurrentSession } from "@/server/auth/session";
import { getActiveWorkspace } from "@/server/tenants/active-workspace";
import { PlanningManager } from "./planning-manager";

export const dynamic = "force-dynamic";
export default async function PlanningPage() {
 const session=await getCurrentSession();if(!session)redirect("/login");
 const workspace=await getActiveWorkspace();if(!workspace)redirect("/workspaces");
 return <main className="content">
  <div className="welcome"><div><div className="eyebrow">Perencanaan desa</div><h1>RPJMDes & RKPDes</h1><p className="subtitle">Kelola siklus perencanaan, usulan kegiatan, dan tindak lanjut hasil musyawarah.</p></div><span className="date-pill">{workspace.name}</span></div>
  <PlanningManager />
 </main>;
}
