import { NextResponse } from "next/server";
import { getCurrentSession } from "@/server/auth/session";
import { getDatabasePool } from "@/server/db/pool";
import { withUserTenantTransaction } from "@/server/db/with-user-tenant-transaction";
import { getActiveWorkspace } from "@/server/tenants/active-workspace";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(){
 const session=await getCurrentSession();if(!session)return NextResponse.json({error:"unauthenticated"},{status:401});
 const workspace=await getActiveWorkspace();if(!workspace)return NextResponse.json({error:"active_workspace_required"},{status:409});
 try{return await withUserTenantTransaction(getDatabasePool(),session.user.id,workspace.id,async client=>{
  const access=await client.query("SELECT 1 FROM tenant_memberships m JOIN membership_roles mr ON mr.tenant_id=m.tenant_id AND mr.membership_id=m.id JOIN roles r ON r.tenant_id=mr.tenant_id AND r.id=mr.role_id JOIN role_permissions rp ON rp.tenant_id=r.tenant_id AND rp.role_id=r.id WHERE m.tenant_id=$1 AND m.user_id=$2 AND m.status='active' AND rp.permission_code='meetings.followup' LIMIT 1",[workspace.id,session.user.id]);
  if(!access.rowCount)return NextResponse.json({error:"forbidden"},{status:403});
  const q=await client.query("SELECT d.id,d.decision_text AS decision_text,m.title AS meeting_title FROM meeting_decisions d JOIN governance_meetings m ON m.tenant_id=d.tenant_id AND m.id=d.meeting_id WHERE d.tenant_id=$1 AND m.confidentiality IN ('public','internal') ORDER BY m.scheduled_at DESC LIMIT 300",[workspace.id]);
  return NextResponse.json({data:q.rows});
 })}catch{return NextResponse.json({error:"meeting_decisions_unavailable"},{status:503})}
}
