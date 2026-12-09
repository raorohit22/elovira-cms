#!/usr/bin/env bash
# Enterprise PostgreSQL Physical Backup Automation Script
set -euo pipefail

DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
DB_USER="${DB_USER:-postgres}"
DB_NAME="${DB_NAME:-enterprise_core}"
if [ -z "${PGPASSWORD:-}" ] && [ -n "${DB_PASSWORD:-}" ]; then
  export PGPASSWORD="$DB_PASSWORD"
fi

BACKUP_DIR="./storage/backups/system"
mkdir -p "$BACKUP_DIR"

TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
OUTPUT_FILE="$BACKUP_DIR/db_backup_$TIMESTAMP.sql.gz"

echo "==> Starting PostgreSQL backup of $DB_NAME..."
pg_dump -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" | gzip > "$OUTPUT_FILE"

FILE_SIZE=$(wc -c < "$OUTPUT_FILE")
CHECKSUM=$(sha256sum "$OUTPUT_FILE" | awk '{print $1}')

echo "==> Backup completed successfully!"
echo "    File: $OUTPUT_FILE"
echo "    Size: $FILE_SIZE bytes"
echo "    SHA-256: $CHECKSUM"
