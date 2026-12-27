import { NextResponse } from "next/server";
import { getCurrentSession } from "@/server/auth/session";
import { getCurrentUserWorkspaces } from "@/server/tenants/workspaces";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const current = await getCurrentSession();
  if (!current) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });

  try {
    const workspaces = await getCurrentUserWorkspaces();
    return NextResponse.json({ data: workspaces });
  } catch {
    return NextResponse.json({ error: "workspace_lookup_unavailable" }, { status: 503 });
  }
}
