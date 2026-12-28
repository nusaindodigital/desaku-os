"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function SignOutButton({ className, label = "Keluar" }: { className?: string; label?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function signOut() {
    if (busy) return;
    setBusy(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut({ scope: "local" });
      router.replace("/login");
      router.refresh();
    } finally { setBusy(false); }
  }
  return <button type="button" className={className || "signout-button"} onClick={signOut} disabled={busy}>{busy ? "Keluar..." : label}</button>;
}
