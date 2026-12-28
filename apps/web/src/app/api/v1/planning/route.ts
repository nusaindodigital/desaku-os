import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/server/auth/session";
import { getDatabasePool } from "@/server/db/pool";
import { withUserTenantTransaction } from "@/server/db/with-user-tenant-transaction";
import { getActiveWorkspace } from "@/server/tenants/active-workspace";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
type Client = import("pg").PoolClient;
async function authorized(userId:string,tenantId:string,permission:string,work:(client:Client)=>Promise<unknown>) {
 return withUserTenantTransaction(getDatabasePool(),userId,tenantId,async client=>{
  const q=await client.query(`SELECT 1 FROM tenant_memberships m
   JOIN membership_roles mr ON mr.tenant_id=m.tenant_id AND mr.membership_id=m.id
   JOIN roles r ON r.tenant_id=mr.tenant_id AND r.id=mr.role_id
   JOIN role_permissions rp ON rp.tenant_id=r.tenant_id AND rp.role_id=r.id
   WHERE m.tenant_id=$1 AND m.user_id=$2 AND m.status='active' AND rp.permission_code=$3 LIMIT 1`,[tenantId,userId,permission]);
  return q.rowCount===1?work(client):{denied:true};
 });
}
function sameOrigin(req:NextRequest){try{const o=req.headers.get("origin");return !!o&&new URL(o).origin===new URL(process.env.BETTER_AUTH_URL||"http://localhost:3000").origin}catch{return false}}
async function context(){const session=await getCurrentSession();if(!session)return{error:NextResponse.json({error:"unauthenticated"},{status:401})};const workspace=await getActiveWorkspace();if(!workspace)return{error:NextResponse.json({error:"active_workspace_required"},{status:409})};return{session,workspace};}
export async function GET(){
 const c=await context();if("error"in c)return c.error;
 try{
  const result=await authorized(c.session.user.id,c.workspace.id,"planning.read",async client=>{
   const cycles=await client.query(`SELECT id,cycle_type AS "cycleType",title,period_start AS "periodStart",period_end AS "periodEnd",status,planning_document_id AS "planningDocumentId",adopted_on AS "adoptedOn"
    FROM planning_cycles WHERE tenant_id=$1 ORDER BY created_at DESC`,[c.workspace.id]);
   const proposals=await client.query(`SELECT p.id,p.cycle_id AS "cycleId",p.source_decision_id AS "sourceDecisionId",p.title,p.description,p.proposer_type AS "proposerType",p.proposer_name AS "proposerName",p.proposed_sector AS "proposedSector",p.urgency,p.status,p.review_note AS "reviewNote",p.created_at AS "createdAt",c.title AS "cycleTitle"
    FROM planning_proposals p JOIN planning_cycles c ON c.tenant_id=p.tenant_id AND c.id=p.cycle_id
    WHERE p.tenant_id=$1 ORDER BY p.created_at DESC LIMIT 500`,[c.workspace.id]);
   const priorities=await client.query(`SELECT pr.id,pr.cycle_id AS "cycleId",pr.proposal_id AS "proposalId",pr.priority_rank AS "priorityRank",pr.priority_score AS "priorityScore",pr.rationale,pr.source_decision_id AS "sourceDecisionId"
    FROM planning_priorities pr WHERE pr.tenant_id=$1 ORDER BY pr.cycle_id,pr.priority_rank`,[c.workspace.id]);
   const decisions=await client.query("SELECT d.id,d.decision_text AS \"decisionText\",m.title AS \"meetingTitle\",m.scheduled_at AS \"scheduledAt\" FROM meeting_decisions d JOIN governance_meetings m ON m.tenant_id=d.tenant_id AND m.id=d.meeting_id WHERE d.tenant_id=$1 AND m.confidentiality IN ('public','internal') ORDER BY m.scheduled_at DESC LIMIT 300",[c.workspace.id]);
   return {cycles:cycles.rows,proposals:proposals.rows,priorities:priorities.rows,decisions:decisions.rows};
  });
  if(result&&typeof result==="object"&&"denied"in result)return NextResponse.json({error:"forbidden"},{status:403});
  return NextResponse.json({data:result});
 }catch{return NextResponse.json({error:"planning_lookup_unavailable"},{status:503})}
}
export async function POST(req:NextRequest){
 const c=await context();if("error"in c)return c.error;if(!sameOrigin(req))return NextResponse.json({error:"invalid_origin"},{status:403});
 let b:Record<string,unknown>;try{b=await req.json();if(!b||typeof b!=="object"||Array.isArray(b))throw Error()}catch{return NextResponse.json({error:"invalid_request"},{status:400})}
 const kind=b.kind;
 if(kind==="cycle"){
  const cycleType=b.cycleType,title=typeof b.title==="string"?b.title.trim():"";
  const start=b.periodStart===""||b.periodStart===null?null:typeof b.periodStart==="string"?b.periodStart:"INVALID";
  const end=b.periodEnd===""||b.periodEnd===null?null:typeof b.periodEnd==="string"?b.periodEnd:"INVALID";
  const date=/^\d{4}-\d{2}-\d{2}$/;
  if(!["rpjmdes","rkpdes","other"].includes(String(cycleType))||title.length<3||title.length>200||(start!==null&&(typeof start!=="string"||!date.test(start)))||(end!==null&&(typeof end!=="string"||!date.test(end)))||(start&&end&&end<start))return NextResponse.json({error:"invalid_cycle_fields"},{status:400});
  try{const result=await authorized(c.session.user.id,c.workspace.id,"planning.manage",async client=>{
   const q=await client.query(`INSERT INTO planning_cycles(tenant_id,cycle_type,title,period_start,period_end,created_by_user_id)
    VALUES($1,$2,$3,$4::date,$5::date,$6) RETURNING id,cycle_type AS "cycleType",title,period_start AS "periodStart",period_end AS "periodEnd",status`,[c.workspace.id,cycleType,title,start,end,c.session.user.id]);
   await client.query("INSERT INTO audit_events(tenant_id,actor_user_id,action,object_type,object_id,outcome,reason) VALUES($1,$2,'planning.cycle.create','planning_cycle',$3,'success','Planning cycle created')",[c.workspace.id,c.session.user.id,q.rows[0].id]);return q.rows[0];
  });if(result&&typeof result==="object"&&"denied"in result)return NextResponse.json({error:"forbidden"},{status:403});return NextResponse.json({data:result},{status:201})}catch{return NextResponse.json({error:"planning_cycle_create_unavailable"},{status:503})}
 }
 if(kind==="priority"){
  const cycleId=typeof b.cycleId==="string"?b.cycleId:"",proposalId=typeof b.proposalId==="string"?b.proposalId:"";
  const rationale=typeof b.rationale==="string"?b.rationale.trim():"";
  const rank=Number(b.priorityRank),score=b.priorityScore===null||b.priorityScore===""||b.priorityScore===undefined?null:Number(b.priorityScore);
  const decisionId=b.sourceDecisionId===""||b.sourceDecisionId===null||b.sourceDecisionId===undefined?null:b.sourceDecisionId;
  if(!UUID.test(cycleId)||!UUID.test(proposalId)||!Number.isInteger(rank)||rank<1||rank>9999||rationale.length<3||rationale.length>4000||(score!==null&&(!Number.isFinite(score)||score<0||score>999999))||(decisionId!==null&&(typeof decisionId!=="string"||!UUID.test(decisionId))))return NextResponse.json({error:"invalid_priority_fields"},{status:400});
  try{const result=await authorized(c.session.user.id,c.workspace.id,"planning.manage",async client=>{
   const proposal=await client.query("SELECT id,status FROM planning_proposals WHERE tenant_id=$1 AND cycle_id=$2 AND id=$3 FOR UPDATE",[c.workspace.id,cycleId,proposalId]);
   if(!proposal.rowCount)return{invalidProposal:true};if(proposal.rows[0].status!=="eligible")return{proposalNotEligible:true};
   if(decisionId){const decision=await client.query(`SELECT 1 FROM meeting_decisions d JOIN governance_meetings m ON m.tenant_id=d.tenant_id AND m.id=d.meeting_id WHERE d.tenant_id=$1 AND d.id=$2 AND m.confidentiality IN ('public','internal')`,[c.workspace.id,decisionId]);if(!decision.rowCount)return{invalidDecision:true};}
   const q=await client.query(`INSERT INTO planning_priorities(tenant_id,cycle_id,proposal_id,priority_rank,priority_score,rationale,deliberated_at,source_decision_id,created_by_user_id)
    VALUES($1,$2,$3,$4,$5,$6,CASE WHEN $7::uuid IS NULL THEN NULL ELSE now() END,$7,$8)
    RETURNING id,cycle_id AS "cycleId",proposal_id AS "proposalId",priority_rank AS "priorityRank",priority_score AS "priorityScore",rationale,source_decision_id AS "sourceDecisionId"`,
    [c.workspace.id,cycleId,proposalId,rank,score,rationale,decisionId,c.session.user.id]);
   await client.query("UPDATE planning_proposals SET status='prioritized',updated_at=now() WHERE tenant_id=$1 AND id=$2",[c.workspace.id,proposalId]);
   await client.query("INSERT INTO audit_events(tenant_id,actor_user_id,action,object_type,object_id,outcome,reason) VALUES($1,$2,'planning.priority.create','planning_priority',$3,'success',$4)",[c.workspace.id,c.session.user.id,q.rows[0].id,"Priority rank "+rank+" assigned"]);
   return q.rows[0];
  });
  if(result&&typeof result==="object"&&"denied"in result)return NextResponse.json({error:"forbidden"},{status:403});
  if(result&&typeof result==="object"&&"invalidProposal"in result)return NextResponse.json({error:"proposal_not_in_cycle"},{status:422});if(result&&typeof result==="object"&&"proposalNotEligible"in result)return NextResponse.json({error:"proposal_must_be_eligible_before_prioritizing"},{status:409});
  if(result&&typeof result==="object"&&"invalidDecision"in result)return NextResponse.json({error:"decision_not_available"},{status:422});
  return NextResponse.json({data:result},{status:201});
  }catch(e){if(e&&typeof e==="object"&&"code"in e&&String((e as{code:string}).code)==="23505")return NextResponse.json({error:"priority_rank_or_proposal_already_assigned"},{status:409});return NextResponse.json({error:"planning_priority_create_unavailable"},{status:503});}
 }
 if(kind==="proposal"){
  const cycleId=typeof b.cycleId==="string"?b.cycleId:"",title=typeof b.title==="string"?b.title.trim():"",description=typeof b.description==="string"?b.description.trim():"",sector=typeof b.proposedSector==="string"?b.proposedSector.trim():"",proposerName=typeof b.proposerName==="string"?b.proposerName.trim():"";
  const proposerType=b.proposerType,urgency=b.urgency,decisionId=b.sourceDecisionId===""||b.sourceDecisionId===null?null:b.sourceDecisionId;
  if(!UUID.test(cycleId)||title.length<3||title.length>240||description.length>8000||sector.length>120||proposerName.length>160||!["community","village_government","bpd","institution","other"].includes(String(proposerType))||!["low","normal","high","urgent"].includes(String(urgency))||(decisionId!==null&&(typeof decisionId!=="string"||!UUID.test(decisionId))))return NextResponse.json({error:"invalid_proposal_fields"},{status:400});
  try{const result=await authorized(c.session.user.id,c.workspace.id,"planning.manage",async client=>{
   const cycle=await client.query("SELECT status FROM planning_cycles WHERE tenant_id=$1 AND id=$2",[c.workspace.id,cycleId]);if(!cycle.rowCount)return{invalidCycle:true};if(!["draft","collecting","deliberation"].includes(cycle.rows[0].status))return{cycleLocked:true};
   if(decisionId){const decision=await client.query(`SELECT 1 FROM meeting_decisions d JOIN governance_meetings m ON m.tenant_id=d.tenant_id AND m.id=d.meeting_id WHERE d.tenant_id=$1 AND d.id=$2 AND m.confidentiality IN ('public','internal')`,[c.workspace.id,decisionId]);if(!decision.rowCount)return{invalidDecision:true};}
   const q=await client.query(`INSERT INTO planning_proposals(tenant_id,cycle_id,source_decision_id,title,description,proposer_name,proposer_type,proposed_sector,urgency,created_by_user_id)
    VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id,cycle_id AS "cycleId",title,description,proposer_name AS "proposerName",proposer_type AS "proposerType",proposed_sector AS "proposedSector",urgency,status,source_decision_id AS "sourceDecisionId"`,[c.workspace.id,cycleId,decisionId,title,description||null,proposerName||null,proposerType,sector||null,urgency,c.session.user.id]);
   await client.query("INSERT INTO audit_events(tenant_id,actor_user_id,action,object_type,object_id,outcome,reason) VALUES($1,$2,'planning.proposal.create','planning_proposal',$3,'success','Planning proposal created')",[c.workspace.id,c.session.user.id,q.rows[0].id]);return q.rows[0];
  });if(result&&typeof result==="object"&&"denied"in result)return NextResponse.json({error:"forbidden"},{status:403});if(result&&typeof result==="object"&&"invalidCycle"in result)return NextResponse.json({error:"invalid_cycle"},{status:422});if(result&&typeof result==="object"&&"cycleLocked"in result)return NextResponse.json({error:"cycle_not_accepting_proposals"},{status:409});if(result&&typeof result==="object"&&"invalidDecision"in result)return NextResponse.json({error:"decision_not_available"},{status:422});return NextResponse.json({data:result},{status:201})}catch{return NextResponse.json({error:"planning_proposal_create_unavailable"},{status:503})}
 }
 return NextResponse.json({error:"unsupported_kind"},{status:400});
}
export async function PATCH(req:NextRequest){
 const c=await context();if("error"in c)return c.error;if(!sameOrigin(req))return NextResponse.json({error:"invalid_origin"},{status:403});
 let b:Record<string,unknown>;try{b=await req.json();if(!b||typeof b!=="object"||Array.isArray(b))throw Error()}catch{return NextResponse.json({error:"invalid_request"},{status:400})}
 const id=typeof b.id==="string"?b.id:"",status=b.status;
 if(!UUID.test(id)||!["under_review","eligible","deferred","rejected","prioritized","included","completed"].includes(String(status)))return NextResponse.json({error:"invalid_status_transition"},{status:400});
 try{const result=await authorized(c.session.user.id,c.workspace.id,"planning.manage",async client=>{
  const current=await client.query("SELECT status FROM planning_proposals WHERE tenant_id=$1 AND id=$2 FOR UPDATE",[c.workspace.id,id]);if(!current.rowCount)return{notFound:true};
  const transitions:Record<string,string[]>={received:["under_review","rejected"],under_review:["eligible","deferred","rejected"],eligible:["deferred","rejected"],deferred:["under_review","eligible","rejected"],prioritized:["included","deferred","rejected"],included:["completed","deferred"],rejected:[],completed:[]};
  if(!transitions[current.rows[0].status]?.includes(String(status)))return{invalidTransition:true};
  if(status==="prioritized"){const priority=await client.query("SELECT 1 FROM planning_priorities WHERE tenant_id=$1 AND proposal_id=$2",[c.workspace.id,id]);if(!priority.rowCount)return{priorityRequired:true};}
  const q=await client.query("UPDATE planning_proposals SET status=$3,updated_at=now() WHERE tenant_id=$1 AND id=$2 RETURNING id",[c.workspace.id,id,status]);
  await client.query("INSERT INTO audit_events(tenant_id,actor_user_id,action,object_type,object_id,outcome,reason) VALUES($1,$2,'planning.proposal.status','planning_proposal',$3,'success',$4)",[c.workspace.id,c.session.user.id,id,"Proposal status changed to "+status]);return{success:true};
 });if(result&&typeof result==="object"&&"denied"in result)return NextResponse.json({error:"forbidden"},{status:403});if(result&&typeof result==="object"&&"notFound"in result)return NextResponse.json({error:"proposal_not_found"},{status:404});if(result&&typeof result==="object"&&"priorityRequired"in result)return NextResponse.json({error:"priority_record_required"},{status:409});if(result&&typeof result==="object"&&"invalidTransition"in result)return NextResponse.json({error:"proposal_status_transition_not_allowed"},{status:409});return NextResponse.json({data:result})}catch{return NextResponse.json({error:"planning_status_update_unavailable"},{status:503})}
}
