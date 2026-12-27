import { NextResponse } from "next/server";
import { Pool } from "pg";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

let pool: Pool | undefined;

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ status: "degraded", checks: { database: "not_configured" } }, { status: 503 });
  }

  try {
    pool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 2, connectionTimeoutMillis: 2500 });
    await pool.query("select 1");
    return NextResponse.json({ status: "ok", checks: { database: "reachable" } });
  } catch {
    return NextResponse.json({ status: "degraded", checks: { database: "unavailable" } }, { status: 503 });
  }
}
