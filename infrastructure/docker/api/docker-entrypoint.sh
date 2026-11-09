#!/bin/sh
set -e

echo "[API ENTRYPOINT] Waiting for PostgreSQL database to be healthy..."
until pg_isready -h "${DB_HOST:-postgres}" -p "${DB_PORT:-5432}" -U "${DB_USER:-postgres}"; do
  echo "[API ENTRYPOINT] PostgreSQL is not ready yet - retrying in 2 seconds..."
  sleep 2
done

echo "[API ENTRYPOINT] PostgreSQL is ready."

echo "[API ENTRYPOINT] Applying database migrations..."
pnpm db:migrate

echo "[API ENTRYPOINT] Executing baseline system seeder..."
pnpm db:seed

echo "[API ENTRYPOINT] Database initialization complete. Starting Elovira CMS API..."
exec "$@"
