import { redirect } from "next/navigation";
import { getCurrentSession } from "@/server/auth/session";
import { getActiveWorkspace } from "@/server/tenants/active-workspace";
import { SignOutButton } from "@/components/sign-out-button";

const navigation = [
  ["⌂", "Beranda"], ["▣", "Pelayanan"], ["♙", "Penduduk"], ["▥", "Pemerintahan"],
  ["▤", "Administrasi"], ["⌖", "Perencanaan"], ["◇", "Aset"], ["▧", "Arsip"],
  ["▦", "Laporan"], ["✦", "Pusat Bantuan"],
];

const modules = [
  ["♙", "Data Penduduk", "Data dasar penduduk dan keluarga desa."],
  ["▣", "Pelayanan Desa", "Permohonan, verifikasi, dan penyelesaian layanan."],
  ["▤", "Surat & Dokumen", "Penyusunan, pemeriksaan, dan penerbitan surat."],
  ["▥", "Tata Pemerintahan", "Profil, organisasi, wilayah, dan kelembagaan."],
  ["▦", "Administrasi Umum", "Agenda, register, disposisi, dan pencatatan."],
  ["⌖", "Perencanaan Desa", "Aspirasi, musyawarah, dan dokumen perencanaan."],
  ["◇", "Inventaris Aset", "Pencatatan, kondisi, lokasi, dan penanggung jawab."],
  ["▧", "Arsip Digital", "Klasifikasi, pencarian, dan retensi arsip."],
  ["☷", "Rapat & Musyawarah", "Jadwal, agenda, peserta, kehadiran, dan keputusan."],
  ["✓", "Tindak Lanjut Musyawarah", "Penanggung jawab, tenggat, dan bukti penyelesaian keputusan."],
  ["§", "Produk Hukum Desa", "Register Perdes, Perkades, keputusan, pemeriksaan, dan arsip."],
];

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const current = await getCurrentSession();
  if (!current) redirect("/login");
  const workspace = await getActiveWorkspace();
  if (!workspace) redirect("/workspaces");

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark">D</div><div><div className="brand-name">DESAKU OS</div><div className="brand-sub">Urusan Desa, Lebih Mudah</div></div></div>
        <div><div className="nav-label">Workspace</div><nav className="nav">{navigation.map(([icon, label], index) => <a className={index === 0 ? "active" : ""} href="#" key={label}><span className="nav-icon">{icon}</span>{label}</a>)}</nav></div>
        <div className="sidebar-foot">WORKSPACE AKTIF<br/><strong>{workspace.name}</strong><br/><br/>DESAKU OS · Fondasi v0.2</div>
      </aside>
      <main className="main">
        <header className="topbar"><div className="crumb">Workspace / <strong>Beranda</strong></div><div className="profile"><span>{(current.user_metadata?.full_name as string | undefined) || current.email || "Pengguna"}</span><SignOutButton /><div className="avatar">{((current.user_metadata?.full_name as string | undefined) || current.email || "US").slice(0, 2).toUpperCase()}</div></div></header>
        <section className="content">
          <div className="welcome"><div><div className="eyebrow">Sistem Informasi Pemerintahan Desa</div><h1>Selamat datang di DESAKU OS</h1><p className="subtitle">Satu ruang kerja untuk pelayanan, administrasi, dan tata kelola desa.</p></div><div className="date-pill">Workspace aktif · {workspace.name}</div></div>
          <div className="stats">
            <div className="stat"><div className="stat-label">Modul dalam rancangan</div><div className="stat-value">20</div><div className="stat-note">Cakupan produk menyeluruh</div></div>
            <div className="stat"><div className="stat-label">Kelompok pengembangan</div><div className="stat-value">4</div><div className="stat-note">Foundation hingga Intelligence</div></div>
            <div className="stat"><div className="stat-label">Prinsip keamanan</div><div className="stat-value">RLS</div><div className="stat-note">Isolasi data per tenant</div></div>
            <div className="stat"><div className="stat-label">Batas sistem keuangan</div><div className="stat-value">Siskeudes</div><div className="stat-note">Bukan pengganti akuntansi desa</div></div>
          </div>
          <div className="section-head"><h2>Akses modul</h2><span>Fondasi navigasi · seluruh domain produk</span></div>
          <div className="modules">{modules.map(([icon, title, description]) => <a className="module-card" href={title === "Tata Pemerintahan" ? "/pemerintahan/organisasi" : title === "Perencanaan Desa" ? "/perencanaan" : title === "Rapat & Musyawarah" ? "/pemerintahan/musyawarah" : title === "Tindak Lanjut Musyawarah" ? "/pemerintahan/tindak-lanjut" : title === "Produk Hukum Desa" ? "/pemerintahan/produk-hukum" : "#"} key={title}><div className="module-icon">{icon}</div><h3>{title}</h3><p>{description}</p></a>)}</div>
          <div className="bottom-grid">
            <div className="panel"><h2>Ruang kerja pemerintahan desa</h2><div className="activity"><span className="activity-dot"/><div><strong>Pelayanan dan administrasi terhubung</strong><small>Permohonan warga dapat menjadi dasar proses dokumen dan arsip.</small></div></div><div className="activity"><span className="activity-dot"/><div><strong>Perencanaan berbasis musyawarah</strong><small>Agenda, hasil musyawarah, keputusan, dan dokumen perencanaan.</small></div></div><div className="activity"><span className="activity-dot"/><div><strong>Data terlindungi antar desa</strong><small>Setiap workspace memiliki batas akses dan data tersendiri.</small></div></div></div>
            <div className="panel"><h2>Status fondasi</h2><div className="notice"><strong>Mode pengembangan.</strong><br/>Autentikasi dasar sudah dipasang. Pemilihan tenant, provisioning, hak akses domain, dan alur operasional masih dalam pembangunan. Jangan gunakan untuk menyimpan data penduduk atau dokumen resmi.</div></div>
          </div>
        </section>
      </main>
    </div>
  );
}
