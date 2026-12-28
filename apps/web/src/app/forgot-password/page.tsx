import Link from "next/link";
import { requestPasswordReset } from "./actions";

export default async function ForgotPasswordPage({ searchParams }: { searchParams: Promise<{ sent?: string; error?: string }> }) {
  const params = await searchParams;
  return <main className="workspace-page"><div className="workspace-brand"><div className="login-logo">D</div><div className="eyebrow">DESAKU OS · PEMULIHAN AKUN</div></div><h1>Lupa kata sandi?</h1><p className="workspace-intro">Masukkan email akun. Jika akun tersedia, instruksi pemulihan akan dikirimkan.</p>{params.sent ? <div className="profile-success" role="status">Jika email terdaftar, instruksi pemulihan telah dikirim.</div> : <form action={requestPasswordReset} className="profile-form"><label>Email akun<input type="email" name="email" autoComplete="email" required/></label>{params.error ? <p className="login-error">Alamat email tidak valid.</p> : null}<button type="submit">Kirim instruksi pemulihan</button></form>}<p className="workspace-intro" style={{marginTop:20}}><Link href="/login">Kembali ke halaman masuk</Link></p></main>;
}
