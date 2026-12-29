import Link from "next/link";
import { PasswordRecoveryForm } from "./password-recovery-form";

export const dynamic = "force-dynamic";

export default function ForgotPasswordPage() {
  return (
    <main className="workspace-page">
      <div className="workspace-brand">
        <div className="login-logo">D</div>
        <div className="eyebrow">DESAKU OS · PEMULIHAN AKUN</div>
      </div>
      <h1>Lupa kata sandi?</h1>
      <p className="workspace-intro">Masukkan email akun yang menerima undangan DESAKU OS. Jika akun tersedia, instruksi pemulihan akan dikirimkan.</p>
      <PasswordRecoveryForm />
      <p className="workspace-intro" style={{ marginTop: 20 }}>
        <Link href="/login">Kembali ke halaman masuk</Link>
      </p>
    </main>
  );
}
