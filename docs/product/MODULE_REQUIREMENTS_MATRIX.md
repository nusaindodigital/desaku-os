# Module Requirements Matrix

**Status:** Product requirements baseline — draft for pilot validation  
**Scope authority:** `docs/product/FULL_PRODUCT_SCOPE_AND_MODULE_BLUEPRINT.md`  
**Product rule:** DESAKU OS is a full village-government operating workspace, not a correspondence-only application.

## 1. How to use this matrix

This matrix establishes the minimum requirements envelope for all 20 modules. It is not a claim that every workflow or legal authority has already been verified. Before implementation, each module must have: confirmed users and authority, process map, data dictionary/classification, applicable legal evidence, permission map, audit events, import/export boundary, accessibility/usability criteria, and acceptance tests.

**Evidence labels**
- **Needs legal verification:** verify current national and East Java/Gresik rules and article-level authority before production.
- **Needs pilot validation:** confirm the actual Hendrosari workflow, roles, forms and operational practice.
- **Boundary-sensitive:** requires explicit interface/authority boundary with another government system or institution.

## 2. Twenty-module requirements matrix

| # | Module | Primary users | Core records | Minimum workflow / capability | Dependencies and gates |
|---:|---|---|---|---|---|
| 1 | Platform and tenant management | Platform operator; tenant owner | Tenant, subscription/plan, lifecycle, configuration | Provision → configure → activate → suspend/close with traceable reason | Tenant isolation, billing/contract policy, support-access controls |
| 2 | User, role and authority management | Tenant admin; village leadership; users | User membership, role, permission, organizational scope | Invite → approve → assign least-privilege role → review/revoke | Module 1; security blueprint; needs pilot validation |
| 3 | Village profile and government organization | Tenant admin; secretary; authorized staff | Village identity, official contacts, organization chart, office holders | Maintain → review → approve effective-dated changes | Official reference sources; needs legal and pilot validation |
| 4 | Territory and regional structure | Population admin; authorized staff | Dusun, RW, RT, boundaries/reference codes | Create/update → validate hierarchy → publish internal reference | Module 3; geospatial source and authority need verification |
| 5 | Population and family administration | Population admin; authorized officials | Resident, household, family relationship, address, population events | Register/import → verify → update/mutate → review history → controlled extract | Modules 2–4; Dukcapil/SIAK boundary; PDP and population-law review |
| 6 | Public service and citizen requests | Service desk; verifier; authorized approver; applicant | Service catalogue, application, requirements, status, decision | Submit → validate → assign → process → approve/reject → notify → archive | Modules 2, 5, 7, 16; service-specific legal authority |
| 7 | Correspondence and official documents | Operator; reviewer; authorized signatory | Letter template, draft, numbering, disposition, issued document | Request/draft → verify data → review → approve/sign outside or via authorized mechanism → issue/register | Modules 2, 5, 6, 16; signature and template validity |
| 8 | General administration and registers | Secretary; administration staff | Incoming/outgoing mail, agenda, registers, disposition | Receive/register → classify → assign → follow up → close/archive | Modules 2, 7, 16; archive/records rules |
| 9 | Meetings and deliberations | Secretary; village leadership; BPD; invited participants | Agenda, invitation, attendance, minutes, decisions, action items | Plan → invite → record attendance → minute → approve → track actions | Modules 2, 15, 16; needs pilot validation |
| 10 | Planning and development documentation | Village planning team; leadership; BPD | Aspirations, proposals, plans, indicators, activities, evidence | Collect → deliberate → prioritize → draft → review → approve → monitor | Modules 3, 9, 15, 18; PP 16/2026 and local rules require full review |
| 11 | Village legal products | Secretary; drafting team; authorized approver | Draft regulation/decision, legal basis, review notes, promulgation/publication record | Initiate → draft → harmonize/review → approve → register → publish/archive | Modules 2, 8, 16, 17; legal hierarchy and local legal review | Initial schema, tenant isolation, register API and draft/review UI are implemented; approval/publishing remain gated by verified archive evidence and authority.
| 12 | Asset inventory | Asset manager; secretary; authorized reviewer | Asset register, location, custodian, condition, movement, evidence | Register → assign → inspect → transfer/repair/dispose → reconcile | Modules 2, 3, 16; Permendagri 1/2016 as amended; no financial ledger |
| 13 | Social assistance administration | Authorized social-affairs staff; verifier; approver | Program, proposed recipient, eligibility evidence, verification, distribution evidence | Receive criteria/list → verify → review → record distribution/exception → report | Modules 2, 5, 16, 18; highly restricted data; external eligibility authority |
| 14 | Village personnel administration | Secretary; HR/admin; authorized leadership | Personnel profile, position, appointment, attendance/leave if approved, training | Register → appoint/update → authorize duties → track lifecycle → archive | Modules 2, 3, 16; employment/official-status rules need verification |
| 15 | BPD and village institutions | Secretary; BPD secretariat; authorized institution officers | Institution, membership, term, agenda, recommendation, minutes | Maintain roster → schedule → deliberate → record recommendation → follow up | Modules 2, 9, 10, 16; authority and access separation |
| 16 | Digital archive and records management | Archivist/administration; record owners | Record classification, file, metadata, retention, access restriction | Capture → classify → index → access/restrict → retain/transfer/dispose per schedule | All modules; archival law and retention schedule review |
| 17 | Public information and village portal | Public-information officer; tenant editor; public | Public content, announcements, datasets, publication approval | Draft → verify classification → approve → publish → review/update/withdraw | Modules 3, 10, 11, 16, 18; public-information vs privacy review |
| 18 | Reports and analytics | Leadership; authorized module users; public-information officer | Aggregates, operational metrics, report snapshots | Select authorized scope → aggregate → review → export/publish if approved | All modules; tenant filters, data minimization, no sensitive public leakage |
| 19 | AI assistant and knowledge center | Authorized staff; tenant knowledge manager | Approved knowledge sources, prompts, citations, generated drafts | Ask → retrieve authorized sources → answer with provenance → human review → save/use | Permission-aware retrieval, privacy gate, evaluation; AI cannot approve official decisions |
| 20 | Integration and data exchange | Tenant integration admin; platform operator | Connector, credential reference, mapping, transfer job, reconciliation | Configure → authorize → map → validate → transfer → reconcile → revoke | Modules 1–2 and relevant data domains; external authority/contract/security review |

## 3. Cross-module journeys and acceptance outcomes

### A. Resident asks for a village service
1. Applicant submits a service request.
2. System validates required fields and attachments.
3. Staff sees only assigned/authorized requests.
4. Authorized verifier records checks and requests corrections if needed.
5. Authorized decision-maker approves or rejects with a reason.
6. Applicant receives status notification.
7. Resulting document and evidence are retained under the records policy.

**Acceptance:** applicant cannot view another person's restricted request; staff cannot self-approve if separation of duties is required; every transition is audited.

### B. Resident data supports a permitted letter
1. Authorized staff searches the minimum required resident fields.
2. System checks access to each requested field.
3. Draft is populated from verified data and a versioned template.
4. Reviewer checks accuracy; authorized signatory makes the official decision.
5. Issued copy and template version are archived.

**Acceptance:** full NIK is masked by default; unauthorized users cannot enumerate residents; template changes are versioned; generated drafts are not treated as signed official acts.

### C. Deliberation produces a planning record
1. Aspirations/proposals are registered.
2. Meeting agenda and participant records are linked.
3. Deliberation results and prioritization rationale are recorded.
4. Planning draft is reviewed against the applicable cycle and local rules.
5. Approved version and supporting evidence are archived.
6. Progress indicators can be reported without creating a village financial ledger.

**Acceptance:** traceable link from proposal to minutes to approved planning record; cycle dates are configurable only after legal validation.

### D. Village asset lifecycle
1. Asset is registered with provenance and evidence.
2. Custodian/location and condition are recorded.
3. Inspection or transfer is approved by authorized roles.
4. History remains traceable.
5. Asset reports are produced within the inventory boundary.

**Acceptance:** no APBDes accounting, depreciation ledger or Siskeudes replacement is silently introduced.

### E. Public information publication
1. Editor prepares content.
2. System classifies public, internal and restricted information.
3. Reviewer checks personal-data and confidentiality risks.
4. Authorized publisher approves release.
5. Publication, revision and withdrawal are logged.

**Acceptance:** restricted resident, social-assistance, personnel and BPD information is never exposed by default.

## 4. Shared non-functional requirements

- Tenant isolation applies to every table, API, file, queue, cache, search index, report and integration.
- Every sensitive operation is permission-checked server-side and audited.
- Every workflow has explicit statuses, allowed transitions, responsible roles, timestamps and reason fields.
- Records support provenance, versioning and correction history where appropriate.
- Data fields have classification, purpose, source, retention and export rules.
- Imports are staged, validated, previewed and reconciled; never silently overwrite authoritative records.
- Exports are permission-gated, minimized, time-limited and audited.
- Interfaces use Bahasa Indonesia, plain language, responsive layouts and low-bandwidth-conscious patterns.
- Forms should prevent common errors and explain required evidence; avoid forcing users to understand database terminology.
- Accessibility, keyboard navigation, readable contrast and printable output are tested.
- Operational telemetry must not leak resident data or identifiers.
- AI output is advisory/draft only, grounded in sources accessible to the requesting user and clearly marked for human review.

## 5. Delivery grouping (sequence, not feature exclusion)

| Group | Modules and capabilities | Exit criteria |
|---|---|---|
| Foundation | 1–4 plus authentication, tenant boundary, audit, permission catalogue, reference-data foundation | Tenant security tests pass; village workspace and roles are usable |
| Pilot operations | 5–9, 16 (core archive), selected service/document workflows | End-to-end resident/service/letter/meeting journeys accepted by pilot users |
| Governance | 10–15, full records lifecycle and publication approvals | Planning, legal, asset, social, personnel and institutional workflows validated |
| Intelligence | 17–20 and advanced reporting/AI/integrations | Public disclosure controls, permission-aware analytics and connector gates pass |

Modules may be delivered in thin vertical slices where dependencies permit. A module is not considered complete merely because a menu or CRUD screen exists.

## 6. Per-module definition of ready

Before coding a module, attach:
1. Problem statement and measurable user outcome.
2. Named user groups and approved authority/role matrix.
3. Current-state and target-state workflow with exception paths.
4. Legal evidence with exact article, current status and effective date; mark unresolved points.
5. Data dictionary: field meaning, source, sensitivity, purpose, retention and correction authority.
6. Permission matrix and tenant-isolation tests.
7. Status model, transition rules, notifications and audit events.
8. UX wireflow and acceptance criteria, including low-bandwidth and accessibility.
9. Import/export and integration boundaries.
10. Migration, backup, recovery and operational support plan.

## 7. Pilot validation backlog — Hendrosari

Validate with actual role holders and current documents before freezing implementation:
- Official organizational structure, delegated authorities and approval/signature paths.
- Village service catalogue, required documents, processing times and complaint route.
- Current letter types, numbering conventions, templates and legal basis.
- Resident data source, update authority, permitted extracts and reconciliation with Dukcapil processes.
- RT/RW/dusun structure and official reference data.
- Meeting invitation, attendance, minutes and follow-up practice involving village government and BPD.
- Planning calendar and documents under current national and Gresik rules.
- Asset inventory registers and custodians.
- Social-assistance verification and confidentiality procedures.
- Personnel records and access restrictions.
- Archive classification, retention and access rules.
- Public-information approval and redaction process.

Do not populate production with copied resident data from the legacy SISDADUK package until access authority, data mapping, minimization, migration validation and security controls are approved.

## 8. Out of scope / explicit boundaries

- Village financial accounting, APBDes ledger, payment execution or replacement of Siskeudes.
- Direct mutation of authoritative Dukcapil/SIAK records without an approved legal and technical integration.
- AI approval, signature, eligibility decision or autonomous issuance of official acts.
- Public access to restricted personal, family, social-assistance, personnel or deliberation records.
- Unverified legal deadlines, templates, eligibility rules or approval powers hardcoded into workflows.

## 9. Definition of product-level success

DESAKU OS succeeds when village staff can complete validated administrative and governance journeys with fewer duplicate entries, clearer responsibility, traceable decisions, reliable records and protected personal data — while the public receives appropriate, accessible information and services. Feature count alone is not a success measure.
