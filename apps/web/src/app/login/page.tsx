import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentSession } from "@/server/auth/session";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const user = await getCurrentSession();
  if (user) redirect("/workspaces");
  return <Suspense fallback={<main className="login-page"><div className="login-card">Memuat halaman masuk...</div></main>}><LoginForm /></Suspense>;
}
