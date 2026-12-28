"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requestPasswordReset(formData: FormData) {
  const email = formData.get("email");
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    redirect("/forgot-password?error=invalid_email");
  }
  const supabase = await createClient();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: new URL("/auth/callback?next=/auth/update-password", appUrl).toString(),
  });
  redirect("/forgot-password?sent=1");
}
