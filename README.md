# DESAKU OS

**Urusan Desa, Lebih Mudah.**

DESAKU OS is being designed as a secure, multi-tenant operating workspace for Indonesian village governments. The pilot context is Desa Hendrosari, Kecamatan Menganti, Kabupaten Gresik, Jawa Timur.

> **Product scope:** A complete village-government administration and governance workspace — not a correspondence-only application.  
> **Product principle:** Fitur lengkap di belakang, sederhana di depan.

## Project status

**Current stage: application foundation and authentication integration in progress.**

The repository contains research, requirements, data-model drafts, security blueprints, audit tooling and an executable application foundation. It does **not yet represent a production-ready application**. No production deployment, real resident-data migration or security certification is claimed. Supabase Auth and the initial tenant RLS schema are installed in the development Supabase project; end-to-end invitation, email delivery and production deployment checks remain outstanding.

## Start here

1. [Project Charter](docs/PROJECT_CHARTER.md)
2. [Full Product Scope and Module Blueprint](docs/product/FULL_PRODUCT_SCOPE_AND_MODULE_BLUEPRINT.md)
3. [Module Requirements Matrix — 20 modules](docs/product/MODULE_REQUIREMENTS_MATRIX.md)
4. [Multi-Tenant Security and RLS Blueprint](docs/security/MULTITENANT_SECURITY_AND_RLS_BLUEPRINT.md)
5. [Target Technical Architecture](docs/architecture/TARGET_TECHNICAL_ARCHITECTURE.md)
6. [Architecture Decision Records](docs/architecture/ARCHITECTURE_DECISION_RECORDS.md)
7. [Research Register](docs/RESEARCH_REGISTER.md)
8. [Preliminary Regulatory Mapping](docs/legal/PRELIMINARY_REGULATORY_MAPPING.md)
9. [Database Schema Blueprint](docs/data/DATABASE_SCHEMA_BLUEPRINT.md)
10. [Database Migration and Rollout Plan](docs/data/DATABASE_MIGRATION_AND_ROLLOUT_PLAN.md)
11. [Canonical Data Model Draft](docs/data/CANONICAL_DATA_MODEL_DRAFT.md)
12. [Initial ERD and Relationship Rules](docs/data/INITIAL_ERD_AND_RELATIONSHIP_RULES.md)

## Product scope at a glance

The 20 capability areas cover platform and tenant management; users, roles and authority; village profile and organization; territory; population and family administration; public services; correspondence and official documents; general administration; meetings and deliberations; planning and development documentation; village legal products; asset inventory; social assistance administration; village personnel; BPD and village institutions; digital archive; public information and village portal; reports and analytics; AI assistant and knowledge center; and integration/data exchange.

Delivery is phased to reduce risk and validate real workflows. Phasing does not remove any of the agreed product modules.

## Explicit boundaries

- DESAKU OS does not replace Siskeudes and is not a village financial-accounting or APBDes ledger system.
- It does not directly mutate authoritative Dukcapil/SIAK data without an approved legal and technical integration.
- AI may assist with retrieval, analysis and drafting, but cannot make official decisions, approve eligibility or sign/issue official acts autonomously.
- Sensitive resident, family, social-assistance, personnel and institutional data must never be exposed publicly by default.

## Working principles

- Verify laws and local rules using authoritative sources before hardcoding workflows.
- Validate operational processes with pilot users.
- Enforce tenant isolation and authorization server-side and at the database layer.
- Use least privilege, auditability, privacy-by-design and secure data lifecycle controls.
- Keep decisions, assumptions, evidence gaps and acceptance criteria documented.
- Do not publish legacy binaries, database files, credentials or personal data.


## Application foundation

The repository includes a Next.js App Router application, a Bahasa Indonesia workspace shell, PostgreSQL domain foundations, and Supabase Auth integration.

- `apps/web`: Next.js 16 App Router + TypeScript.
- `apps/web/src/lib/supabase`: browser, server and session-refresh clients using `@supabase/ssr`.
- `apps/web/src/proxy.ts`: refreshes/verifies Supabase sessions and protects application routes.
- `db/migrations/0001_platform_tenant_security.sql`: tenant membership, roles, permissions and audit schema.
- `db/migrations/0015_supabase_auth_and_membership_rls.sql`: Supabase Auth profile trigger and membership-aware RLS.
- `docker-compose.yml`: local PostgreSQL for domain/database development; use Supabase (hosted or Supabase CLI) for Auth.
- `.env.example`: environment template; never commit real credentials.

### Local development

Requirements: Node.js 20.9+ and pnpm 11.25.0.

```bash
pnpm install
docker compose up -d postgres
```

Copy `.env.example` to `apps/web/.env.local`. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the Supabase project's Connect dialog. Keep the restricted application `DATABASE_URL` separate from the privileged `MIGRATION_DATABASE_URL`.

```bash
pnpm dev
```

Open `http://localhost:3000`. Login uses Supabase Auth with email/password, cookie-backed SSR sessions, password recovery and server-side session validation. Self-service signup is not part of the app; account creation must use a controlled administrator invitation process. The Supabase Auth schema is managed by Supabase. **Do not apply the former `0003_auth_schema.sql` Better Auth migration** to a Supabase project.

For a full Supabase local environment use the Supabase CLI (`supabase start`); the plain Docker PostgreSQL service does not include Supabase Auth. Configure the Auth Site URL and allowed redirect URLs for each environment, including `/auth/callback`.

### Security implementation status

Tenant membership discovery is constrained to the authenticated Supabase user. The active workspace cookie is only a selector; each server-side resolution rechecks active membership. Tenant-owned business queries continue to use the restricted `desaku_app` database role and transaction-local tenant context. Browser roles cannot insert memberships, assign roles, or access audit events.

Authentication and protected routes are an implementation foundation, not a production security certification. Before handling real resident data, verify the deployed runtime database role, cross-tenant tests, email delivery, password recovery redirects, sign-up disablement, MFA policy for privileged users, and backup/restore procedures.
