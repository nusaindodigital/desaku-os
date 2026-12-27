import { redirect } from "next/navigation";
import { getCurrentSession } from "@/server/auth/session";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const session = await getCurrentSession();
  if (session) redirect("/");
  return <LoginForm />;
}
