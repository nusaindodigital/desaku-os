# Architecture Decision Records — Initial Register

**Status:** Proposed decisions; accepted only after implementation review and pilot validation.

| ID | Decision | Current position | Consequences | Status |
|---|---|---|---|---|
| ADR-001 | Application architecture | Modular monolith first | Lower operational complexity; requires disciplined module boundaries | Proposed |
| ADR-002 | Primary database | PostgreSQL with RLS | Strong integrity and tenant defense; connection context must be transaction-scoped | Proposed |
| ADR-003 | API style | Versioned REST API | Clear contracts and broad client support | Proposed |
| ADR-004 | Tenant model | One village workspace per tenant; user may hold multiple memberships | Every request resolves one active tenant; no implicit global tenant | Proposed |
| ADR-005 | Authorization | RBAC plus contextual and workflow constraints | Requires explicit permission catalogue and role approval | Proposed |
| ADR-006 | File access | Private object storage with authorization-gated delivery | Public links are prohibited for restricted records | Proposed |
| ADR-007 | Async execution | Durable idempotent jobs; introduce when workflows require it | More operational components, but avoids request timeouts and unsafe retries | Proposed |
| ADR-008 | Public information | Explicit publication workflow and separate public data boundary | Public portal never queries unrestricted private records | Proposed |
| ADR-009 | AI | Permission-aware retrieval and human-reviewed drafts | AI cannot issue official decisions or leak inaccessible data | Proposed |
| ADR-010 | Financial boundary | No village financial ledger or Siskeudes replacement | Planning and asset inventory remain distinct from financial accounting | Product constraint |

## Rejected defaults

- Microservices at the initial pilot stage without measured need.
- Client-controlled tenant IDs, role claims or approval fields.
- UI-only authorization.
- Public object-storage buckets for internal village documents.
- One shared unrestricted database role for migrations, application runtime and reporting.
- AI-generated legal grounds or autonomous official approvals.
- Direct cross-module writes that bypass domain services.

## Review triggers

Revisit an ADR only with evidence: measured scale, security test findings, operational cost, regulatory change, pilot feedback or a concrete integration requirement. Record the trade-off and migration plan before changing it.
