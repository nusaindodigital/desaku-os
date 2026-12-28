-- Planning documentation foundation: RPJMDes/RKPDes cycles, proposals and priorities.
-- This stores planning records only; it is not an APBDes ledger or Siskeudes replacement.
BEGIN;
CREATE TABLE planning_cycles (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE RESTRICT,
 cycle_type text NOT NULL CHECK (cycle_type IN ('rpjmdes','rkpdes','other')),
 title text NOT NULL, period_start date, period_end date,
 status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','collecting','deliberation','compiled','adopted','archived')),
 planning_document_id uuid, adopted_on date, created_by_user_id text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE (tenant_id,id),
 FOREIGN KEY (tenant_id,planning_document_id) REFERENCES documents(tenant_id,id) ON DELETE RESTRICT,
 CHECK (length(trim(title)) BETWEEN 3 AND 200),
 CHECK (period_end IS NULL OR period_start IS NULL OR period_end >= period_start),
 CHECK (status <> 'adopted' OR (planning_document_id IS NOT NULL AND adopted_on IS NOT NULL))
);
CREATE TABLE planning_proposals (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL, cycle_id uuid NOT NULL,
 source_decision_id uuid, proposal_code text, title text NOT NULL, description text, proposer_name text,
 proposer_type text NOT NULL DEFAULT 'community' CHECK (proposer_type IN ('community','village_government','bpd','institution','other')),
 territory_id uuid, proposed_sector text, estimated_beneficiaries integer CHECK (estimated_beneficiaries IS NULL OR estimated_beneficiaries >= 0),
 urgency text NOT NULL DEFAULT 'normal' CHECK (urgency IN ('low','normal','high','urgent')),
 status text NOT NULL DEFAULT 'received' CHECK (status IN ('received','under_review','eligible','deferred','rejected','prioritized','included','completed')),
 review_note text, created_by_user_id text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE (tenant_id,id), UNIQUE (tenant_id,id,cycle_id),
 FOREIGN KEY (tenant_id,cycle_id) REFERENCES planning_cycles(tenant_id,id) ON DELETE RESTRICT,
 FOREIGN KEY (tenant_id,source_decision_id) REFERENCES meeting_decisions(tenant_id,id) ON DELETE RESTRICT,
 FOREIGN KEY (tenant_id,territory_id) REFERENCES territories(tenant_id,id) ON DELETE RESTRICT,
 CHECK (length(trim(title)) BETWEEN 3 AND 240),
 CHECK (description IS NULL OR length(description) <= 8000),
 CHECK (proposer_name IS NULL OR length(proposer_name) <= 160),
 CHECK (proposed_sector IS NULL OR length(proposed_sector) <= 120),
 CHECK (review_note IS NULL OR length(review_note) <= 4000)
);
CREATE TABLE planning_priorities (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL, cycle_id uuid NOT NULL, proposal_id uuid NOT NULL,
 priority_rank integer NOT NULL CHECK (priority_rank > 0), priority_score numeric(8,2), rationale text NOT NULL,
 deliberated_at timestamptz, source_decision_id uuid, created_by_user_id text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE (tenant_id,id), UNIQUE (tenant_id,cycle_id,priority_rank), UNIQUE (tenant_id,cycle_id,proposal_id),
 FOREIGN KEY (tenant_id,cycle_id) REFERENCES planning_cycles(tenant_id,id) ON DELETE RESTRICT,
 FOREIGN KEY (tenant_id,proposal_id,cycle_id) REFERENCES planning_proposals(tenant_id,id,cycle_id) ON DELETE RESTRICT,
 FOREIGN KEY (tenant_id,source_decision_id) REFERENCES meeting_decisions(tenant_id,id) ON DELETE RESTRICT,
 CHECK (priority_score IS NULL OR priority_score >= 0),
 CHECK (length(trim(rationale)) BETWEEN 3 AND 4000)
);
CREATE INDEX planning_cycles_tenant_status_idx ON planning_cycles(tenant_id,cycle_type,status);
CREATE INDEX planning_proposals_tenant_cycle_status_idx ON planning_proposals(tenant_id,cycle_id,status,created_at);
CREATE INDEX planning_priorities_tenant_cycle_rank_idx ON planning_priorities(tenant_id,cycle_id,priority_rank);
DO $rls$
DECLARE tbl text;
BEGIN
 FOREACH tbl IN ARRAY ARRAY['planning_cycles','planning_proposals','planning_priorities'] LOOP
  EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY',tbl);
  EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY',tbl);
  EXECUTE format('CREATE POLICY %I ON %I USING (tenant_id = NULLIF(current_setting(''app.tenant_id'',true),'''')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting(''app.tenant_id'',true),'''')::uuid)',tbl || '_tenant_isolation',tbl);
  EXECUTE format('GRANT SELECT,INSERT,UPDATE,DELETE ON %I TO desaku_app',tbl);
 END LOOP;
END
$rls$;
COMMIT;
