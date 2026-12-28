"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function updatePassword(formData: FormData) {
  const password = formData.get("password");
  if (typeof password !== "string" || password.length < 12 || password.length > 128) {
    redirect("/auth/update-password?error=invalid_password");
  }
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { error } = await supabase.auth.updateUser({ password });
  if (error) redirect("/auth/update-password?error=update_failed");
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login?password_updated=1");
}
