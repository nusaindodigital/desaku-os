-- Synthetic, rollback-only RLS smoke test for Supabase Auth membership isolation.
-- Run as a migration/test operator on a disposable database.
BEGIN;
INSERT INTO public.tenants(id,slug,name,status) VALUES
 ('11111111-1111-4111-8111-111111111111','rls-test-a','RLS Test A','active'),
 ('22222222-2222-4222-8222-222222222222','rls-test-b','RLS Test B','active');
INSERT INTO public.tenant_memberships(tenant_id,user_id,status) VALUES
 ('11111111-1111-4111-8111-111111111111','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','active'),
 ('22222222-2222-4222-8222-222222222222','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','active');
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',true);
SELECT set_config('request.jwt.claims','{"sub":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa","role":"authenticated"}',true);
DO $$
BEGIN
  IF (SELECT count(*) FROM public.tenant_memberships) <> 1 THEN
    RAISE EXCEPTION 'RLS failed: user can see another tenant membership';
  END IF;
  IF (SELECT count(*) FROM public.tenants) <> 1 THEN
    RAISE EXCEPTION 'RLS failed: user can see another tenant';
  END IF;
END;
$$;
ROLLBACK;
