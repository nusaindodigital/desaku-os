import { redirect } from "next/navigation";
import { getCurrentSession } from "@/server/auth/session";
import { getActiveWorkspace } from "@/server/tenants/active-workspace";
import { LegalProductsManager } from "./legal-products-manager";

export const dynamic="force-dynamic";
export default async function LegalProductsPage(){
 const session=await getCurrentSession();if(!session)redirect("/login");
 const workspace=await getActiveWorkspace();if(!workspace)redirect("/workspaces");
 return <main className="content">
  <div className="welcome"><div><div className="eyebrow">Administrasi pemerintahan</div><h1>Produk Hukum Desa</h1><p className="subtitle">Register dan jejak pemeriksaan rancangan produk hukum desa.</p></div><span className="date-pill">{workspace.name}</span></div>
  <div className="notice"><strong>Catatan penting:</strong> Modul ini masih fondasi pengembangan. Status aplikasi bukan bukti keabsahan hukum, persetujuan pejabat, pengundangan, atau tanda tangan elektronik. Gunakan data simulasi sampai alur dan kewenangan diverifikasi.</div>
  <LegalProductsManager/>
 </main>;
}
