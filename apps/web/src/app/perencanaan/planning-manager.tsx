"use client";
import { useCallback,useEffect,useState } from "react";
type Cycle={id:string;cycleType:"rpjmdes"|"rkpdes"|"other";title:string;periodStart:string|null;periodEnd:string|null;status:string};
type Proposal={id:string;cycleId:string;cycleTitle:string;title:string;description:string|null;proposerType:string;proposerName:string|null;proposedSector:string|null;urgency:string;status:string;sourceDecisionId:string|null};
type Data={cycles:Cycle[];proposals:Proposal[];priorities:{id:string;proposalId:string;priorityRank:number;rationale:string}[]};
const cycleLabels={rpjmdes:"RPJMDes",rkpdes:"RKPDes",other:"Lainnya"};
const statusLabels:Record<string,string>={received:"Diterima",under_review:"Ditinjau",eligible:"Memenuhi syarat",deferred:"Ditunda",rejected:"Ditolak",prioritized:"Diprioritaskan",included:"Masuk rancangan",completed:"Selesai"};
export function PlanningManager(){
 const [data,setData]=useState<Data>({cycles:[],proposals:[],priorities:[]}),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(""),[message,setMessage]=useState("");
 const [cycleType,setCycleType]=useState<"rpjmdes"|"rkpdes"|"other">("rkpdes"),[cycleTitle,setCycleTitle]=useState(""),[start,setStart]=useState(""),[end,setEnd]=useState("");
 const [cycleId,setCycleId]=useState(""),[title,setTitle]=useState(""),[description,setDescription]=useState(""),[sector,setSector]=useState(""),[proposerType,setProposerType]=useState("community"),[proposerName,setProposerName]=useState(""),[urgency,setUrgency]=useState("normal");
 const load=useCallback(async()=>{setLoading(true);setError("");try{const r=await fetch("/api/v1/planning",{cache:"no-store"});const b=await r.json();if(!r.ok)throw Error(b.error||"Gagal memuat perencanaan");setData(b.data);setCycleId(current=>current||b.data.cycles[0]?.id||"")}catch(e){setError(e instanceof Error?e.message:"Gagal memuat data")}finally{setLoading(false)}},[]);
 useEffect(()=>{void load()},[load]);
 async function submit(kind:"cycle"|"proposal"){
  setBusy(true);setError("");setMessage("");
  const body=kind==="cycle"?{kind,cycleType,title:cycleTitle,periodStart:start||null,periodEnd:end||null}:{kind,cycleId,title,description,proposedSector:sector,proposerType,proposerName,urgency};
  try{const r=await fetch("/api/v1/planning",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});const b=await r.json();if(!r.ok)throw Error(b.error||"Gagal menyimpan");setMessage(kind==="cycle"?"Siklus perencanaan berhasil dibuat.":"Usulan kegiatan berhasil dicatat.");if(kind==="cycle"){setCycleTitle("");setStart("");setEnd("");}else{setTitle("");setDescription("");setSector("");setProposerName("");}await load()}catch(e){setError(e instanceof Error?e.message:"Gagal menyimpan")}finally{setBusy(false)}
 }
 async function changeStatus(id:string,status:string){setBusy(true);setError("");try{const r=await fetch("/api/v1/planning",{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({id,status})});const b=await r.json();if(!r.ok)throw Error(b.error||"Gagal mengubah status");setMessage("Status usulan diperbarui.");await load()}catch(e){setError(e instanceof Error?e.message:"Gagal mengubah status")}finally{setBusy(false)}}
 return <section className="planning-layout">
  <div className="panel"><h2>Buat siklus perencanaan</h2><form className="territory-form" onSubmit={e=>{e.preventDefault();void submit("cycle")}}>
   <label>Jenis siklus<select value={cycleType} onChange={e=>setCycleType(e.target.value as typeof cycleType)}><option value="rkpdes">RKPDes</option><option value="rpjmdes">RPJMDes</option><option value="other">Lainnya</option></select></label>
   <label>Nama siklus<input required minLength={3} maxLength={200} value={cycleTitle} onChange={e=>setCycleTitle(e.target.value)} placeholder="Contoh: RKP Desa Tahun ..."/></label>
   <div className="planning-dates"><label>Periode mulai<input type="date" value={start} onChange={e=>setStart(e.target.value)}/></label><label>Periode selesai<input type="date" value={end} onChange={e=>setEnd(e.target.value)}/></label></div>
   <button disabled={busy}>Simpan siklus</button></form>
  </div>
  <div className="panel"><h2>Catat usulan kegiatan</h2><form className="territory-form" onSubmit={e=>{e.preventDefault();void submit("proposal")}}>
   <label>Siklus perencanaan<select required value={cycleId} onChange={e=>setCycleId(e.target.value)}><option value="">Pilih siklus</option>{data.cycles.map(x=><option key={x.id} value={x.id}>{cycleLabels[x.cycleType]} · {x.title}</option>)}</select></label>
   <label>Nama usulan<input required minLength={3} maxLength={240} value={title} onChange={e=>setTitle(e.target.value)} placeholder="Nama kegiatan atau kebutuhan"/></label>
   <label>Uraian<textarea rows={3} maxLength={8000} value={description} onChange={e=>setDescription(e.target.value)} placeholder="Jelaskan kebutuhan dan tujuan usulan"/></label>
   <div className="planning-dates"><label>Pengusul<select value={proposerType} onChange={e=>setProposerType(e.target.value)}><option value="community">Masyarakat</option><option value="village_government">Pemerintah Desa</option><option value="bpd">BPD</option><option value="institution">Lembaga Desa</option><option value="other">Lainnya</option></select></label><label>Nama kelompok/pengusul<input maxLength={160} value={proposerName} onChange={e=>setProposerName(e.target.value)}/></label></div>
   <div className="planning-dates"><label>Bidang/sektor<input maxLength={120} value={sector} onChange={e=>setSector(e.target.value)} placeholder="Contoh: Infrastruktur"/></label><label>Urgensi<select value={urgency} onChange={e=>setUrgency(e.target.value)}><option value="low">Rendah</option><option value="normal">Normal</option><option value="high">Tinggi</option><option value="urgent">Mendesak</option></select></label></div>
   <button disabled={busy||!data.cycles.length}>Simpan usulan</button>
   {!data.cycles.length&&<p className="profile-form-note">Buat siklus perencanaan terlebih dahulu.</p>}
  </form></div>
  <div className="panel planning-wide"><div className="territory-heading"><h2>Daftar siklus</h2><button className="secondary" type="button" onClick={()=>void load()}>Muat ulang</button></div>
   {loading?<p className="workspace-empty">Memuat data…</p>:data.cycles.length===0?<p className="workspace-empty">Belum ada siklus perencanaan.</p>:data.cycles.map(x=><div className="planning-cycle" key={x.id}><div><strong>{cycleLabels[x.cycleType]} · {x.title}</strong><small>{x.periodStart||"Tanggal belum ditentukan"} – {x.periodEnd||"Belum ditentukan"}</small></div><span>{x.status}</span></div>)}
  </div>
  <div className="panel planning-wide"><h2>Usulan kegiatan</h2>{loading?<p className="workspace-empty">Memuat data…</p>:data.proposals.length===0?<p className="workspace-empty">Belum ada usulan kegiatan.</p>:data.proposals.map(x=><article className="planning-proposal" key={x.id}><div><strong>{x.title}</strong><small>{x.cycleTitle} · {x.proposerName||({community:"Masyarakat",village_government:"Pemerintah Desa",bpd:"BPD",institution:"Lembaga Desa",other:"Lainnya"} as Record<string,string>)[x.proposerType]||x.proposerType}</small>{x.description&&<p>{x.description}</p>}<small>{x.proposedSector||"Bidang belum ditentukan"} · Urgensi {x.urgency}</small>{x.sourceDecisionId&&<small>Terhubung ke keputusan musyawarah</small>}</div><div className="planning-proposal-actions"><span>{statusLabels[x.status]||x.status}</span><select aria-label="Ubah status usulan" disabled={busy} value={x.status} onChange={e=>void changeStatus(x.id,e.target.value)}>{["received","under_review","eligible","deferred","rejected","prioritized","included","completed"].map(s=><option key={s} value={s}>{statusLabels[s]}</option>)}</select></div></article>)}</div>
  {error&&<p className="login-error planning-wide" role="alert">{error}</p>}{message&&<p className="profile-success planning-wide" role="status">{message}</p>}
  <p className="profile-form-note planning-wide">Modul ini mengelola dokumen dan prioritas perencanaan. Status usulan bukan persetujuan anggaran, alokasi APBDes, atau bukti realisasi keuangan. Jadwal dan kewenangan resmi harus mengikuti regulasi yang telah diverifikasi.</p>
 </section>
}
