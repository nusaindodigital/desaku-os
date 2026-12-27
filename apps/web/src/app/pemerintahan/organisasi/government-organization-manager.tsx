"use client";
import { useEffect,useMemo,useState } from "react";
import type { FormEvent } from "react";
type UnitType="village_government"|"secretariat"|"section"|"affair"|"institution"|"other";
type Unit={id:string;parentUnitId:string|null;code:string;name:string;unitType:UnitType;isActive:boolean};
type Assignment={id:string;governmentUnitId:string;unitName:string;officeCode:string;officeName:string;holderDisplayName:string|null;validFrom:string;validTo:string|null;status:"planned"|"active"|"ended"|"revoked"};
const types:Record<UnitType,string>={village_government:"Pemerintah Desa",secretariat:"Sekretariat",section:"Seksi",affair:"Urusan",institution:"Lembaga",other:"Unit lainnya"};
export function GovernmentOrganizationManager(){
 const [units,setUnits]=useState<Unit[]>([]),[assignments,setAssignments]=useState<Assignment[]>([]);
 const [unitType,setUnitType]=useState<UnitType>("village_government"),[parent,setParent]=useState(""),[code,setCode]=useState(""),[name,setName]=useState("");
 const [officeUnit,setOfficeUnit]=useState(""),[officeCode,setOfficeCode]=useState(""),[officeName,setOfficeName]=useState(""),[holder,setHolder]=useState(""),[from,setFrom]=useState(""),[to,setTo]=useState("");
 const [busy,setBusy]=useState(false),[error,setError]=useState(""),[message,setMessage]=useState("");
 async function load(){setError("");try{const [a,b]=await Promise.all([fetch("/api/v1/government-units",{cache:"no-store"}),fetch("/api/v1/official-assignments",{cache:"no-store"})]);const [x,y]=await Promise.all([a.json(),b.json()]);if(!a.ok||!b.ok)throw Error("Data organisasi tidak dapat dimuat. Periksa hak akses akun.");setUnits(x.data);setAssignments(y.data)}catch(e){setError(e instanceof Error?e.message:"Terjadi kesalahan.")}}
 useEffect(()=>{let alive=true;void Promise.all([fetch("/api/v1/government-units",{cache:"no-store"}).then(r=>r.json().then(b=>({ok:r.ok,b}))),fetch("/api/v1/official-assignments",{cache:"no-store"}).then(r=>r.json().then(b=>({ok:r.ok,b})))]).then(([a,b])=>{if(!alive)return;if(!a.ok||!b.ok)throw Error("Data organisasi tidak dapat dimuat. Periksa hak akses akun.");setUnits(a.b.data);setAssignments(b.b.data)}).catch(e=>{if(alive)setError(e instanceof Error?e.message:"Terjadi kesalahan.")});return()=>{alive=false}},[]);
 const activeUnits=useMemo(()=>units.filter(x=>x.isActive),[units]);
 const parentOptions=activeUnits.filter(x=>x.unitType!=="institution");
 async function submitUnit(e:FormEvent){e.preventDefault();setBusy(true);setError("");setMessage("");try{const r=await fetch("/api/v1/government-units",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({unitType, parentUnitId:unitType==="village_government"?null:parent,code,name})});const b=await r.json();if(!r.ok)throw Error(b.error==="organization_constraint_conflict"?"Struktur bertentangan dengan aturan atau kode sudah digunakan.":"Unit organisasi gagal disimpan.");setCode("");setName("");setParent("");setMessage("Unit organisasi berhasil ditambahkan.");await load()}catch(e){setError(e instanceof Error?e.message:"Terjadi kesalahan.")}finally{setBusy(false)}}
 async function submitAssignment(e:FormEvent){e.preventDefault();setBusy(true);setError("");setMessage("");try{const r=await fetch("/api/v1/official-assignments",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({governmentUnitId:officeUnit,officeCode,officeName,holderDisplayName:holder,validFrom:from,validTo:to||null,status:"planned"})});const b=await r.json();if(!r.ok)throw Error(b.error==="active_assignment_overlap"?"Masa jabatan bertumpang tindih dengan penugasan aktif lain.": "Penugasan jabatan gagal disimpan.");setOfficeCode("");setOfficeName("");setHolder("");setFrom("");setTo("");setMessage("Riwayat penugasan berhasil dicatat sebagai rencana. Aktifkan setelah dokumen pengangkatan diverifikasi.");await load()}catch(e){setError(e instanceof Error?e.message:"Terjadi kesalahan.")}finally{setBusy(false)}}
 async function closeAssignment(id:string,status:"ended"|"revoked"){if(!window.confirm(status==="ended"?"Akhiri penugasan ini?":"Catat penugasan ini dibatalkan?"))return;setBusy(true);try{const r=await fetch("/api/v1/official-assignments",{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({id,status})});if(!r.ok)throw Error("Perubahan status gagal disimpan.");setMessage(status==="ended"?"Masa penugasan diakhiri.":"Penugasan dibatalkan.");await load()}catch(e){setError(e instanceof Error?e.message:"Terjadi kesalahan.")}finally{setBusy(false)}}
 const labels=(s:Assignment["status"])=>({planned:"Direncanakan",active:"Aktif",ended:"Berakhir",revoked:"Dibatalkan"}[s]);
 return <section className="org-layout">
 <div className="panel"><h2>Struktur organisasi</h2><form className="territory-form" onSubmit={submitUnit}>
 <label>Jenis unit<select value={unitType} onChange={e=>setUnitType(e.target.value as UnitType)}>{Object.entries(types).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
 {unitType!=="village_government"&&<label>Unit induk<select required value={parent} onChange={e=>setParent(e.target.value)}><option value="">Pilih unit induk</option>{parentOptions.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label>}
 <label>Kode unit<input required maxLength={40} value={code} onChange={e=>setCode(e.target.value)} placeholder="Kode sesuai dokumen internal"/></label>
 <label>Nama unit<input required maxLength={160} value={name} onChange={e=>setName(e.target.value)} placeholder="Nama unit organisasi"/></label>
 <button disabled={busy|| (unitType!=="village_government"&&!parent)}>Tambah unit</button></form>
 <div className="org-tree">{units.map(u=><div className={"org-unit "+(!u.isActive?"inactive":"")} key={u.id}><span>{types[u.unitType]}</span><strong>{u.name}</strong><small>{u.code} · {u.isActive?"Aktif":"Nonaktif"}</small></div>)}</div>
 </div>
 <div className="panel"><h2>Catat jabatan dan penugasan</h2><form className="territory-form" onSubmit={submitAssignment}>
 <label>Unit organisasi<select required value={officeUnit} onChange={e=>setOfficeUnit(e.target.value)}><option value="">Pilih unit</option>{activeUnits.map(u=><option key={u.id} value={u.id}>{u.name}</option>)}</select></label>
 <label>Kode jabatan<input required maxLength={40} value={officeCode} onChange={e=>setOfficeCode(e.target.value)} placeholder="Kode internal jabatan"/></label>
 <label>Nama jabatan<input required maxLength={160} value={officeName} onChange={e=>setOfficeName(e.target.value)} placeholder="Nama jabatan sesuai dasar hukum"/></label>
 <label>Nama pejabat<input maxLength={160} value={holder} onChange={e=>setHolder(e.target.value)} placeholder="Nama pejabat (opsional untuk rencana)"/></label>
 <label>Mulai berlaku<input required type="date" value={from} onChange={e=>setFrom(e.target.value)}/></label>
 <label>Sampai tanggal (opsional)<input type="date" value={to} onChange={e=>setTo(e.target.value)}/></label>
 <p className="profile-form-note">Catatan baru berstatus Direncanakan. Data tidak otomatis menjadi pengangkatan resmi atau memberi kewenangan tanda tangan.</p>
 <button disabled={busy||!officeUnit}>Catat penugasan</button></form>
 </div>
 <div className="panel org-history"><div className="territory-heading"><h2>Riwayat jabatan</h2><button type="button" className="secondary" onClick={()=>void load()}>Muat ulang</button></div>
 {assignments.length===0?<p className="workspace-empty">Belum ada riwayat penugasan.</p>:assignments.map(a=><div className="org-assignment" key={a.id}><div><strong>{a.officeName}</strong><small>{a.unitName} · {a.officeCode}</small><small>{a.holderDisplayName||"Pejabat belum ditetapkan"} · {a.validFrom}{a.validTo?" s.d. "+a.validTo:""}</small></div><span className={"org-status "+a.status}>{labels(a.status)}</span>{(a.status==="planned"||a.status==="active")&&<div className="territory-actions-inline"><button type="button" className="secondary" disabled={busy} onClick={()=>void closeAssignment(a.id,"ended")}>Akhiri</button><button type="button" className="danger" disabled={busy} onClick={()=>void closeAssignment(a.id,"revoked")}>Batalkan</button></div>}</div>)}
 </div>
 {error&&<p className="login-error" role="alert">{error}</p>}{message&&<p className="profile-success" role="status">{message}</p>}
 </section>
}
