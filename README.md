# DESAKU OS

**Urusan Desa, Lebih Mudah.**

DESAKU OS is being designed as a secure, multi-tenant operating workspace for Indonesian village governments. The pilot context is Desa Hendrosari, Kecamatan Menganti, Kabupaten Gresik, Jawa Timur.

> **Product scope:** A complete village-government administration and governance workspace — not a correspondence-only application.  
> **Product principle:** Fitur lengkap di belakang, sederhana di depan.

## Project status

**Current stage: application foundation and authentication integration in progress.**

The repository currently contains research, requirements, data-model drafts, security blueprints and audit tooling. It does **not yet represent a production-ready application**. No production deployment, real resident-data migration or security certification is claimed. Authentication code and SQL schema are committed but have not yet been installed or executed in a live environment.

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

The repository now includes the first executable web-application scaffold:

- `apps/web`: Next.js App Router application, Bahasa Indonesia workspace shell and initial dashboard.
- `apps/web/src/app/api/v1/health`: database readiness endpoint (returns degraded until `DATABASE_URL` is configured).
- `db/migrations/0001_platform_tenant_security.sql`: initial tenant membership, role/permission and audit schema with tenant RLS policies.
- `docker-compose.yml`: local PostgreSQL 17 development service.
- `.env.example`: local environment template; never put real credentials in Git.

### Local development

Requirements: Node.js 20.9+ and pnpm 11.25.0.

```bash
pnpm install
docker compose up -d postgres
```

Copy `.env.example` to `apps/web/.env.local`, generate a unique `BETTER_AUTH_SECRET` using `openssl rand -base64 32`, and keep local secrets out of Git. Apply migrations 0001, 0002, and 0003 using a dedicated migration credential:

```bash
psql "postgresql://<migration-user>:<password>@localhost:5433/desaku_os" -v ON_ERROR_STOP=1 -f db/migrations/0001_platform_tenant_security.sql
pnpm dev
```

Open `http://localhost:3000`. The sign-in flow uses Better Auth with sign-up disabled. Auth data is isolated in the PostgreSQL `auth` schema. Workspace discovery is restricted to active memberships using transaction-local `app.user_id`; active workspace selection uses a signed HttpOnly cookie and rechecks membership server-side. Tenant provisioning and user invitation remain disabled until their controlled workflow is implemented. The auth schema must pass the Better Auth schema check before sign-in is used. Do not enter real resident data.

### Security implementation status

The first migration defines row-level security policies for tenant memberships, roles, role assignments and audit events. A production runtime role, transaction-scoped tenant context helper, membership-resolution flow, negative cross-tenant tests, and migration/rollback verification are still required before the database is safe for application use.
