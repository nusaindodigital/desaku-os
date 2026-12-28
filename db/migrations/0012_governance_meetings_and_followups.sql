-- Meetings, deliberations, decisions and follow-up register.
-- Operational record foundation; not a substitute for statutory minutes or signatures.
BEGIN;

CREATE TABLE governance_meetings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE RESTRICT,
  institution_id uuid,
  meeting_type text NOT NULL CHECK (meeting_type IN
    ('bpd_internal','bpd_with_village','musyawarah_desa','musyawarah_perencanaan','coordination','public_consultation','other')),
  title text NOT NULL,
  purpose text,
  scheduled_at timestamptz NOT NULL,
  location text,
  confidentiality text NOT NULL DEFAULT 'internal'
    CHECK (confidentiality IN ('public','internal','confidential','restricted')),
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft','scheduled','ongoing','completed','cancelled')),
  minutes_document_id uuid,
  created_by_user_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  FOREIGN KEY (tenant_id,institution_id)
    REFERENCES village_institutions(tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,minutes_document_id)
    REFERENCES documents(tenant_id,id) ON DELETE RESTRICT,
  CHECK (length(trim(title)) BETWEEN 3 AND 200),
  CHECK (purpose IS NULL OR length(purpose) <= 3000),
  CHECK (location IS NULL OR length(location) <= 240)
);

CREATE TABLE meeting_agenda_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  meeting_id uuid NOT NULL,
  sequence_no integer NOT NULL CHECK (sequence_no > 0),
  title text NOT NULL,
  discussion_notes text,
  outcome_summary text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  UNIQUE (tenant_id,meeting_id,sequence_no),
  UNIQUE (tenant_id,id,meeting_id),
  FOREIGN KEY (tenant_id,meeting_id)
    REFERENCES governance_meetings(tenant_id,id) ON DELETE RESTRICT,
  CHECK (length(trim(title)) BETWEEN 2 AND 240),
  CHECK (discussion_notes IS NULL OR length(discussion_notes) <= 8000),
  CHECK (outcome_summary IS NULL OR length(outcome_summary) <= 4000)
);

CREATE TABLE meeting_attendance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  meeting_id uuid NOT NULL,
  institution_member_id uuid,
  attendee_name text NOT NULL,
  attendee_role text,
  attendance_status text NOT NULL DEFAULT 'invited'
    CHECK (attendance_status IN ('invited','present','absent','excused','remote')),
  recorded_at timestamptz NOT NULL DEFAULT now(),
  recorded_by_user_id text NOT NULL,
  UNIQUE (tenant_id,id),
  FOREIGN KEY (tenant_id,meeting_id)
    REFERENCES governance_meetings(tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,institution_member_id)
    REFERENCES institution_members(tenant_id,id) ON DELETE RESTRICT,
  CHECK (length(trim(attendee_name)) BETWEEN 2 AND 160),
  CHECK (attendee_role IS NULL OR length(attendee_role) <= 120)
);

CREATE TABLE meeting_decisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  meeting_id uuid NOT NULL,
  agenda_item_id uuid,
  decision_text text NOT NULL,
  decision_status text NOT NULL DEFAULT 'recorded'
    CHECK (decision_status IN ('draft','recorded','approved','superseded')),
  source_document_id uuid,
  created_by_user_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  FOREIGN KEY (tenant_id,meeting_id)
    REFERENCES governance_meetings(tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,agenda_item_id,meeting_id)
    REFERENCES meeting_agenda_items(tenant_id,id,meeting_id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,source_document_id)
    REFERENCES documents(tenant_id,id) ON DELETE RESTRICT,
  CHECK (length(trim(decision_text)) BETWEEN 3 AND 6000)
);

CREATE TABLE meeting_followups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  decision_id uuid NOT NULL,
  action_title text NOT NULL,
  action_detail text,
  responsible_user_id text,
  responsible_display_name text,
  due_on date,
  status text NOT NULL DEFAULT 'open'
    CHECK (status IN ('open','in_progress','blocked','completed','cancelled')),
  completion_note text,
  evidence_document_id uuid,
  created_by_user_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id),
  FOREIGN KEY (tenant_id,decision_id)
    REFERENCES meeting_decisions(tenant_id,id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id,evidence_document_id)
    REFERENCES documents(tenant_id,id) ON DELETE RESTRICT,
  CHECK (length(trim(action_title)) BETWEEN 3 AND 200),
  CHECK (action_detail IS NULL OR length(action_detail) <= 4000),
  CHECK (responsible_display_name IS NULL OR length(responsible_display_name) <= 160),
  CHECK (completion_note IS NULL OR length(completion_note) <= 2000),
  CHECK (status <> 'completed' OR completion_note IS NOT NULL)
);

CREATE INDEX governance_meetings_tenant_schedule_idx
  ON governance_meetings(tenant_id,scheduled_at DESC,status);
CREATE INDEX meeting_agenda_tenant_meeting_idx
  ON meeting_agenda_items(tenant_id,meeting_id,sequence_no);
CREATE INDEX meeting_attendance_tenant_meeting_idx
  ON meeting_attendance(tenant_id,meeting_id,attendance_status);
CREATE INDEX meeting_decisions_tenant_meeting_idx
  ON meeting_decisions(tenant_id,meeting_id,created_at);
CREATE INDEX meeting_followups_tenant_status_due_idx
  ON meeting_followups(tenant_id,status,due_on);

DO $rls$
DECLARE tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'governance_meetings','meeting_agenda_items','meeting_attendance',
    'meeting_decisions','meeting_followups'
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
