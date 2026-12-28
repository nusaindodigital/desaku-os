-- RLS integration test. Run as the migration owner after migrations 0001, 0002 and 0005.
-- Synthetic fixtures are rolled back at the end.
BEGIN;

INSERT INTO tenants (id, slug, name, status) VALUES
('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'rls-test-a', 'Synthetic Tenant A', 'active'),
('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'rls-test-b', 'Synthetic Tenant B', 'active');

INSERT INTO tenant_memberships (id, tenant_id, user_id, status) VALUES
('aaaaaaaa-0001-4aaa-8aaa-aaaaaaaaaaaa', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'synthetic-user-a', 'active'),
('bbbbbbbb-0001-4bbb-8bbb-bbbbbbbbbbbb', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'synthetic-user-b', 'active');

INSERT INTO roles (id, tenant_id, code, name) VALUES
('aaaaaaaa-0002-4aaa-8aaa-aaaaaaaaaaaa', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'operator', 'Synthetic Operator A'),
('bbbbbbbb-0002-4bbb-8bbb-bbbbbbbbbbbb', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'operator', 'Synthetic Operator B');

INSERT INTO audit_events (tenant_id, actor_user_id, action, object_type, outcome) VALUES
('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'synthetic-user-a', 'test.seed', 'test', 'success'),
('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'synthetic-user-b', 'test.seed', 'test', 'success');

INSERT INTO village_profiles
  (tenant_id, official_name, display_name, province_name, regency_name, district_name)
VALUES
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'Desa Uji A', 'Desa Uji A', 'Jawa Timur', 'Kabupaten Uji', 'Kecamatan Uji'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'Desa Uji B', 'Desa Uji B', 'Jawa Timur', 'Kabupaten Uji', 'Kecamatan Uji');

INSERT INTO territories (tenant_id, code, name, territory_type) VALUES
('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'A', 'Desa Uji A', 'village'),
('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'B', 'Desa Uji B', 'village');

INSERT INTO government_units (tenant_id, code, name, unit_type) VALUES
('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'PEMDES', 'Pemerintah Desa Uji A', 'village_government'),
('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'PEMDES', 'Pemerintah Desa Uji B', 'village_government');

-- Synthetic archive metadata proves tenant isolation without uploading real files.
INSERT INTO documents
  (id,tenant_id,document_type,title,classification,status,created_by_user_id)
VALUES
  ('aaaaaaaa-3001-4aaa-8aaa-aaaaaaaaaaaa','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
   'appointment_decree','Dokumen Pengangkatan Uji A','restricted','draft','synthetic-user-a'),
  ('bbbbbbbb-3001-4bbb-8bbb-bbbbbbbbbbbb','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
   'appointment_decree','Dokumen Pengangkatan Uji B','restricted','draft','synthetic-user-b');

INSERT INTO document_versions
  (tenant_id,document_id,version_number,storage_key,original_filename,mime_type,byte_size,sha256_hex,uploaded_by_user_id)
VALUES
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','aaaaaaaa-3001-4aaa-8aaa-aaaaaaaaaaaa',1,
   'synthetic/test-a/version-1','appointment-a.pdf','application/pdf',128,
   repeat('a',64),'synthetic-user-a'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','bbbbbbbb-3001-4bbb-8bbb-bbbbbbbbbbbb',1,
   'synthetic/test-b/version-1','appointment-b.pdf','application/pdf',128,
   repeat('b',64),'synthetic-user-b');

-- Synthetic meeting, deliberation and follow-up fixtures for both tenants.
INSERT INTO governance_meetings
  (id,tenant_id,meeting_type,title,scheduled_at,created_by_user_id)
VALUES
  ('aaaaaaaa-5001-4aaa-8aaa-aaaaaaaaaaaa','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','bpd_internal','Rapat BPD Uji A',TIMESTAMPTZ '2026-12-01 09:00:00+07','synthetic-user-a'),
  ('bbbbbbbb-5001-4bbb-8bbb-bbbbbbbbbbbb','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','bpd_internal','Rapat BPD Uji B',TIMESTAMPTZ '2026-12-01 09:00:00+07','synthetic-user-b');
INSERT INTO meeting_agenda_items
  (id,tenant_id,meeting_id,sequence_no,title)
VALUES
  ('aaaaaaaa-5002-4aaa-8aaa-aaaaaaaaaaaa','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','aaaaaaaa-5001-4aaa-8aaa-aaaaaaaaaaaa',1,'Agenda Uji A'),
  ('bbbbbbbb-5002-4bbb-8bbb-bbbbbbbbbbbb','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','bbbbbbbb-5001-4bbb-8bbb-bbbbbbbbbbbb',1,'Agenda Uji B');
INSERT INTO meeting_decisions
  (id,tenant_id,meeting_id,agenda_item_id,decision_text,created_by_user_id)
VALUES
  ('aaaaaaaa-5003-4aaa-8aaa-aaaaaaaaaaaa','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','aaaaaaaa-5001-4aaa-8aaa-aaaaaaaaaaaa','aaaaaaaa-5002-4aaa-8aaa-aaaaaaaaaaaa','Keputusan uji A','synthetic-user-a'),
  ('bbbbbbbb-5003-4bbb-8bbb-bbbbbbbbbbbb','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','bbbbbbbb-5001-4bbb-8bbb-bbbbbbbbbbbb','bbbbbbbb-5002-4bbb-8bbb-bbbbbbbbbbbb','Keputusan uji B','synthetic-user-b');
INSERT INTO meeting_followups
  (tenant_id,decision_id,action_title,created_by_user_id)
VALUES
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','aaaaaaaa-5003-4aaa-8aaa-aaaaaaaaaaaa','Tindak lanjut uji A','synthetic-user-a'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','bbbbbbbb-5003-4bbb-8bbb-bbbbbbbbbbbb','Tindak lanjut uji B','synthetic-user-b');

-- Planning fixtures link each proposal to a same-tenant deliberation decision.
INSERT INTO planning_cycles (id,tenant_id,cycle_type,title,created_by_user_id) VALUES
 ('aaaaaaaa-6001-4aaa-8aaa-aaaaaaaaaaaa','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','rkpdes','RKP Desa Uji A','synthetic-user-a'),
 ('bbbbbbbb-6001-4bbb-8bbb-bbbbbbbbbbbb','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','rkpdes','RKP Desa Uji B','synthetic-user-b');
INSERT INTO planning_proposals (id,tenant_id,cycle_id,source_decision_id,title,created_by_user_id) VALUES
 ('aaaaaaaa-6002-4aaa-8aaa-aaaaaaaaaaaa','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','aaaaaaaa-6001-4aaa-8aaa-aaaaaaaaaaaa','aaaaaaaa-5003-4aaa-8aaa-aaaaaaaaaaaa','Usulan jalan lingkungan A','synthetic-user-a'),
 ('bbbbbbbb-6002-4bbb-8bbb-bbbbbbbbbbbb','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','bbbbbbbb-6001-4bbb-8bbb-bbbbbbbbbbbb','bbbbbbbb-5003-4bbb-8bbb-bbbbbbbbbbbb','Usulan jalan lingkungan B','synthetic-user-b');
INSERT INTO planning_priorities (tenant_id,cycle_id,proposal_id,priority_rank,rationale,source_decision_id,created_by_user_id) VALUES
 ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','aaaaaaaa-6001-4aaa-8aaa-aaaaaaaaaaaa','aaaaaaaa-6002-4aaa-8aaa-aaaaaaaaaaaa',1,'Prioritas uji A','aaaaaaaa-5003-4aaa-8aaa-aaaaaaaaaaaa','synthetic-user-a'),
 ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','bbbbbbbb-6001-4bbb-8bbb-bbbbbbbbbbbb','bbbbbbbb-6002-4bbb-8bbb-bbbbbbbbbbbb',1,'Prioritas uji B','bbbbbbbb-5003-4bbb-8bbb-bbbbbbbbbbbb','synthetic-user-b');

-- Synthetic institutional records are fictitious and contain no resident identifiers.
INSERT INTO village_institutions (id,tenant_id,institution_type,name,status,created_by_user_id) VALUES
('aaaaaaaa-4001-4aaa-8aaa-aaaaaaaaaaaa','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','bpd','BPD Uji A','active','synthetic-user-a'),
('bbbbbbbb-4001-4bbb-8bbb-bbbbbbbbbbbb','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','bpd','BPD Uji B','active','synthetic-user-b');
INSERT INTO institution_members (id,tenant_id,institution_id,full_name,position_name,term_start,status,created_by_user_id) VALUES
('aaaaaaaa-4002-4aaa-8aaa-aaaaaaaaaaaa','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','aaaaaaaa-4001-4aaa-8aaa-aaaaaaaaaaaa','Anggota Uji A','Anggota',DATE '2026-01-01','planned','synthetic-user-a'),
('bbbbbbbb-4002-4bbb-8bbb-bbbbbbbbbbbb','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','bbbbbbbb-4001-4bbb-8bbb-bbbbbbbbbbbb','Anggota Uji B','Anggota',DATE '2026-01-01','planned','synthetic-user-b');

-- Synthetic legal product records use same-tenant decision and archive references.
INSERT INTO village_legal_products (id,tenant_id,product_type,title,classification,source_meeting_decision_id,created_by_user_id) VALUES
 ('aaaaaaaa-7001-4aaa-8aaa-aaaaaaaaaaaa','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','perdes','Rancangan Perdes Uji A','internal','aaaaaaaa-5003-4aaa-8aaa-aaaaaaaaaaaa','synthetic-user-a'),
 ('bbbbbbbb-7001-4bbb-8bbb-bbbbbbbbbbbb','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','perdes','Rancangan Perdes Uji B','internal','bbbbbbbb-5003-4bbb-8bbb-bbbbbbbbbbbb','synthetic-user-b');
INSERT INTO village_legal_product_reviews (tenant_id,legal_product_id,review_stage,reviewer_display_name,outcome,notes,created_by_user_id) VALUES
 ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','aaaaaaaa-7001-4aaa-8aaa-aaaaaaaaaaaa','administrative','Reviewer Uji A','pending','Pemeriksaan sintetis','synthetic-user-a'),
 ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','bbbbbbbb-7001-4bbb-8bbb-bbbbbbbbbbbb','administrative','Reviewer Uji B','pending','Pemeriksaan sintetis','synthetic-user-b');
INSERT INTO village_legal_product_versions (tenant_id,legal_product_id,version_number,document_id,change_summary,created_by_user_id) VALUES
 ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','aaaaaaaa-7001-4aaa-8aaa-aaaaaaaaaaaa',1,'aaaaaaaa-3001-4aaa-8aaa-aaaaaaaaaaaa','Versi awal sintetis','synthetic-user-a'),
 ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','bbbbbbbb-7001-4bbb-8bbb-bbbbbbbbbbbb',1,'bbbbbbbb-3001-4bbb-8bbb-bbbbbbbbbbbb','Versi awal sintetis','synthetic-user-b');

-- Verify the database-enforced territory chain with synthetic tenant A rows.
INSERT INTO territories (id, tenant_id, parent_id, code, name, territory_type) VALUES
('aaaaaaaa-1001-4aaa-8aaa-aaaaaaaaaaaa', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', (SELECT id FROM territories WHERE tenant_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa' AND territory_type = 'village'), 'D1', 'Dusun Uji', 'dusun'),
('aaaaaaaa-1002-4aaa-8aaa-aaaaaaaaaaaa', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'aaaaaaaa-1001-4aaa-8aaa-aaaaaaaaaaaa', 'RW1', 'RW 01', 'rw'),
('aaaaaaaa-1003-4aaa-8aaa-aaaaaaaaaaaa', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'aaaaaaaa-1002-4aaa-8aaa-aaaaaaaaaaaa', 'RT1', 'RT 01', 'rt');

DO $test$
BEGIN
  BEGIN
    INSERT INTO territories (tenant_id, parent_id, code, name, territory_type)
    VALUES ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      (SELECT id FROM territories WHERE tenant_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa' AND territory_type = 'village'),
      'BAD-RW', 'RW Salah Induk', 'rw');
    RAISE EXCEPTION 'FAIL: invalid territory parent type unexpectedly succeeded';
  EXCEPTION WHEN check_violation THEN
    NULL;
  END;

  BEGIN
    UPDATE territories SET parent_id = 'aaaaaaaa-1003-4aaa-8aaa-aaaaaaaaaaaa'
    WHERE id = 'aaaaaaaa-1001-4aaa-8aaa-aaaaaaaaaaaa';
    RAISE EXCEPTION 'FAIL: invalid hierarchy update unexpectedly succeeded';
  EXCEPTION WHEN check_violation THEN
    NULL;
  END;
END
$test$;

-- Government organization integrity: hierarchy and active appointment overlap.
INSERT INTO government_units (id, tenant_id, parent_unit_id, code, name, unit_type) VALUES
('aaaaaaaa-2001-4aaa-8aaa-aaaaaaaaaaaa', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
 (SELECT id FROM government_units WHERE tenant_id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa' AND unit_type='village_government'),
 'SEKRETARIAT', 'Sekretariat Uji', 'secretariat'),
('aaaaaaaa-2002-4aaa-8aaa-aaaaaaaaaaaa', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
 'aaaaaaaa-2001-4aaa-8aaa-aaaaaaaaaaaa', 'URUSAN-A', 'Urusan Uji', 'affair');

DO $test$
BEGIN
  BEGIN
    INSERT INTO government_units (tenant_id, parent_unit_id, code, name, unit_type)
    VALUES ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', NULL, 'BAD-ROOT', 'Unit tanpa induk', 'affair');
    RAISE EXCEPTION 'FAIL: non-root government unit without parent unexpectedly succeeded';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  BEGIN
    UPDATE government_units SET parent_unit_id='aaaaaaaa-2002-4aaa-8aaa-aaaaaaaaaaaa'
    WHERE id='aaaaaaaa-2001-4aaa-8aaa-aaaaaaaaaaaa';
    RAISE EXCEPTION 'FAIL: government unit cycle unexpectedly succeeded';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  BEGIN
    INSERT INTO official_assignments
      (tenant_id, government_unit_id, office_code, office_name, valid_from, status)
    VALUES
      ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'aaaaaaaa-2001-4aaa-8aaa-aaaaaaaaaaaa',
       'SEKDES-NAMELESS', 'Sekretaris Desa', CURRENT_DATE, 'active');
    RAISE EXCEPTION 'FAIL: active appointment without holder unexpectedly succeeded';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  BEGIN
    INSERT INTO official_assignments
      (tenant_id, government_unit_id, office_code, office_name, holder_display_name, valid_from, valid_to, status)
    VALUES
      ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'aaaaaaaa-2001-4aaa-8aaa-aaaaaaaaaaaa',
       'SEKDES', 'Sekretaris Desa', 'Pejabat Uji A', DATE '2026-01-01', DATE '2026-12-31', 'active');
    INSERT INTO official_assignments
      (tenant_id, government_unit_id, office_code, office_name, holder_display_name, valid_from, valid_to, status)
    VALUES
      ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'aaaaaaaa-2001-4aaa-8aaa-aaaaaaaaaaaa',
       'SEKDES', 'Sekretaris Desa', 'Pejabat Uji B', DATE '2026-06-01', NULL, 'active');
    RAISE EXCEPTION 'FAIL: overlapping active office assignments unexpectedly succeeded';
  EXCEPTION WHEN exclusion_violation THEN NULL;
  END;
END
$test$;

SET LOCAL ROLE desaku_app;

DO $test$
DECLARE
  is_super boolean;
  is_bypass boolean;
BEGIN
  SELECT rolsuper, rolbypassrls INTO is_super, is_bypass
  FROM pg_roles WHERE rolname = current_user;
  IF is_super OR is_bypass THEN
    RAISE EXCEPTION 'FAIL: runtime role is privileged';
  END IF;
END
$test$;

-- No identity or tenant context must expose no tenant rows.
DO $test$
DECLARE n integer;
BEGIN
  SELECT count(*) INTO n FROM tenant_memberships;
  IF n <> 0 THEN RAISE EXCEPTION 'FAIL: missing context exposed % memberships', n; END IF;
  SELECT count(*) INTO n FROM tenants;
  IF n <> 0 THEN RAISE EXCEPTION 'FAIL: missing context exposed % tenants', n; END IF;
  SELECT count(*) INTO n FROM village_profiles;
  IF n <> 0 THEN RAISE EXCEPTION 'FAIL: missing context exposed % village profiles', n; END IF;
  SELECT count(*) INTO n FROM territories;
  IF n <> 0 THEN RAISE EXCEPTION 'FAIL: missing context exposed % territories', n; END IF;
  SELECT count(*) INTO n FROM government_units;
  IF n <> 0 THEN RAISE EXCEPTION 'FAIL: missing context exposed % government units', n; END IF;
  SELECT count(*) INTO n FROM documents;
  IF n <> 0 THEN RAISE EXCEPTION 'FAIL: missing context exposed % documents', n; END IF;
  SELECT count(*) INTO n FROM document_versions;
  IF n <> 0 THEN RAISE EXCEPTION 'FAIL: missing context exposed % document versions', n; END IF;
  SELECT count(*) INTO n FROM village_institutions;
  IF n <> 0 THEN RAISE EXCEPTION 'FAIL: missing context exposed % institutions', n; END IF;
  SELECT count(*) INTO n FROM institution_members;
  IF n <> 0 THEN RAISE EXCEPTION 'FAIL: missing context exposed % institution members', n; END IF;
  SELECT count(*) INTO n FROM governance_meetings;
  IF n <> 0 THEN RAISE EXCEPTION 'FAIL: missing context exposed % meetings', n; END IF;
  SELECT count(*) INTO n FROM meeting_agenda_items;
  IF n <> 0 THEN RAISE EXCEPTION 'FAIL: missing context exposed % agenda items', n; END IF;
  SELECT count(*) INTO n FROM meeting_attendance;
  IF n <> 0 THEN RAISE EXCEPTION 'FAIL: missing context exposed % attendance', n; END IF;
  SELECT count(*) INTO n FROM meeting_decisions;
  IF n <> 0 THEN RAISE EXCEPTION 'FAIL: missing context exposed % decisions', n; END IF;
  SELECT count(*) INTO n FROM meeting_followups;
  IF n <> 0 THEN RAISE EXCEPTION 'FAIL: missing context exposed % follow-ups', n; END IF;
  SELECT count(*) INTO n FROM planning_cycles;
  IF n <> 0 THEN RAISE EXCEPTION 'FAIL: missing context exposed % planning cycles', n; END IF;
  SELECT count(*) INTO n FROM planning_proposals;
  IF n <> 0 THEN RAISE EXCEPTION 'FAIL: missing context exposed % planning proposals', n; END IF;
  SELECT count(*) INTO n FROM planning_priorities;
  IF n <> 0 THEN RAISE EXCEPTION 'FAIL: missing context exposed % planning priorities', n; END IF;
  SELECT count(*) INTO n FROM village_legal_products; IF n <> 0 THEN RAISE EXCEPTION 'FAIL: missing context exposed legal products'; END IF;
  SELECT count(*) INTO n FROM village_legal_product_reviews; IF n <> 0 THEN RAISE EXCEPTION 'FAIL: missing context exposed legal reviews'; END IF;
  SELECT count(*) INTO n FROM village_legal_product_versions; IF n <> 0 THEN RAISE EXCEPTION 'FAIL: missing context exposed legal versions'; END IF;
END
$test$;

-- Membership discovery is limited to the authenticated user's active memberships.
SELECT set_config('app.user_id', 'synthetic-user-a', true);
DO $test$
DECLARE n integer;
BEGIN
  SELECT count(*) INTO n FROM tenant_memberships;
  IF n <> 1 THEN RAISE EXCEPTION 'FAIL: user A expected 1 membership, got %', n; END IF;
  SELECT count(*) INTO n FROM tenants;
  IF n <> 1 THEN RAISE EXCEPTION 'FAIL: user A expected 1 visible tenant, got %', n; END IF;
  SELECT count(*) INTO n FROM tenants WHERE id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
  IF n <> 0 THEN RAISE EXCEPTION 'FAIL: user A can discover tenant B'; END IF;
END
$test$;

SELECT set_config('app.tenant_id', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', true);

DO $test$
DECLARE n integer;
BEGIN
  SELECT count(*) INTO n FROM tenant_memberships;
  IF n <> 1 THEN RAISE EXCEPTION 'FAIL: tenant A expected 1 membership, got %', n; END IF;
  SELECT count(*) INTO n FROM roles;
  IF n <> 1 THEN RAISE EXCEPTION 'FAIL: tenant A expected 1 role, got %', n; END IF;
  SELECT count(*) INTO n FROM audit_events;
  IF n <> 1 THEN RAISE EXCEPTION 'FAIL: tenant A expected 1 audit event, got %', n; END IF;
  SELECT count(*) INTO n FROM village_profiles;
  IF n <> 1 THEN RAISE EXCEPTION 'FAIL: tenant A expected 1 village profile, got %', n; END IF;
  SELECT count(*) INTO n FROM territories;
  IF n <> 4 THEN RAISE EXCEPTION 'FAIL: tenant A expected 4 valid territory levels, got %', n; END IF;
  SELECT count(*) INTO n FROM government_units;
  IF n <> 3 THEN RAISE EXCEPTION 'FAIL: tenant A expected 3 government units, got %', n; END IF;
  SELECT count(*) INTO n FROM documents;
  IF n <> 1 THEN RAISE EXCEPTION 'FAIL: tenant A expected 1 archive document, got %', n; END IF;
  SELECT count(*) INTO n FROM document_versions;
  IF n <> 1 THEN RAISE EXCEPTION 'FAIL: tenant A expected 1 archive version, got %', n; END IF;
  SELECT count(*) INTO n FROM village_institutions;
  IF n <> 1 THEN RAISE EXCEPTION 'FAIL: tenant A expected 1 institution, got %', n; END IF;
  SELECT count(*) INTO n FROM institution_members;
  IF n <> 1 THEN RAISE EXCEPTION 'FAIL: tenant A expected 1 institution member, got %', n; END IF;
  SELECT count(*) INTO n FROM governance_meetings;
  IF n <> 1 THEN RAISE EXCEPTION 'FAIL: tenant A expected 1 meeting, got %', n; END IF;
  SELECT count(*) INTO n FROM meeting_agenda_items;
  IF n <> 1 THEN RAISE EXCEPTION 'FAIL: tenant A expected 1 agenda item, got %', n; END IF;
  SELECT count(*) INTO n FROM meeting_decisions;
  IF n <> 1 THEN RAISE EXCEPTION 'FAIL: tenant A expected 1 decision, got %', n; END IF;
  SELECT count(*) INTO n FROM meeting_followups;
  IF n <> 1 THEN RAISE EXCEPTION 'FAIL: tenant A expected 1 follow-up, got %', n; END IF;
  SELECT count(*) INTO n FROM planning_cycles;
  IF n <> 1 THEN RAISE EXCEPTION 'FAIL: tenant A expected 1 planning cycle, got %', n; END IF;
  SELECT count(*) INTO n FROM planning_proposals;
  IF n <> 1 THEN RAISE EXCEPTION 'FAIL: tenant A expected 1 planning proposal, got %', n; END IF;
  SELECT count(*) INTO n FROM planning_priorities;
  IF n <> 1 THEN RAISE EXCEPTION 'FAIL: tenant A expected 1 planning priority, got %', n; END IF;
  SELECT count(*) INTO n FROM village_legal_products; IF n <> 1 THEN RAISE EXCEPTION 'FAIL: tenant A legal product isolation'; END IF;
  SELECT count(*) INTO n FROM village_legal_product_reviews; IF n <> 1 THEN RAISE EXCEPTION 'FAIL: tenant A legal review isolation'; END IF;
  SELECT count(*) INTO n FROM village_legal_product_versions; IF n <> 1 THEN RAISE EXCEPTION 'FAIL: tenant A legal version isolation'; END IF;
END
$test$;

-- A cross-tenant write must be rejected by the RLS WITH CHECK policy.
DO $test$
BEGIN
  BEGIN
    INSERT INTO audit_events (tenant_id, actor_user_id, action, object_type, outcome)
    VALUES ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'synthetic-user-a', 'test.cross_tenant', 'test', 'success');
    RAISE EXCEPTION 'FAIL: cross-tenant insert unexpectedly succeeded';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
  BEGIN
    INSERT INTO village_profiles
      (tenant_id, official_name, display_name, province_name, regency_name, district_name)
    VALUES ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'Unauthorized', 'Unauthorized', 'Jawa Timur', 'Kabupaten Uji', 'Kecamatan Uji');
    RAISE EXCEPTION 'FAIL: cross-tenant village profile insert unexpectedly succeeded';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
  BEGIN
    INSERT INTO planning_cycles (tenant_id,cycle_type,title,created_by_user_id)
    VALUES ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','rkpdes','Tidak boleh lintas tenant','synthetic-user-a');
    RAISE EXCEPTION 'FAIL: cross-tenant planning cycle insert unexpectedly succeeded';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
END
$test$;

-- Tenant A must not see Tenant B membership.
DO $test$
DECLARE n integer;
BEGIN
  SELECT count(*) INTO n FROM tenant_memberships
  WHERE tenant_id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
  IF n <> 0 THEN RAISE EXCEPTION 'FAIL: tenant A can see tenant B membership'; END IF;
END
$test$;

RESET ROLE;
ROLLBACK;

\echo 'PASS: tenant RLS isolation checks completed (synthetic data rolled back).'
