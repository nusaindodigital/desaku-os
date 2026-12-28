"use client";

import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authError) {
        setError("Email atau kata sandi tidak sesuai, atau akun belum diaktifkan.");
        return;
      }
      const next = searchParams.get("next");
      const requestedTarget = next ? new URL(next, window.location.origin) : new URL("/workspaces", window.location.origin);
      const target = requestedTarget.origin === window.location.origin
        ? requestedTarget.pathname + requestedTarget.search + requestedTarget.hash
        : "/workspaces";
      router.replace(target);
      router.refresh();
    } catch {
      setError("Layanan masuk belum dapat dihubungi. Periksa koneksi dan konfigurasi server.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-brand">
        <div className="login-logo">D</div>
        <div className="eyebrow">Urusan Desa, Lebih Mudah</div>
        <h1>Selamat datang<br/>di DESAKU OS</h1>
        <p>Ruang kerja terpadu untuk pelayanan, administrasi, dan tata kelola pemerintahan desa.</p>
        <div className="login-location">PILOT WORKSPACE · DESA HENDROSARI</div>
      </section>
      <section className="login-card">
        <div className="eyebrow">Akses workspace</div>
        <h2>Masuk ke akun</h2>
        <p className="login-muted">Gunakan akun yang telah diberikan oleh administrator desa.</p>
        <form onSubmit={submit} className="login-form">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="nama@contoh.go.id"/>
          <label htmlFor="password">Kata sandi</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Kata sandi akun"/>
          {error ? <div className="login-error" role="alert">{error}</div> : null}
          <div style={{ textAlign: "right", fontSize: 11 }}><Link href="/forgot-password">Lupa kata sandi?</Link></div>
          <button type="submit" disabled={busy}>{busy ? "Memeriksa akun..." : "Masuk"}</button>
        </form>
        <div className="login-foot">Pendaftaran mandiri dinonaktifkan. Hubungi administrator untuk undangan dan aktivasi akun.</div>
      </section>
    </main>
  );
}
