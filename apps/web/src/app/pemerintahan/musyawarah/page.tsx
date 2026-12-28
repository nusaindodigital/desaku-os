import { redirect } from "next/navigation";
import { getCurrentSession } from "@/server/auth/session";
import { getActiveWorkspace } from "@/server/tenants/active-workspace";
import { MeetingManager } from "./meeting-manager";
export const dynamic="force-dynamic";
export default async function MeetingsPage(){const session=await getCurrentSession();if(!session)redirect("/login");const workspace=await getActiveWorkspace();if(!workspace)redirect("/workspaces");return <main className="content"><div className="welcome"><div><div className="eyebrow">Pemerintahan / Musyawarah</div><h1>Rapat dan musyawarah</h1><p className="subtitle">Kelola jadwal, agenda, peserta, kehadiran, dan catatan keputusan dalam satu alur.</p></div></div><MeetingManager/></main>}
