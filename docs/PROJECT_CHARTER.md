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

## Initial capability areas to investigate
1. Village profile, government structure, and territorial organization.
2. Population and family administration, demographic statistics, and population events.
3. Correspondence: templates, numbering, approval, signature records, QR verification, agenda, and archive.
4. General administration registers and books.
5. Development planning documentation (RPJMDes/RKPDes), after legal verification.
6. Deliberations and meetings: invitations, attendance, minutes, decisions, and official records.
7. Village legal products: Perdes, Perkades, and decisions.
8. Village asset inventory and documentation, without financial accounting.
9. Social assistance administration and recipient data, with controlled access.
10. Village personnel and BPD administration.
11. Public-service portal and digital archive.
12. AI-assisted drafting and regulatory discovery with human approval and source traceability.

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
