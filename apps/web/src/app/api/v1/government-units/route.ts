import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/server/auth/session";
import { getDatabasePool } from "@/server/db/pool";
import { withUserTenantTransaction } from "@/server/db/with-user-tenant-transaction";
import { getActiveWorkspace } from "@/server/tenants/active-workspace";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
type Client = import("pg").PoolClient;
async function authorized(userId: string, tenantId: string, permission: string, work: (client: Client) => Promise<unknown>) {
  return withUserTenantTransaction(getDatabasePool(), userId, tenantId, async (client) => {
    const q = await client.query(`SELECT 1 FROM tenant_memberships m
      JOIN membership_roles mr ON mr.tenant_id=m.tenant_id AND mr.membership_id=m.id
      JOIN roles r ON r.tenant_id=mr.tenant_id AND r.id=mr.role_id
      JOIN role_permissions rp ON rp.tenant_id=r.tenant_id AND rp.role_id=r.id
      WHERE m.tenant_id=$1 AND m.user_id=$2 AND m.status='active'
      AND rp.permission_code=$3 LIMIT 1`, [tenantId,userId,permission]);
    return q.rowCount === 1 ? work(client) : { denied: true };
  });
}
function sameOrigin(req: NextRequest) {
  try { const origin=req.headers.get("origin"); return !!origin && new URL(origin).origin===new URL(process.env.BETTER_AUTH_URL || "http://localhost:3000").origin; }
  catch { return false; }
}
async function context(permission: string) {
  const session=await getCurrentSession();
  if(!session) return { error: NextResponse.json({error:"unauthenticated"},{status:401}) };
  const workspace=await getActiveWorkspace();
  if(!workspace) return { error: NextResponse.json({error:"active_workspace_required"},{status:409}) };
  return {session,workspace,permission};
}
export async function GET() {
  const c=await context("government_units.read"); if("error" in c) return c.error;
  try {
    const result=await authorized(c.session.user.id,c.workspace.id,c.permission,async client=>{
      const q=await client.query(`SELECT id,parent_unit_id AS "parentUnitId",code,name,unit_type AS "unitType",is_active AS "isActive"
        FROM government_units WHERE tenant_id=$1
        ORDER BY CASE WHEN parent_unit_id IS NULL THEN 0 ELSE 1 END,code,name`,[c.workspace.id]);
      return q.rows;
    });
    if(result && typeof result==="object" && "denied" in result) return NextResponse.json({error:"forbidden"},{status:403});
    return NextResponse.json({data:result});
  } catch { return NextResponse.json({error:"government_units_unavailable"},{status:503}); }
}
export async function POST(req:NextRequest) {
  const c=await context("government_units.manage"); if("error" in c) return c.error;
  if(!sameOrigin(req)) return NextResponse.json({error:"invalid_origin"},{status:403});
  let b:Record<string,unknown>; try { b=await req.json(); if(!b||typeof b!=="object"||Array.isArray(b)) throw Error(); } catch { return NextResponse.json({error:"invalid_request"},{status:400}); }
  const code=typeof b.code==="string"?b.code.trim():"", name=typeof b.name==="string"?b.name.trim():"", type=b.unitType;
  const parent=b.parentUnitId===null||b.parentUnitId===""?null:b.parentUnitId;
  if(!["village_government","secretariat","section","affair","institution","other"].includes(String(type))||code.length<1||code.length>40||name.length<2||name.length>160||(parent!==null&&(typeof parent!=="string"||!UUID.test(parent)))||(type==="village_government"?parent!==null:parent===null)) return NextResponse.json({error:"invalid_fields"},{status:400});
  try {
    const result=await authorized(c.session.user.id,c.workspace.id,c.permission,async client=>{
      const q=await client.query(`INSERT INTO government_units(tenant_id,parent_unit_id,code,name,unit_type)
        VALUES($1,$2,$3,$4,$5) RETURNING id,parent_unit_id AS "parentUnitId",code,name,unit_type AS "unitType",is_active AS "isActive"`,[c.workspace.id,parent,code,name,type]);
      await client.query(`INSERT INTO audit_events(tenant_id,actor_user_id,action,object_type,object_id,outcome,reason)
        VALUES($1,$2,'government_unit.create','government_unit',$3,'success','Government unit created')`,[c.workspace.id,c.session.user.id,q.rows[0].id]);
      return q.rows[0];
    });
    if(result&&typeof result==="object"&&"denied" in result) return NextResponse.json({error:"forbidden"},{status:403});
    return NextResponse.json({data:result},{status:201});
  } catch(e) {
    if(e&&typeof e==="object"&&"code" in e&&["23505","23514","23503"].includes(String((e as {code:string}).code))) return NextResponse.json({error:"organization_constraint_conflict"},{status:409});
    return NextResponse.json({error:"government_unit_create_unavailable"},{status:503});
  }
}
export async function PATCH(req:NextRequest) {
  const c=await context("government_units.manage"); if("error" in c) return c.error;
  if(!sameOrigin(req)) return NextResponse.json({error:"invalid_origin"},{status:403});
  let b:Record<string,unknown>; try { b=await req.json(); if(!b||typeof b!=="object"||Array.isArray(b)) throw Error(); } catch { return NextResponse.json({error:"invalid_request"},{status:400}); }
  const id=typeof b.id==="string"?b.id:"", code=typeof b.code==="string"?b.code.trim():"", name=typeof b.name==="string"?b.name.trim():"";
  if(!UUID.test(id)||code.length<1||code.length>40||name.length<2||name.length>160) return NextResponse.json({error:"invalid_fields"},{status:400});
  try {
    const result=await authorized(c.session.user.id,c.workspace.id,c.permission,async client=>{
      const q=await client.query(`UPDATE government_units SET code=$3,name=$4,updated_at=now()
        WHERE tenant_id=$1 AND id=$2 AND is_active=true
        RETURNING id,parent_unit_id AS "parentUnitId",code,name,unit_type AS "unitType",is_active AS "isActive"`,[c.workspace.id,id,code,name]);
      if(!q.rowCount) return {notFound:true};
      await client.query(`INSERT INTO audit_events(tenant_id,actor_user_id,action,object_type,object_id,outcome,reason)
        VALUES($1,$2,'government_unit.update','government_unit',$3,'success','Government unit updated')`,[c.workspace.id,c.session.user.id,id]);
      return q.rows[0];
    });
    if(result&&typeof result==="object"&&"denied" in result) return NextResponse.json({error:"forbidden"},{status:403});
    if(result&&typeof result==="object"&&"notFound" in result) return NextResponse.json({error:"not_found"},{status:404});
    return NextResponse.json({data:result});
  } catch(e) {
    if(e&&typeof e==="object"&&"code" in e&&String((e as {code:string}).code)==="23505") return NextResponse.json({error:"duplicate_code"},{status:409});
    return NextResponse.json({error:"government_unit_update_unavailable"},{status:503});
  }
}
export async function DELETE(req:NextRequest) {
  const c=await context("government_units.manage"); if("error" in c) return c.error;
  if(!sameOrigin(req)) return NextResponse.json({error:"invalid_origin"},{status:403});
  let b:Record<string,unknown>; try { b=await req.json(); if(!b||typeof b!=="object"||Array.isArray(b)) throw Error(); } catch { return NextResponse.json({error:"invalid_request"},{status:400}); }
  const id=typeof b.id==="string"?b.id:""; if(!UUID.test(id)) return NextResponse.json({error:"invalid_id"},{status:400});
  try {
    const result=await authorized(c.session.user.id,c.workspace.id,c.permission,async client=>{
      const q=await client.query("SELECT unit_type FROM government_units WHERE tenant_id=$1 AND id=$2 AND is_active=true FOR UPDATE",[c.workspace.id,id]);
      if(!q.rowCount) return {notFound:true};
      if(q.rows[0].unit_type==="village_government") return {root:true};
      const child=await client.query("SELECT 1 FROM government_units WHERE tenant_id=$1 AND parent_unit_id=$2 AND is_active=true LIMIT 1",[c.workspace.id,id]);
      const active=await client.query("SELECT 1 FROM official_assignments WHERE tenant_id=$1 AND government_unit_id=$2 AND status='active' LIMIT 1",[c.workspace.id,id]);
      if(child.rowCount||active.rowCount) return {inUse:true};
      await client.query("UPDATE government_units SET is_active=false,updated_at=now() WHERE tenant_id=$1 AND id=$2",[c.workspace.id,id]);
      await client.query(`INSERT INTO audit_events(tenant_id,actor_user_id,action,object_type,object_id,outcome,reason)
        VALUES($1,$2,'government_unit.deactivate','government_unit',$3,'success','Unit deactivated; history retained')`,[c.workspace.id,c.session.user.id,id]);
      return {success:true};
    });
    if(result&&typeof result==="object"&&"denied" in result) return NextResponse.json({error:"forbidden"},{status:403});
    if(result&&typeof result==="object"&&"notFound" in result) return NextResponse.json({error:"not_found"},{status:404});
    if(result&&typeof result==="object"&&"root" in result) return NextResponse.json({error:"root_unit_protected"},{status:409});
    if(result&&typeof result==="object"&&"inUse" in result) return NextResponse.json({error:"unit_has_children_or_active_assignments"},{status:409});
    return NextResponse.json({data:result});
  } catch { return NextResponse.json({error:"government_unit_deactivate_unavailable"},{status:503}); }
}
