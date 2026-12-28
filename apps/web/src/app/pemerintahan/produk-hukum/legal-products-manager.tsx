"use client";
import { FormEvent, useCallback, useEffect, useState } from "react";

type LegalProduct={id:string;productType:string;title:string;subject:string|null;legalBasisSummary:string|null;status:string;classification:string;officialNumber:string|null;createdAt:string};
const labels:Record<string,string>={draft:"Draft",under_review:"Pemeriksaan",harmonization:"Harmonisasi",ready_for_approval:"Siap diajukan",approved:"Disetujui",promulgated:"Diundangkan",published:"Dipublikasikan",archived:"Diarsipkan",rejected:"Ditolak"};
const next:Record<string,string>={draft:"under_review",under_review:"harmonization",harmonization:"ready_for_approval"};
async function request(url:string,init?:RequestInit){const response=await fetch(url,{...init,headers:{"Content-Type":"application/json",...(init?.headers||{})}});const body=await response.json().catch(()=>({}));if(!response.ok)throw new Error(body.error||"Permintaan tidak berhasil");return body.data}
export function LegalProductsManager(){
 const [items,setItems]=useState<LegalProduct[]>([]),[title,setTitle]=useState(""),[type,setType]=useState("perdes"),[subject,setSubject]=useState(""),[basis,setBasis]=useState(""),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 const load=useCallback(async()=>{try{const data=await request("/api/v1/legal-products");setItems(data||[])}catch(e){setMessage(e instanceof Error?e.message:"Gagal memuat register")}},[]);
 useEffect(()=>{let active=true;request("/api/v1/legal-products").then(data=>{if(active)setItems(data||[])}).catch(e=>{if(active)setMessage(e instanceof Error?e.message:"Gagal memuat register")});return()=>{active=false}},[]);
 async function create(e:FormEvent){e.preventDefault();setBusy(true);setMessage("");try{await request("/api/v1/legal-products",{method:"POST",body:JSON.stringify({productType:type,title,subject,legalBasisSummary:basis,classification:"internal"})});setTitle("");setSubject("");setBasis("");setMessage("Draft berhasil dicatat.");await load()}catch(e){setMessage(e instanceof Error?e.message:"Gagal menyimpan draft")}finally{setBusy(false)}}
 async function advance(item:LegalProduct){const status=next[item.status];if(!status)return;setBusy(true);setMessage("");try{await request("/api/v1/legal-products",{method:"PATCH",body:JSON.stringify({id:item.id,status})});setMessage("Tahap diperbarui.");await load()}catch(e){setMessage(e instanceof Error?e.message:"Gagal memperbarui tahap")}finally{setBusy(false)}}
 return <section className="planning-layout">
  <div className="panel">
   <h2>Catat rancangan baru</h2>
   <form className="form-grid" onSubmit={create}>
    <label>Jenis produk hukum<select value={type} onChange={e=>setType(e.target.value)}><option value="perdes">Peraturan Desa (Perdes)</option><option value="perkades">Peraturan Kepala Desa (Perkades)</option><option value="sk_kepala_desa">Keputusan Kepala Desa</option><option value="sk_bpd">Dokumen/keputusan BPD</option><option value="other">Lainnya</option></select></label>
    <label>Judul rancangan<input required minLength={3} maxLength={240} value={title} onChange={e=>setTitle(e.target.value)} placeholder="Contoh: Rancangan Peraturan Desa tentang ..." /></label>
    <label>Pokok materi<textarea maxLength={4000} value={subject} onChange={e=>setSubject(e.target.value)} rows={3}/></label>
    <label>Ringkasan dasar hukum<textarea maxLength={6000} value={basis} onChange={e=>setBasis(e.target.value)} rows={3} placeholder="Cantumkan referensi yang sudah diperiksa; jangan mengarang nomor pasal."/></label>
    <button type="submit" disabled={busy}>Simpan sebagai draft</button>
   </form>
   {message&&<p role="status">{message}</p>}
  </div>
  <div className="panel">
   <h2>Register produk hukum</h2>
   {items.length===0?<p>Belum ada rancangan. Catatan yang dibuat akan tampil di sini.</p>:<div className="table-wrap"><table><thead><tr><th>Judul</th><th>Jenis</th><th>Status</th><th>Tindakan</th></tr></thead><tbody>{items.map(item=><tr key={item.id}><td><strong>{item.title}</strong><small>{item.subject||"Tanpa uraian pokok materi"}</small></td><td>{item.productType.replaceAll("_"," ")}</td><td>{labels[item.status]||item.status}</td><td>{next[item.status]?<button type="button" disabled={busy} onClick={()=>void advance(item)}>Lanjut: {labels[next[item.status]]}</button>:"—"}</td></tr>)}</tbody></table></div>}
  </div>
 </section>;
}
