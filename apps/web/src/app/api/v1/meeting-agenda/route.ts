import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/server/auth/session";
import { getDatabasePool } from "@/server/db/pool";
import { withUserTenantTransaction } from "@/server/db/with-user-tenant-transaction";
import { getActiveWorkspace } from "@/server/tenants/active-workspace";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
type Client=import("pg").PoolClient;

function sameOrigin(req:NextRequest){try{const origin=req.headers.get("origin");return !!origin&&new URL(origin).origin===new URL(process.env.BETTER_AUTH_URL||"http://localhost:3000").origin}catch{return false}}
async function context(){const session=await getCurrentSession();if(!session)return{error:NextResponse.json({error:"unauthenticated"},{status:401})};const workspace=await getActiveWorkspace();if(!workspace)return{error:NextResponse.json({error:"active_workspace_required"},{status:409})};return{session,workspace}}
async function authorized(userId:string,tenantId:string,permission:string,work:(client:Client)=>Promise<unknown>){return withUserTenantTransaction(getDatabasePool(),userId,tenantId,async client=>{const q=await client.query(`SELECT 1 FROM tenant_memberships m JOIN membership_roles mr ON mr.tenant_id=m.tenant_id AND mr.membership_id=m.id JOIN roles r ON r.tenant_id=mr.tenant_id AND r.id=mr.role_id JOIN role_permissions rp ON rp.tenant_id=r.tenant_id AND rp.role_id=r.id WHERE m.tenant_id=$1 AND m.user_id=$2 AND m.status='active' AND rp.permission_code=$3 LIMIT 1`,[tenantId,userId,permission]);return q.rowCount===1?work(client):{denied:true}})}

export async function GET(req:NextRequest){
 const c=await context();if("error"in c)return c.error;
 const meetingId=req.nextUrl.searchParams.get("meetingId");if(!meetingId||!UUID.test(meetingId))return NextResponse.json({error:"invalid_meeting_id"},{status:400});
 try{const result=await authorized(c.session.user.id,c.workspace.id,"meetings.read",async client=>{const q=await client.query(`SELECT a.id,a.meeting_id AS "meetingId",a.sequence_no AS "sequenceNo",a.title,a.discussion_notes AS "discussionNotes",a.outcome_summary AS "outcomeSummary" FROM meeting_agenda_items a JOIN governance_meetings m ON m.tenant_id=a.tenant_id AND m.id=a.meeting_id WHERE a.tenant_id=$1 AND a.meeting_id=$2 AND m.confidentiality IN ('public','internal') ORDER BY a.sequence_no`,[c.workspace.id,meetingId]);return q.rows});if(result&&typeof result==="object"&&"denied"in result)return NextResponse.json({error:"forbidden"},{status:403});return NextResponse.json({data:result})}catch{return NextResponse.json({error:"agenda_unavailable"},{status:503})}
}

export async function POST(req:NextRequest){
 const c=await context();if("error"in c)return c.error;if(!sameOrigin(req))return NextResponse.json({error:"invalid_origin"},{status:403});
 let b:Record<string,unknown>;try{b=await req.json();if(!b||typeof b!=="object"||Array.isArray(b))throw Error()}catch{return NextResponse.json({error:"invalid_request"},{status:400})}
 const meetingId=typeof b.meetingId==="string"?b.meetingId:"",title=typeof b.title==="string"?b.title.trim():"",sequenceNo=b.sequenceNo,notes=typeof b.discussionNotes==="string"?b.discussionNotes.trim():"";
 if(!UUID.test(meetingId)||title.length<2||title.length>240||!Number.isInteger(sequenceNo)||Number(sequenceNo)<1||Number(sequenceNo)>100||notes.length>8000)return NextResponse.json({error:"invalid_agenda_fields"},{status:400});
 try{const result=await authorized(c.session.user.id,c.workspace.id,"meetings.manage",async client=>{const m=await client.query("SELECT 1 FROM governance_meetings WHERE tenant_id=$1 AND id=$2 AND status IN ('draft','scheduled') AND confidentiality IN ('public','internal')",[c.workspace.id,meetingId]);if(!m.rowCount)return{meetingUnavailable:true};const q=await client.query(`INSERT INTO meeting_agenda_items(tenant_id,meeting_id,sequence_no,title,discussion_notes) VALUES($1,$2,$3,$4,$5) RETURNING id,meeting_id AS "meetingId",sequence_no AS "sequenceNo",title,discussion_notes AS "discussionNotes"`,[c.workspace.id,meetingId,sequenceNo,title,notes||null]);await client.query(`INSERT INTO audit_events(tenant_id,actor_user_id,action,object_type,object_id,outcome,reason) VALUES($1,$2,'meeting.agenda.create','meeting_agenda_item',$3,'success','Agenda item created')`,[c.workspace.id,c.session.user.id,q.rows[0].id]);return q.rows[0]});if(result&&typeof result==="object"&&"denied"in result)return NextResponse.json({error:"forbidden"},{status:403});if(result&&typeof result==="object"&&"meetingUnavailable"in result)return NextResponse.json({error:"meeting_not_available"},{status:422});return NextResponse.json({data:result},{status:201})}catch(e){if(typeof e==="object"&&e!==null&&"code"in e&&(e as {code?:string}).code==="23505")return NextResponse.json({error:"agenda_sequence_exists"},{status:409});return NextResponse.json({error:"agenda_create_unavailable"},{status:503})}
}

export async function PATCH(req:NextRequest){
 const c=await context();if("error"in c)return c.error;if(!sameOrigin(req))return NextResponse.json({error:"invalid_origin"},{status:403});
 let b:Record<string,unknown>;try{b=await req.json();if(!b||typeof b!=="object"||Array.isArray(b))throw Error()}catch{return NextResponse.json({error:"invalid_request"},{status:400})}
 const id=typeof b.id==="string"?b.id:"",title=typeof b.title==="string"?b.title.trim():"",notes=typeof b.discussionNotes==="string"?b.discussionNotes.trim():"",outcome=typeof b.outcomeSummary==="string"?b.outcomeSummary.trim():"";
 if(!UUID.test(id)||title.length<2||title.length>240||notes.length>8000||outcome.length>4000)return NextResponse.json({error:"invalid_agenda_update"},{status:400});
 try{const result=await authorized(c.session.user.id,c.workspace.id,"meetings.manage",async client=>{const q=await client.query(`UPDATE meeting_agenda_items a SET title=$3,discussion_notes=$4,outcome_summary=$5 WHERE a.tenant_id=$1 AND a.id=$2 AND EXISTS(SELECT 1 FROM governance_meetings m WHERE m.tenant_id=a.tenant_id AND m.id=a.meeting_id AND m.status IN ('draft','scheduled','ongoing') AND m.confidentiality IN ('public','internal')) RETURNING a.id`,[c.workspace.id,id,title,notes||null,outcome||null]);if(!q.rowCount)return{notFound:true};await client.query(`INSERT INTO audit_events(tenant_id,actor_user_id,action,object_type,object_id,outcome,reason) VALUES($1,$2,'meeting.agenda.update','meeting_agenda_item',$3,'success','Agenda item updated')`,[c.workspace.id,c.session.user.id,id]);return{success:true}});if(result&&typeof result==="object"&&"denied"in result)return NextResponse.json({error:"forbidden"},{status:403});if(result&&typeof result==="object"&&"notFound"in result)return NextResponse.json({error:"agenda_item_not_found"},{status:404});return NextResponse.json({data:result})}catch{return NextResponse.json({error:"agenda_update_unavailable"},{status:503})}
}
