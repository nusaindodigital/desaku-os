-- Village legal product register and controlled lifecycle foundation.
-- This is a workflow/records foundation, not a legal validity engine.
BEGIN;

CREATE TABLE village_legal_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE RESTRICT,
  product_type text NOT NULL CHECK (product_type IN (
    'perdes','perkades','sk_kepala_desa','sk_bpd','other'
  )),
  title text NOT NULL,
  subject text,
  legal_basis_summary text,
  draft_number text,
  official_number text,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN (
    'draft','under_review','harmonization','ready_for_approval',
    'approved','promulgated','published','archived','rejected'
  )),
  classification text NOT NULL DEFAULT 'internal'
    CHECK (classification IN ('public','internal','confidential','restricted')),
  initiated_on date,
  approved_on date,
  promulgated_on date,
  published_on date,
  effective_on date,
  source_meeting_decision_id uuid,
  final_document_id uuid,
  created_by_user_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  FOREIGN KEY (tenant_id,source_meeting_decision_id)
    REFERENCES meeting_decisions(tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,final_document_id)
    REFERENCES documents(tenant_id,id) ON DELETE RESTRICT,
  CHECK (length(trim(title)) BETWEEN 3 AND 240),
  CHECK (subject IS NULL OR length(subject) <= 4000),
  CHECK (legal_basis_summary IS NULL OR length(legal_basis_summary) <= 6000),
  CHECK (draft_number IS NULL OR length(draft_number) <= 100),
  CHECK (official_number IS NULL OR length(official_number) <= 120),
  CHECK (approved_on IS NULL OR status IN ('approved','promulgated','published','archived')),
  CHECK (promulgated_on IS NULL OR approved_on IS NOT NULL),
  CHECK (published_on IS NULL OR promulgated_on IS NOT NULL),
  CHECK (effective_on IS NULL OR promulgated_on IS NOT NULL)
);

CREATE TABLE village_legal_product_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  legal_product_id uuid NOT NULL,
  review_stage text NOT NULL CHECK (review_stage IN (
    'administrative','substantive','harmonization','leadership','other'
  )),
  reviewer_display_name text NOT NULL,
  reviewer_role text,
  outcome text NOT NULL CHECK (outcome IN ('pending','accepted','revision_required','rejected')),
  notes text,
  reviewed_at timestamptz NOT NULL DEFAULT now(),
  created_by_user_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  FOREIGN KEY (tenant_id,legal_product_id)
    REFERENCES village_legal_products(tenant_id,id) ON DELETE RESTRICT,
  CHECK (length(trim(reviewer_display_name)) BETWEEN 2 AND 160),
  CHECK (reviewer_role IS NULL OR length(reviewer_role) <= 120),
  CHECK (notes IS NULL OR length(notes) <= 6000)
);

CREATE TABLE village_legal_product_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  legal_product_id uuid NOT NULL,
  version_number integer NOT NULL CHECK (version_number > 0),
  document_id uuid NOT NULL,
  change_summary text,
  created_by_user_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,legal_product_id,version_number),
  FOREIGN KEY (tenant_id,legal_product_id)
    REFERENCES village_legal_products(tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,document_id)
    REFERENCES documents(tenant_id,id) ON DELETE RESTRICT,
  CHECK (change_summary IS NULL OR length(change_summary) <= 3000)
);

CREATE INDEX village_legal_products_tenant_status_idx
  ON village_legal_products(tenant_id,status,updated_at DESC);
CREATE INDEX village_legal_reviews_product_idx
  ON village_legal_product_reviews(tenant_id,legal_product_id,reviewed_at DESC);
CREATE INDEX village_legal_versions_product_idx
  ON village_legal_product_versions(tenant_id,legal_product_id,version_number DESC);

DO $rls$
DECLARE tbl text;
BEGIN
 FOREACH tbl IN ARRAY ARRAY[
  'village_legal_products','village_legal_product_reviews','village_legal_product_versions'
 ] LOOP
  EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY',tbl);
  EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY',tbl);
  EXECUTE format(
   'CREATE POLICY %I ON %I USING (tenant_id = NULLIF(current_setting(''app.tenant_id'',true),'''')::uuid) WITH CHECK (tenant_id = NULLIF(current_setting(''app.tenant_id'',true),'''')::uuid)',
   tbl || '_tenant_isolation',tbl
  );
  EXECUTE format('GRANT SELECT,INSERT,UPDATE,DELETE ON %I TO desaku_app',tbl);
 END LOOP;
END
$rls$;

COMMIT;
