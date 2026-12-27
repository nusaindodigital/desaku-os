-- Allow Better Auth runtime queries to resolve its isolated schema.
-- This does not grant access to tenant business tables beyond existing grants.
BEGIN;
ALTER ROLE desaku_runtime IN DATABASE desaku_os SET search_path TO auth, public;
COMMIT;
