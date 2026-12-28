import Link from "next/link";
import { requestPasswordReset } from "./actions";

const errorMessages: Record<string, string> = {
  invalid_email: "Format alamat email belum benar.",
  app_url_not_configured: "Alamat aplikasi belum dikonfigurasi. Hubungi administrator.",
  invalid_app_url: "Konfigurasi alamat aplikasi tidak valid. Hubungi administrator.",
  request_failed: "Supabase menolak permintaan pemulihan. Periksa konfigurasi URL pemulihan atau coba beberapa saat lagi.",
};

export default async function ForgotPasswordPage({ searchParams }: { searchParams: Promise<{ sent?: string; error?: string }> }) {
  const params = await searchParams;
  return <main className="workspace-page"><div className="workspace-brand"><div className="login-logo">D</div><div className="eyebrow">DESAKU OS · PEMULIHAN AKUN</div></div><h1>Lupa kata sandi?</h1><p className="workspace-intro">Masukkan email akun. Jika akun tersedia, instruksi pemulihan akan dikirimkan.</p>{params.sent ? <div className="profile-success" role="status">Permintaan pemulihan berhasil diterima. Jika email terdaftar, instruksi pemulihan akan dikirimkan.</div> : <form action={requestPasswordReset} className="profile-form"><label>Email akun<input type="email" name="email" autoComplete="email" required/></label>{params.error ? <p className="login-error" role="alert">{errorMessages[params.error] ?? "Permintaan belum dapat diproses. Silakan coba kembali."}</p> : null}<button type="submit">Kirim instruksi pemulihan</button></form>}<p className="workspace-intro" style={{marginTop:20}}><Link href="/login">Kembali ke halaman masuk</Link></p></main>;
}
