import { NextRequest,NextResponse } from "next/server";
import { getCurrentSession } from "@/server/auth/session";
import { getDatabasePool } from "@/server/db/pool";
import { withUserTenantTransaction } from "@/server/db/with-user-tenant-transaction";
export const runtime="nodejs";
type Input={tenantId:string;officialName:string;displayName:string;provinceName:string;regencyName:string;districtName:string;postalCode:string;officeAddress:string;officePhone:string;officeEmail:string;websiteUrl:string};
function field(v:unknown,max:number,required=false):string|null{if(typeof v!=="string")return required?null:"";const s=v.trim();return s.length>max||(required&&s.length<3)?null:s}
function parse(v:unknown):Input|null{
 if(!v||typeof v!=="object")return null;const b=v as Record<string,unknown>;
 const tenantId=typeof b.tenantId==="string"?b.tenantId:"";if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(tenantId))return null;
 const vals=[field(b.officialName,160,true),field(b.displayName,160,true),field(b.provinceName,100,true),field(b.regencyName,100,true),field(b.districtName,100,true),field(b.postalCode,12),field(b.officeAddress,500),field(b.officePhone,32),field(b.officeEmail,254),field(b.websiteUrl,255)];
 if(vals.some(x=>x===null))return null;const [officialName,displayName,provinceName,regencyName,districtName,postalCode,officeAddress,officePhone,officeEmail,websiteUrl]=vals as string[];
 if(officeEmail&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(officeEmail))return null;
 if(websiteUrl){try{const u=new URL(websiteUrl);if(!["https:","http:"].includes(u.protocol))return null}catch{return null}}
 return {tenantId,officialName,displayName,provinceName,regencyName,districtName,postalCode,officeAddress,officePhone,officeEmail,websiteUrl};
}
export async function POST(req:NextRequest){
 const session=await getCurrentSession();if(!session)return NextResponse.json({error:"unauthenticated"},{status:401});
 const origin=req.headers.get("origin"), expected=process.env.BETTER_AUTH_URL||"http://localhost:3000";
 if(!origin||new URL(origin).origin!==new URL(expected).origin)return NextResponse.json({error:"invalid_origin"},{status:403});
 let raw:unknown;try{raw=await req.json()}catch{return NextResponse.json({error:"invalid_request"},{status:400})}
 const data=parse(raw);if(!data)return NextResponse.json({error:"invalid_profile_fields",message:"Periksa kolom wajib dan format kontak."},{status:400});
 try{
  const result=await withUserTenantTransaction(getDatabasePool(),session.user.id,data.tenantId,async c=>{
   const auth=await c.query(`SELECT m.id FROM tenant_memberships m JOIN tenants t ON t.id=m.tenant_id JOIN membership_roles mr ON mr.tenant_id=m.tenant_id AND mr.membership_id=m.id JOIN roles r ON r.tenant_id=mr.tenant_id AND r.id=mr.role_id JOIN role_permissions rp ON rp.tenant_id=r.tenant_id AND rp.role_id=r.id WHERE m.tenant_id=$1 AND m.user_id=$2 AND m.status='active' AND t.status='provisioning' AND rp.permission_code='village_profile.manage' LIMIT 1`,[data.tenantId,session.user.id]);
   if(auth.rowCount!==1)return "denied";
   const old=await c.query("SELECT status FROM village_profiles WHERE tenant_id=$1 FOR UPDATE",[data.tenantId]);
   if(old.rows[0]&&!["draft","rejected"].includes(old.rows[0].status))return "locked";
   const saved=await c.query(`INSERT INTO village_profiles(tenant_id,official_name,display_name,province_name,regency_name,district_name,postal_code,office_address,office_phone,office_email,website_url,status) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'draft') ON CONFLICT(tenant_id) DO UPDATE SET official_name=EXCLUDED.official_name,display_name=EXCLUDED.display_name,province_name=EXCLUDED.province_name,regency_name=EXCLUDED.regency_name,district_name=EXCLUDED.district_name,postal_code=EXCLUDED.postal_code,office_address=EXCLUDED.office_address,office_phone=EXCLUDED.office_phone,office_email=EXCLUDED.office_email,website_url=EXCLUDED.website_url,status='draft',updated_at=now() RETURNING id,status`,[data.tenantId,data.officialName,data.displayName,data.provinceName,data.regencyName,data.districtName,data.postalCode||null,data.officeAddress||null,data.officePhone||null,data.officeEmail||null,data.websiteUrl||null]);
   await c.query("INSERT INTO audit_events(tenant_id,actor_user_id,action,object_type,object_id,outcome,reason) VALUES($1,$2,'village_profile.save','village_profile',$3,'success','Draft profile saved during onboarding')",[data.tenantId,session.user.id,saved.rows[0].id]);return saved.rows[0];
  });
  if(result==="denied")return NextResponse.json({error:"workspace_not_authorized"},{status:403});
  if(result==="locked")return NextResponse.json({error:"profile_locked",message:"Profil telah diajukan dan dikunci untuk proses verifikasi."},{status:409});
  return NextResponse.json({data:result});
 }catch{return NextResponse.json({error:"profile_save_unavailable"},{status:503})}
}