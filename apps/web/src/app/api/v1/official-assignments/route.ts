import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/server/auth/session";
import { getDatabasePool } from "@/server/db/pool";
import { withUserTenantTransaction } from "@/server/db/with-user-tenant-transaction";
import { getActiveWorkspace } from "@/server/tenants/active-workspace";

export const runtime="nodejs";
export const dynamic="force-dynamic";
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
type Client=import("pg").PoolClient;
async function authorized(userId:string,tenantId:string,permission:string,work:(client:Client)=>Promise<unknown>){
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
async function context(){
 const session=await getCurrentSession();if(!session)return{error:NextResponse.json({error:"unauthenticated"},{status:401})};
 const workspace=await getActiveWorkspace();if(!workspace)return{error:NextResponse.json({error:"active_workspace_required"},{status:409})};
 return{session,workspace};
}
export async function GET(){
 const c=await context();if("error"in c)return c.error;
 try{
  const result=await authorized(c.session.user.id,c.workspace.id,"official_assignments.read",async client=>{
   const q=await client.query(`SELECT a.id,a.government_unit_id AS "governmentUnitId",u.name AS "unitName",
    a.office_code AS "officeCode",a.office_name AS "officeName",a.holder_display_name AS "holderDisplayName",
    a.valid_from AS "validFrom",a.valid_to AS "validTo",a.status,a.source_document_id AS "sourceDocumentId"
    FROM official_assignments a JOIN government_units u
    ON u.tenant_id=a.tenant_id AND u.id=a.government_unit_id
    WHERE a.tenant_id=$1 ORDER BY a.valid_from DESC,a.office_name`,[c.workspace.id]);
   return q.rows;
  });
  if(result&&typeof result==="object"&&"denied"in result)return NextResponse.json({error:"forbidden"},{status:403});
  return NextResponse.json({data:result});
 }catch{return NextResponse.json({error:"official_assignments_unavailable"},{status:503})}
}
export async function POST(req:NextRequest){
 const c=await context();if("error"in c)return c.error;
 if(!sameOrigin(req))return NextResponse.json({error:"invalid_origin"},{status:403});
 let b:Record<string,unknown>;try{b=await req.json();if(!b||typeof b!=="object"||Array.isArray(b))throw Error()}catch{return NextResponse.json({error:"invalid_request"},{status:400})}
 const unit=typeof b.governmentUnitId==="string"?b.governmentUnitId:"";
 const code=typeof b.officeCode==="string"?b.officeCode.trim():"";
 const office=typeof b.officeName==="string"?b.officeName.trim():"";
 const holder=typeof b.holderDisplayName==="string"?b.holderDisplayName.trim():"";
 const from=typeof b.validFrom==="string"?b.validFrom:"";
 const to=b.validTo===null||b.validTo===""?null:typeof b.validTo==="string"?b.validTo:"INVALID";
 const sourceDocumentId=b.sourceDocumentId===null||b.sourceDocumentId===""?null:typeof b.sourceDocumentId==="string"?b.sourceDocumentId:"INVALID";
 const date=/^\d{4}-\d{2}-\d{2}$/;
 if(!UUID.test(unit)||code.length<1||code.length>40||office.length<2||office.length>160||holder.length>160||!date.test(from)||(to!==null&&(typeof to!=="string"||!date.test(to)))||sourceDocumentId==="INVALID"||(sourceDocumentId!==null&&!UUID.test(sourceDocumentId)))return NextResponse.json({error:"invalid_fields"},{status:400});
 try{
  const result=await authorized(c.session.user.id,c.workspace.id,"official_assignments.manage",async client=>{
   const unitRow=await client.query("SELECT 1 FROM government_units WHERE tenant_id=$1 AND id=$2 AND is_active=true",[c.workspace.id,unit]);
   if(!unitRow.rowCount)return{invalidUnit:true};
   if(sourceDocumentId){
    const doc=await client.query("SELECT 1 FROM documents WHERE tenant_id=$1 AND id=$2 AND document_type IN ('appointment_decree','appointment_letter','appointment_document') AND status IN ('submitted','verified')",[c.workspace.id,sourceDocumentId]);
    if(!doc.rowCount)return{invalidDocument:true};
   }
   const q=await client.query(`INSERT INTO official_assignments
    (tenant_id,government_unit_id,office_code,office_name,holder_display_name,valid_from,valid_to,status,source_document_id)
    VALUES($1,$2,$3,$4,$5,$6::date,$7::date,'planned',$8)
    RETURNING id,government_unit_id AS "governmentUnitId",office_code AS "officeCode",office_name AS "officeName",
    holder_display_name AS "holderDisplayName",valid_from AS "validFrom",valid_to AS "validTo",status,source_document_id AS "sourceDocumentId"`,
    [c.workspace.id,unit,code,office,holder||null,from,to,sourceDocumentId]);
   await client.query(`INSERT INTO audit_events(tenant_id,actor_user_id,action,object_type,object_id,outcome,reason)
    VALUES($1,$2,'official_assignment.create','official_assignment',$3,'success','Office assignment record created')`,[c.workspace.id,c.session.user.id,q.rows[0].id]);
   return q.rows[0];
  });
  if(result&&typeof result==="object"&&"denied"in result)return NextResponse.json({error:"forbidden"},{status:403});
  if(result&&typeof result==="object"&&"invalidUnit"in result)return NextResponse.json({error:"invalid_government_unit"},{status:422});
  if(result&&typeof result==="object"&&"invalidDocument"in result)return NextResponse.json({error:"invalid_appointment_document"},{status:422});
  return NextResponse.json({data:result},{status:201});
 }catch(e){
  if(e&&typeof e==="object"&&"code"in e&&String((e as{code:string}).code)==="23503")return NextResponse.json({error:"invalid_source_document"},{status:422});
  if(e&&typeof e==="object"&&"code"in e&&String((e as{code:string}).code)==="23P01")return NextResponse.json({error:"active_assignment_overlap"},{status:409});
  return NextResponse.json({error:"official_assignment_create_unavailable"},{status:503});
 }
}
export async function PATCH(req:NextRequest){
 const c=await context();if("error"in c)return c.error;
 if(!sameOrigin(req))return NextResponse.json({error:"invalid_origin"},{status:403});
 let b:Record<string,unknown>;try{b=await req.json();if(!b||typeof b!=="object"||Array.isArray(b))throw Error()}catch{return NextResponse.json({error:"invalid_request"},{status:400})}
 const id=typeof b.id==="string"?b.id:"",status=b.status,sourceDocumentId=b.sourceDocumentId;
 if(!UUID.test(id)||!["active","ended","revoked"].includes(String(status))||(status==="active"&&(typeof sourceDocumentId!=="string"||!UUID.test(sourceDocumentId))))return NextResponse.json({error:"invalid_transition"},{status:400});
 try{
  const permission=status==="active"?"official_assignments.verify":"official_assignments.manage";
  const result=await authorized(c.session.user.id,c.workspace.id,permission,async client=>{
   if(status==="active"){
    const assignment=await client.query("SELECT holder_display_name,valid_from,valid_to FROM official_assignments WHERE tenant_id=$1 AND id=$2 AND status='planned' FOR UPDATE",[c.workspace.id,id]);
    if(!assignment.rowCount)return{notFound:true};
    const startDate=new Date(assignment.rows[0].valid_from);
    const endDate=assignment.rows[0].valid_to?new Date(assignment.rows[0].valid_to):null;
    const today=new Date();today.setHours(0,0,0,0);
    if(!assignment.rows[0].holder_display_name||startDate>today||(endDate&&endDate<today))return{invalidActiveDates:true};
    const evidence=await client.query(`SELECT d.id FROM documents d
      JOIN document_versions v ON v.tenant_id=d.tenant_id AND v.document_id=d.id
      WHERE d.tenant_id=$1 AND d.id=$2 AND d.status='verified'
        AND d.document_type IN ('appointment_decree','appointment_letter','appointment_document')
        AND v.scan_status='clean' LIMIT 1`,[c.workspace.id,sourceDocumentId]);
    if(!evidence.rowCount)return{evidenceRequired:true};
    const updateEvidence=await client.query(`UPDATE official_assignments SET source_document_id=$3
      WHERE tenant_id=$1 AND id=$2 AND status='planned' RETURNING id`,[c.workspace.id,id,sourceDocumentId]);
    if(!updateEvidence.rowCount)return{notFound:true};
   }
   const q=await client.query(`UPDATE official_assignments SET status=$3,
    valid_to=CASE WHEN $3='ended' AND valid_to IS NULL THEN CURRENT_DATE ELSE valid_to END,updated_at=now()
    WHERE tenant_id=$1 AND id=$2 AND status IN ('planned','active') AND ($3 <> 'ended' OR status='active')
    RETURNING id,status,valid_to AS "validTo",source_document_id AS "sourceDocumentId"`,[c.workspace.id,id,status]);
   if(!q.rowCount)return{notFound:true};
   await client.query(`INSERT INTO audit_events(tenant_id,actor_user_id,action,object_type,object_id,outcome,reason)
    VALUES($1,$2,'official_assignment.'||$4,'official_assignment',$3,'success','Assignment lifecycle transition recorded')`,[c.workspace.id,c.session.user.id,id,status]);
   return q.rows[0];
  });
  if(result&&typeof result==="object"&&"denied"in result)return NextResponse.json({error:"forbidden"},{status:403});
  if(result&&typeof result==="object"&&"evidenceRequired"in result)return NextResponse.json({error:"verified_appointment_document_required"},{status:422});
  if(result&&typeof result==="object"&&"invalidActiveDates"in result)return NextResponse.json({error:"active_assignment_requires_holder_and_current_effective_dates"},{status:422});
  if(result&&typeof result==="object"&&"notFound"in result)return NextResponse.json({error:"not_found_or_already_closed"},{status:404});
  return NextResponse.json({data:result});
 }catch(e){
  if(e&&typeof e==="object"&&"code"in e&&String((e as{code:string}).code)==="23P01")return NextResponse.json({error:"active_assignment_overlap"},{status:409});
  return NextResponse.json({error:"official_assignment_update_unavailable"},{status:503});
 }
}
