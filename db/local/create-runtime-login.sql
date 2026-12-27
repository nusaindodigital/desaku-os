-- Local development only. Run with a privileged migration connection:
-- psql "$MIGRATION_DATABASE_URL" -v ON_ERROR_STOP=1 -v runtime_password="$DESAKU_LOCAL_RUNTIME_PASSWORD" -f db/local/create-runtime-login.sql
-- Supply a unique local-only password; do not commit it or reuse it elsewhere.

SELECT format('CREATE ROLE desaku_runtime LOGIN PASSWORD %L', :'runtime_password')
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'desaku_runtime')
\gexec

GRANT desaku_app TO desaku_runtime;
