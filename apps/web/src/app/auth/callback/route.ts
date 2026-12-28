import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = searchParams.get("next");
  const requestedNext = next ? new URL(next, request.url) : new URL("/workspaces", request.url);
  const safeNext =
    requestedNext.origin === request.nextUrl.origin && requestedNext.pathname.startsWith("/")
      ? requestedNext
      : new URL("/workspaces", request.url);

  const supabase = await createClient();

  // Supabase email templates can return either a PKCE code or a token hash.
  // Token-hash verification also works when the email is opened in another browser.
  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (!error) return NextResponse.redirect(safeNext);
  }

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(safeNext);
  }

  return NextResponse.redirect(new URL("/login?error=auth_callback", request.url));
}
