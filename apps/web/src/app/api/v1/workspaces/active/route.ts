import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentSession } from "@/server/auth/session";
import { activeWorkspaceCookie } from "@/server/tenants/active-workspace";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const user = await getCurrentSession();
  if (!user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });

  const allowedOrigins = (process.env.APP_TRUSTED_ORIGINS || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000")
    .split(",").map((value) => value.trim()).filter(Boolean);
  const origin = request.headers.get("origin");
  if (!origin || !allowedOrigins.some((value) => {
    try { return new URL(value).origin === new URL(origin).origin; } catch { return false; }
  })) return NextResponse.json({ error: "invalid_origin" }, { status: 403 });

  let body: unknown;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  const tenantId = typeof body === "object" && body !== null && "tenantId" in body
    ? (body as { tenantId?: unknown }).tenantId : null;
  if (typeof tenantId !== "string" || !/^[0-9a-f-]{36}$/i.test(tenantId)) {
    return NextResponse.json({ error: "invalid_workspace" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase.from("tenant_memberships")
    .select("tenant_id, tenants!inner(id)")
    .eq("user_id", user.id).eq("tenant_id", tenantId).eq("status", "active")
    .eq("tenants.status", "active").maybeSingle();
  if (error || !data) return NextResponse.json({ error: "workspace_not_available" }, { status: 403 });

  const response = NextResponse.json({ success: true });
  response.cookies.set(activeWorkspaceCookie, tenantId, {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "strict", path: "/", maxAge: 60 * 60 * 12,
  });
  return response;
}
