import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    if (process.env.NODE_ENV === "production") {
      return NextResponse.json({ error: "Authentication service is not configured" }, { status: 503 });
    }
    return response;
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([name, value]) => response.headers.set(name, value));
      },
    },
  });

  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;
  const pathname = request.nextUrl.pathname;
  const isPublic = pathname === "/login" || pathname === "/forgot-password" || pathname.startsWith("/auth/callback") ||
    pathname === "/api/v1/health" || pathname.startsWith("/_next/") ||
    pathname === "/favicon.ico" || /\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js)$/.test(pathname);

  if ((!claims || error) && !isPublic) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (claims && pathname === "/login") {
    const next = request.nextUrl.searchParams.get("next");
    const requestedTarget = next ? new URL(next, request.url) : new URL("/workspaces", request.url);
    const target = requestedTarget.origin === request.nextUrl.origin ? requestedTarget : new URL("/workspaces", request.url);
    return NextResponse.redirect(target);
  }

  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
