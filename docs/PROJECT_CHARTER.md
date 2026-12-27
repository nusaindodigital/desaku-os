# DESAKU OS — Project Charter

**Tagline:** Urusan Desa, Lebih Mudah.  
**Pilot:** Desa Hendrosari, Kecamatan Menganti, Kabupaten Gresik, Jawa Timur.  
**Product direction:** Multi-tenant SaaS for Indonesian village administration.

## Mission
Build a secure, practical, regulation-aware digital workspace for village governments. The product must simplify administrative work without replacing legally mandated government systems.

## Product boundaries
- DESAKU OS is not a village financial-management/accounting system.
- Do not duplicate or claim to replace Siskeudes.
- Planning workflows may support preparation, documentation, and lawful data handoff, subject to verified regulations.
- Sensitive population data must be protected by strict authorization, tenant isolation, auditability, and privacy-by-design.

## Product scope

DESAKU OS is a full village-government operating workspace, **not a correspondence-only application**. The authoritative 20-module scope, cross-module journeys, navigation model, delivery groups and exclusions are maintained in:

- [Full Product Scope and Module Blueprint](product/FULL_PRODUCT_SCOPE_AND_MODULE_BLUEPRINT.md)
- [Module Requirements Matrix](product/MODULE_REQUIREMENTS_MATRIX.md)

The 20 modules cover platform and tenant management; users, roles and authority; village profile and organization; territory; population and family administration; public services; correspondence and official documents; general administration; meetings and deliberations; planning and development documentation; village legal products; asset inventory; social assistance administration; village personnel; BPD and village institutions; digital archive; public information and village portal; reports and analytics; AI assistant and knowledge center; and integration/data exchange.

Delivery is phased to control risk and validate real workflows. Phasing is an implementation sequence, **not a reduction of the agreed product scope**. The product principle is: **fitur lengkap di belakang, sederhana di depan**.

## Security architecture reference

The security design baseline is [Multi-Tenant Security and RLS Blueprint](security/MULTITENANT_SECURITY_AND_RLS_BLUEPRINT.md). It is an architecture blueprint, not evidence that controls have already been implemented or independently tested. Production use requires implementation, automated tenant-isolation tests, privacy review, operational controls and security verification.

## Engineering principles
- Research established products and workflows before designing features.
- Verify regulations from authoritative sources and record effective dates, amendments, and jurisdiction.
- Multi-tenant isolation must be enforced server-side and in database policies, not only in the UI.
- Apply least privilege, secure authentication, audit logs, retention controls, and privacy-by-design.
- AI must cite sources, disclose uncertainty, avoid inventing legal grounds, and never make official decisions.
- Prefer small, reviewable changes with tests and documented decisions.
- Do not add dependencies or infrastructure without a justified need.

## Delivery method
Research → requirements and gap analysis → regulatory mapping → workflow validation with pilot users → architecture and threat model → implementation → automated tests → pilot acceptance → staged rollout.

## Open decisions
- Final module scope and role matrix.
- Current national and local legal requirements and document formats.
- Hosting/data residency and backup strategy.
- Integration and export boundaries with existing government systems.
- Licensing strategy for any third-party code or assets.
