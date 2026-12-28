import { Pool } from "pg";

const globalForPool = globalThis as typeof globalThis & { desakuPool?: Pool };

export function getDatabasePool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not configured");

  if (!globalForPool.desakuPool) {
    globalForPool.desakuPool = new Pool({
      connectionString,
      // Netlify runs this in serverless functions; keep one client per warm instance.\n      max: process.env.NETLIFY === "true" ? 1 : 10,
      connectionTimeoutMillis: 5000,
      idleTimeoutMillis: 30000,
      options: "-c search_path=auth,public",
    });
  }
  return globalForPool.desakuPool;
}
