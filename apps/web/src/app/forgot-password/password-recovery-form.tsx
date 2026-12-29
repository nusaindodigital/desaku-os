"use client";

import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type RecoveryState = "idle" | "sending" | "sent" | "error";

function getRecoveryMessage(error: { code?: string; status?: number; message: string }) {
  const code = error.code ?? "";
  if (code === "over_email_send_rate_limit" || error.status === 429) {
    return "Terlalu banyak permintaan email. Tunggu beberapa menit sebelum mencoba kembali.";
  }
  if (code === "email_address_invalid") {
    return "Alamat email tidak valid. Periksa kembali penulisannya.";
  }
  if (code === "smtp_sender_not_allowed" || code === "email_provider_disabled") {
    return "Layanan email Supabase belum siap. Administrator perlu memeriksa konfigurasi SMTP.";
  }
  if (error.status && error.status >= 500) {
    return "Layanan pemulihan sedang mengalami gangguan. Coba kembali beberapa saat lagi.";
  }
  return "Permintaan belum berhasil dikirim. Periksa alamat email dan konfigurasi Auth, lalu coba kembali.";
}

export function PasswordRecoveryForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<RecoveryState>("idle");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("sending");
    setMessage("");

    try {
      const supabase = createClient();
      const redirectTo = new URL("/auth/callback?next=/auth/update-password", window.location.origin).toString();
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });

      if (error) {
        console.error("[password-recovery] Supabase rejected request", {
          code: error.code,
          status: error.status,
          message: error.message,
        });
        setMessage(getRecoveryMessage(error));
        setState("error");
        return;
      }

      setState("sent");
      setMessage("Permintaan diterima. Jika alamat email terdaftar, Supabase akan mengirim tautan pemulihan. Periksa Kotak Masuk dan folder Spam.");
    } catch (error) {
      console.error("[password-recovery] Client request failed", error);
      setMessage("Aplikasi belum dapat menghubungi layanan pemulihan. Muat ulang halaman dan coba kembali.");
      setState("error");
    }
  }

  return (
    <form onSubmit={submit} className="profile-form">
      <label htmlFor="recovery-email">Email akun</label>
      <input
        id="recovery-email"
        type="email"
        name="email"
        autoComplete="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="nama@email.com"
        disabled={state === "sending"}
      />
      {message ? (
        <p className={state === "sent" ? "profile-success" : "login-error"} role={state === "sent" ? "status" : "alert"}>
          {message}
        </p>
      ) : null}
      <button type="submit" disabled={state === "sending"}>
        {state === "sending" ? "Mengirim permintaan..." : "Kirim instruksi pemulihan"}
      </button>
    </form>
  );
}
