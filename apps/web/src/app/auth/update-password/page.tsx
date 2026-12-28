import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { updatePassword } from "./actions";

export const dynamic = "force-dynamic";

export default async function UpdatePasswordPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const params = await searchParams;
  return <main className="workspace-page"><div className="workspace-brand"><div className="login-logo">D</div><div className="eyebrow">DESAKU OS · KEAMANAN AKUN</div></div><h1>Buat kata sandi baru</h1><p className="workspace-intro">Gunakan minimal 12 karakter. Setelah diperbarui, masuk kembali dengan kata sandi baru.</p><form action={updatePassword} className="profile-form"><label>Kata sandi baru<input type="password" name="password" minLength={12} maxLength={128} autoComplete="new-password" required/></label>{params.error ? <p className="login-error">Kata sandi tidak valid atau pembaruan gagal. Silakan coba kembali.</p> : null}<button type="submit">Simpan kata sandi</button></form></main>;
}
