"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requestPasswordReset(formData: FormData) {
  const email = formData.get("email");
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    redirect("/forgot-password?error=invalid_email");
  }

  const configuredAppUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (!configuredAppUrl) {
    redirect("/forgot-password?error=app_url_not_configured");
  }

  let redirectTo: string;
  try {
    const appOrigin = new URL(configuredAppUrl);
    if (appOrigin.protocol !== "https:" && process.env.NODE_ENV === "production") {
      redirect("/forgot-password?error=invalid_app_url");
    }
    redirectTo = new URL("/auth/callback", appOrigin.origin).toString();
  } catch {
    redirect("/forgot-password?error=invalid_app_url");
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
    if (error) {
      // Keep provider details out of the URL/UI; the failure must never be shown as success.
      console.error("[password-recovery] Supabase request failed:", error.code ?? error.message);
      redirect("/forgot-password?error=request_failed");
    }
  } catch (error) {
    // Next.js redirect() throws internally; preserve its redirect response.
    if (error && typeof error === "object" && "digest" in error &&
      typeof error.digest === "string" && error.digest.startsWith("NEXT_REDIRECT")) {
      throw error;
    }
    console.error("[password-recovery] Unexpected request failure:", error);
    redirect("/forgot-password?error=request_failed");
  }

  redirect("/forgot-password?sent=1");
}
