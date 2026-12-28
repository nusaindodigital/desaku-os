# ADR 0002 — Supabase Auth for DESAKU OS

- **Status:** Accepted
- **Date:** 2026-12-28
- **Decision owners:** DESAKU OS project

## Context

DESAKU OS needs verified identity, cookie-backed sessions for Next.js App Router, email/password sign-in, account recovery, session revocation and secure tenant membership discovery. The first application scaffold used Better Auth with a hand-authored `auth` schema. The selected managed database platform is Supabase, which already owns and operates its `auth` schema and exposes a supported Auth API.

## Decision

Use **Supabase Auth** as the only identity and session provider. Use `@supabase/supabase-js` and `@supabase/ssr` with request-scoped browser/server clients. Refresh and verify claims in Next.js `src/proxy.ts`; independently validate the current user in server pages and route handlers using `auth.getUser()`.

Self-service sign-up remains disabled. Accounts are created through a controlled operator invitation workflow. Email confirmation and password recovery return through the PKCE callback route.

## Authorization and tenant boundary

Supabase Auth identifies a user; it does not itself grant access to a village workspace. Active tenant membership remains a separate, database-owned authorization relation. Browser queries can discover only the authenticated user's own membership and tenants where that user has active membership. The active workspace cookie is an untrusted selector and is revalidated on every server request.

Existing domain services continue to use a restricted non-owner PostgreSQL runtime role and transaction-local `app.user_id` / `app.tenant_id` context after server-side authorization. Browser clients never receive a database connection string, service-role key or privileged API key.

## Consequences

- Supabase-managed `auth` schema replaces the former Better Auth tables; the legacy `0003_auth_schema.sql` migration is retired.
- Supabase Auth users use UUID identities. `tenant_memberships.user_id` stores that UUID as text for the existing schema compatibility.
- Supabase project Auth URL configuration, email provider, public signup disablement and environment-specific redirect URLs are operational prerequisites.
- Existing Better Auth identities are not automatically migrated. Before importing any real identities, define and test a separate account migration/invitation procedure.
- Authentication implementation is not a production security certification; tenant RLS, role grants, MFA, email delivery, audit, backup and recovery must pass release gates.
