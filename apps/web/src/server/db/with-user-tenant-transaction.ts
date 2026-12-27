import type { Pool, PoolClient } from "pg";
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export async function withUserTenantTransaction<T>(pool:Pool,userId:string,tenantId:string,work:(client:PoolClient)=>Promise<T>):Promise<T>{
 if(!userId||userId.length>255||!UUID.test(tenantId)) throw new Error("Invalid user/tenant context");
 const client=await pool.connect(); let released=false;
 try { await client.query("BEGIN"); await client.query("SELECT set_config('app.user_id',$1,true)",[userId]); await client.query("SELECT set_config('app.tenant_id',$1,true)",[tenantId]); const value=await work(client); await client.query("COMMIT"); return value; }
 catch(error){try{await client.query("ROLLBACK")}catch{client.release(true);released=true}throw error}
 finally{if(!released)client.release()}
}