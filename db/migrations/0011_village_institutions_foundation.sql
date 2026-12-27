-- Tenant-isolated village institutions and membership-term foundation.
-- Names, authority and terms must be entered from verified official records.
BEGIN;

CREATE TABLE village_institutions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE RESTRICT,
  institution_type text NOT NULL CHECK (institution_type IN
    ('bpd','pkk','karang_taruna','rt_rw','linmas','posyandu','other')),
  name text NOT NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','active','inactive','archived')),
  authority_basis_document_id uuid,
  notes text,
  created_by_user_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  CHECK (length(trim(name)) BETWEEN 2 AND 160),
  CHECK (notes IS NULL OR length(notes) <= 2000),
  FOREIGN KEY (tenant_id,authority_basis_document_id)
    REFERENCES documents(tenant_id,id) ON DELETE RESTRICT
);

CREATE TABLE institution_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  institution_id uuid NOT NULL,
  full_name text NOT NULL,
  position_name text NOT NULL,
  term_start date NOT NULL,
  term_end date,
  status text NOT NULL DEFAULT 'planned' CHECK (status IN ('planned','active','ended','revoked')),
  appointment_document_id uuid,
  created_by_user_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  FOREIGN KEY (tenant_id,institution_id)
    REFERENCES village_institutions(tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,appointment_document_id)
    REFERENCES documents(tenant_id,id) ON DELETE RESTRICT,
  CHECK (length(trim(full_name)) BETWEEN 2 AND 160),
  CHECK (length(trim(position_name)) BETWEEN 2 AND 120),
  CHECK (term_end IS NULL OR term_end >= term_start),
  CHECK (status <> 'active' OR appointment_document_id IS NOT NULL)
);

CREATE INDEX village_institutions_tenant_type_idx
  ON village_institutions(tenant_id,institution_type,status);
CREATE INDEX institution_members_tenant_institution_idx
  ON institution_members(tenant_id,institution_id,status,term_start DESC);

ALTER TABLE village_institutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE village_institutions FORCE ROW LEVEL SECURITY;
CREATE POLICY village_institutions_tenant_isolation ON village_institutions
  USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
GRANT SELECT,INSERT,UPDATE,DELETE ON village_institutions TO desaku_app;

ALTER TABLE institution_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE institution_members FORCE ROW LEVEL SECURITY;
CREATE POLICY institution_members_tenant_isolation ON institution_members
  USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
GRANT SELECT,INSERT,UPDATE,DELETE ON institution_members TO desaku_app;

COMMIT;
