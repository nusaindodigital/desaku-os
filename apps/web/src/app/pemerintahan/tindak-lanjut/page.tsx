import { redirect } from "next/navigation";
import { getCurrentSession } from "@/server/auth/session";
import { getActiveWorkspace } from "@/server/tenants/active-workspace";
import { FollowupManager } from "./followup-manager";
export const dynamic="force-dynamic";
export default async function FollowupsPage(){const session=await getCurrentSession();if(!session)redirect("/login");const workspace=await getActiveWorkspace();if(!workspace)redirect("/workspaces");return <main className="content"><div className="welcome"><div><div className="eyebrow">Pemerintahan / Musyawarah</div><h1>Tindak lanjut keputusan</h1><p className="subtitle">Pantau tugas, penanggung jawab, tenggat, dan bukti penyelesaian keputusan rapat.</p></div></div><FollowupManager/></main>}
