"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { UserWorkspace } from "@/server/tenants/workspaces";

export function WorkspacePicker({ workspaces }: { workspaces: UserWorkspace[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function choose(tenantId: string) {
    setBusy(tenantId);
    setError("");
    try {
      const response = await fetch("/api/v1/workspaces/active", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ tenantId }),
      });
      if (!response.ok) throw new Error("Tidak dapat mengaktifkan workspace ini.");
      router.replace("/");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Terjadi kesalahan.");
    } finally {
      setBusy(null);
    }
  }

  return <div className="workspace-list">
    {workspaces.map((workspace) => <button className="workspace-option" key={workspace.id} disabled={busy !== null} onClick={() => choose(workspace.id)}>
      <span className="workspace-avatar">D</span><span><strong>{workspace.name}</strong><small>{workspace.slug} · {workspace.timezone}</small></span><span className="workspace-arrow">{busy === workspace.id ? "…" : "→"}</span>
    </button>)}
    {error ? <p className="login-error" role="alert">{error}</p> : null}
  </div>;
}
