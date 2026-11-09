# Elovira Database Backup, Disaster Recovery & Integrity Verification

**Document ID:** DOC-DB-003  
**Category:** Persistence & Operations  
**Status:** Approved & Implemented  
**Date:** 2026-11-09

---

## 1. Disaster Recovery Philosophy

In healthcare management systems handling patient records, unverified backups are useless. A disaster recovery plan is only valid if periodic restoration rehearsals have been executed and verified.

---

## 2. Automated Physical Backup (`db-backup.ps1`)

Automated via PowerShell and runnable directly via npm scripts:

```bash
pnpm run db:backup
```

### Script Execution Sequence:

1. Connects to PostgreSQL using configured environment variables (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_NAME`).
2. Invokes native `pg_dump` with plain-text format (`-F p`) preserving DDL, RLS policies, indexes, and constraints.
3. Automatically creates timestamped archives in `./storage/backups/elovira_backup_YYYYMMDD_HHMMSS.sql`.
4. Computes and logs a cryptographic **SHA-256 integrity hash** of the dump file.

---

## 3. Verified Database Restoration (`db-restore.ps1`)

To rehearse disaster recovery or restore data into a staging/development environment:

```powershell
powershell -ExecutionPolicy Bypass -File infrastructure/scripts/db-restore.ps1 -BackupFile ./storage/backups/elovira_backup_20261109_120000.sql
```

### Restoration Validation Checklist:

1. Integrity hash verified before execution.
2. Restores into target database via `psql`.
3. Verifies that RLS policies remain enabled (`pg_tables.rowsecurity = true`).
4. Traverses `audit_logs` forward hash chain to verify that cryptographic tamper detection validates with zero breaks.
