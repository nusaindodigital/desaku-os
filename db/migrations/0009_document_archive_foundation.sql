-- Minimal secure document metadata/version foundation for official evidence.
-- Binary storage and malware scanning adapters are intentionally separate integrations.
BEGIN;

CREATE TABLE documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE RESTRICT,
  document_type text NOT NULL,
  title text NOT NULL,
  document_number text,
  issued_on date,
  issuer_name text,
  classification text NOT NULL DEFAULT 'internal'
    CHECK (classification IN ('public','internal','confidential','restricted')),
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft','submitted','verified','rejected','archived')),
  verified_by_user_id text,
  verified_at timestamptz,
  created_by_user_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  CHECK (length(trim(document_type)) BETWEEN 2 AND 60),
  CHECK (length(trim(title)) BETWEEN 2 AND 240),
  CHECK (document_number IS NULL OR length(trim(document_number)) <= 100),
  CHECK ((status='verified' AND verified_by_user_id IS NOT NULL AND verified_at IS NOT NULL)
      OR status<>'verified')
);

CREATE TABLE document_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  document_id uuid NOT NULL,
  version_number integer NOT NULL CHECK (version_number > 0),
  storage_key text NOT NULL,
  original_filename text NOT NULL,
  mime_type text NOT NULL,
  byte_size bigint NOT NULL CHECK (byte_size > 0 AND byte_size <= 52428800),
  sha256_hex text NOT NULL CHECK (sha256_hex ~ '^[0-9a-f]{64}$'),
  scan_status text NOT NULL DEFAULT 'pending'
    CHECK (scan_status IN ('pending','clean','quarantined','rejected')),
  uploaded_by_user_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,document_id,version_number),
  UNIQUE (tenant_id,storage_key),
  FOREIGN KEY (tenant_id,document_id) REFERENCES documents(tenant_id,id) ON DELETE RESTRICT,
  CHECK (length(trim(storage_key)) BETWEEN 8 AND 500),
  CHECK (length(trim(original_filename)) BETWEEN 1 AND 255),
  CHECK (length(trim(mime_type)) BETWEEN 3 AND 120)
);

ALTER TABLE official_assignments
  ADD CONSTRAINT official_assignments_source_document_fk
  FOREIGN KEY (tenant_id,source_document_id)
  REFERENCES documents(tenant_id,id) ON DELETE RESTRICT;

CREATE INDEX documents_tenant_status_idx ON documents(tenant_id,status,created_at DESC);
CREATE INDEX document_versions_tenant_document_idx ON document_versions(tenant_id,document_id,version_number DESC);

ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents FORCE ROW LEVEL SECURITY;
CREATE POLICY documents_tenant_isolation ON documents
  USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
GRANT SELECT,INSERT,UPDATE,DELETE ON documents TO desaku_app;

ALTER TABLE document_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_versions FORCE ROW LEVEL SECURITY;
CREATE POLICY document_versions_tenant_isolation ON document_versions
  USING (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id',true),'')::uuid);
GRANT SELECT,INSERT,UPDATE,DELETE ON document_versions TO desaku_app;

COMMIT;
