-- =============================================================================
-- Elovira — PostgreSQL Initialization Script
-- =============================================================================
-- Executed once by the postgres container on first startup via
-- docker-entrypoint-initdb.d. The POSTGRES_DB env var already creates the
-- default database, so this script exists for any additional bootstrap work
-- (extensions, roles, extra databases for testing, etc.).
-- =============================================================================

-- The primary development database (elovira_dev) is auto-created by the
-- POSTGRES_DB environment variable in docker-compose.yml. The statement below
-- is a safety net for manual setups where the container env is not used.
-- Note: CREATE DATABASE IF NOT EXISTS is not standard SQL in PostgreSQL.
-- We use a DO block with PL/pgSQL to achieve the same effect.

DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_database WHERE datname = 'elovira_dev') THEN
    CREATE DATABASE elovira_dev;
  END IF;
END
$$;
