import { betterAuth } from "better-auth";
import { Pool } from "pg";

const databaseUrl = process.env.DATABASE_URL;
const authSecret = process.env.BETTER_AUTH_SECRET;

if (process.env.NODE_ENV === "production" && (!databaseUrl || !authSecret || authSecret.length < 32)) {
  throw new Error("DATABASE_URL and a 32+ character BETTER_AUTH_SECRET are required in production");
}

const authPool = databaseUrl
  ? new Pool({
      connectionString: databaseUrl,
      max: 5,
      connectionTimeoutMillis: 5000,
      idleTimeoutMillis: 30000,
      // Auth data lives in its own schema. Tenant business data remains in public.
      options: "-c search_path=auth",
    })
  : undefined;

export const auth = betterAuth({
  appName: "DESAKU OS",
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  secret: authSecret || "local-development-only-secret-change-before-use-00000000",
  trustedOrigins: process.env.BETTER_AUTH_TRUSTED_ORIGINS
    ? process.env.BETTER_AUTH_TRUSTED_ORIGINS.split(",").map((origin) => origin.trim()).filter(Boolean)
    : ["http://localhost:3000"],
  database: authPool,
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    minPasswordLength: 12,
    maxPasswordLength: 128,
    revokeSessionsOnPasswordReset: true,
  },
  session: {
    expiresIn: 60 * 60 * 12,
    updateAge: 60 * 60,
    cookieCache: {
      enabled: false,
    },
  },
  rateLimit: {
    enabled: true,
    window: 60,
    max: 10,
  },
  advanced: {
    useSecureCookies: process.env.NODE_ENV === "production",
    database: {
      generateId: "uuid",
    },
  },
});
