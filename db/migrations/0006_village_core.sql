-- Village core: verified village profile, territory hierarchy and government structure.
-- Apply after migrations 0001, 0002, 0003 and 0005.
BEGIN;

CREATE TABLE village_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL UNIQUE REFERENCES tenants(id) ON DELETE RESTRICT,
  official_code text,
  official_name text NOT NULL,
  display_name text NOT NULL,
  province_name text NOT NULL,
  regency_name text NOT NULL,
  district_name text NOT NULL,
  postal_code text,
  office_address text,
  office_phone text,
  office_email text,
  website_url text,
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'submitted', 'verified', 'active', 'rejected')),
  verified_at timestamptz,
  verified_by_user_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, id),
  CHECK (official_code IS NULL OR length(trim(official_code)) BETWEEN 1 AND 32),
  CHECK (length(trim(official_name)) BETWEEN 3 AND 160),
  CHECK (length(trim(display_name)) BETWEEN 3 AND 160),
  CHECK (length(trim(province_name)) BETWEEN 2 AND 100),
  CHECK (length(trim(regency_name)) BETWEEN 2 AND 100),
  CHECK (length(trim(district_name)) BETWEEN 2 AND 100)
);

CREATE TABLE territories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE RESTRICT,
  parent_id uuid,
  code text,
  name text NOT NULL,
  territory_type text NOT NULL
    CHECK (territory_type IN ('village', 'dusun', 'rw', 'rt')),
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, id),
  FOREIGN KEY (tenant_id, parent_id) REFERENCES territories(tenant_id, id) ON DELETE RESTRICT,
  CHECK ((territory_type = 'village' AND parent_id IS NULL) OR
         (territory_type <> 'village' AND parent_id IS NOT NULL)),
  CHECK (length(trim(name)) BETWEEN 1 AND 120),
  CHECK (code IS NULL OR length(trim(code)) BETWEEN 1 AND 32)
);

CREATE UNIQUE INDEX territories_tenant_parent_type_code_idx
  ON territories(tenant_id, parent_id, territory_type, code)
  WHERE code IS NOT NULL;
CREATE INDEX territories_tenant_parent_idx ON territories(tenant_id, parent_id);

CREATE TABLE government_units (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE RESTRICT,
  parent_unit_id uuid,
  code text NOT NULL,
  name text NOT NULL,
  unit_type text NOT NULL
    CHECK (unit_type IN ('village_government', 'secretariat', 'section', 'affair', 'institution', 'other')),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, id),
  UNIQUE (tenant_id, code),
  FOREIGN KEY (tenant_id, parent_unit_id) REFERENCES government_units(tenant_id, id) ON DELETE RESTRICT,
  CHECK (length(trim(code)) BETWEEN 1 AND 40),
  CHECK (length(trim(name)) BETWEEN 2 AND 160)
);

CREATE TABLE official_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE RESTRICT,
  government_unit_id uuid NOT NULL,
  office_code text NOT NULL,
  office_name text NOT NULL,
  holder_user_id text,
  holder_display_name text,
  valid_from date NOT NULL,
  valid_to date,
  status text NOT NULL DEFAULT 'planned'
    CHECK (status IN ('planned', 'active', 'ended', 'revoked')),
  source_document_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, id),
  FOREIGN KEY (tenant_id, government_unit_id) REFERENCES government_units(tenant_id, id) ON DELETE RESTRICT,
  CHECK (valid_to IS NULL OR valid_to >= valid_from),
  CHECK (length(trim(office_code)) BETWEEN 1 AND 40),
  CHECK (length(trim(office_name)) BETWEEN 2 AND 160),
  CHECK (holder_user_id IS NULL OR holder_display_name IS NOT NULL)
);

CREATE INDEX official_assignments_tenant_unit_dates_idx
  ON official_assignments(tenant_id, government_unit_id, valid_from, valid_to);

ALTER TABLE village_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE village_profiles FORCE ROW LEVEL SECURITY;
CREATE POLICY village_profiles_tenant_isolation ON village_profiles
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
GRANT SELECT, INSERT, UPDATE, DELETE ON village_profiles TO desaku_app;

ALTER TABLE territories ENABLE ROW LEVEL SECURITY;
ALTER TABLE territories FORCE ROW LEVEL SECURITY;
CREATE POLICY territories_tenant_isolation ON territories
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
GRANT SELECT, INSERT, UPDATE, DELETE ON territories TO desaku_app;

ALTER TABLE government_units ENABLE ROW LEVEL SECURITY;
ALTER TABLE government_units FORCE ROW LEVEL SECURITY;
CREATE POLICY government_units_tenant_isolation ON government_units
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
GRANT SELECT, INSERT, UPDATE, DELETE ON government_units TO desaku_app;

ALTER TABLE official_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE official_assignments FORCE ROW LEVEL SECURITY;
CREATE POLICY official_assignments_tenant_isolation ON official_assignments
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
GRANT SELECT, INSERT, UPDATE, DELETE ON official_assignments TO desaku_app;


COMMIT;
