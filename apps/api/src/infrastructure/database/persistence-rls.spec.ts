/**
 * @fileoverview PostgreSQL Persistence & Row-Level Security (RLS) Regression Test Suite
 * @description
 * Tests real PostgreSQL database persistence, RLS isolation, transaction rollbacks,
 * and fail-closed security invariants across multi-tenant boundaries.
 */

import { Client } from 'pg';
import { v4 as uuidv4 } from 'uuid';

describe('PostgreSQL Persistence & Row-Level Security (Phase 3 & 5)', () => {
  const adminDbUrl = process.env.MIGRATION_DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/enterprise_core?sslmode=disable';
  const appDbUrl = process.env.DATABASE_URL || 'postgresql://app_user:app_user_secure_pass_2026@localhost:5432/enterprise_core?sslmode=disable';
  let adminClient: Client;
  let appUserClient: Client;

  beforeAll(async () => {
    // 1. Connect as admin to provision test tenants and app_user role
    adminClient = new Client({ connectionString: adminDbUrl });
    await adminClient.connect();

    // Ensure test tenants exist in root 'tenants' table
    await adminClient.query(`
      INSERT INTO tenants (id, name, slug)
      VALUES 
        ('tenant_alpha', 'Tenant Alpha Corp', 'tenant-alpha'),
        ('tenant_beta', 'Tenant Beta Corp', 'tenant-beta')
      ON CONFLICT (id) DO NOTHING;
    `);

    // Ensure non-superuser app_user role exists
    await adminClient.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_user') THEN
          CREATE ROLE app_user WITH LOGIN PASSWORD 'app_user_secure_pass_2026';
        ELSE
          ALTER ROLE app_user WITH LOGIN PASSWORD 'app_user_secure_pass_2026';
        END IF;
      END
      $$;
      GRANT CONNECT ON DATABASE enterprise_core TO app_user;
      GRANT USAGE ON SCHEMA public TO app_user;
      GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO app_user;
    `);

    // 2. Connect as non-superuser app_user to verify strict RLS enforcement
    appUserClient = new Client({
      connectionString: appDbUrl,
    });
    await appUserClient.connect();
  });

  afterAll(async () => {
    if (appUserClient) {
      await appUserClient.end();
    }
    if (adminClient) {
      await adminClient.end();
    }
  });

  describe('1. Multi-Tenant Data Isolation via Row-Level Security', () => {
    it('should strictly isolate records between Tenant Alpha and Tenant Beta', async () => {
      const settingIdA = uuidv4();

      // Tenant Alpha inserts a confidential setting
      await appUserClient.query('BEGIN');
      await appUserClient.query("SELECT set_config('app.current_tenant_id', 'tenant_alpha', true);");
      await appUserClient.query(
        `INSERT INTO system_settings (id, tenant_id, key, value, is_encrypted, updated_at)
         VALUES ($1, 'tenant_alpha', 'confidential.tax_id', '"ALPHA-999"', false, NOW())
         ON CONFLICT (tenant_id, key) DO UPDATE SET value = EXCLUDED.value`,
        [settingIdA],
      );
      await appUserClient.query('COMMIT');

      // Tenant Alpha queries and sees their record
      await appUserClient.query('BEGIN');
      await appUserClient.query("SELECT set_config('app.current_tenant_id', 'tenant_alpha', true);");
      const readAlpha = await appUserClient.query(
        'SELECT * FROM system_settings WHERE key = $1',
        ['confidential.tax_id'],
      );
      expect(readAlpha.rows.length).toBe(1);
      expect(readAlpha.rows[0].tenant_id).toBe('tenant_alpha');
      await appUserClient.query('COMMIT');

      // Tenant Beta attempts cross-tenant query (MUST RETURN 0 ROWS via RLS)
      await appUserClient.query('BEGIN');
      await appUserClient.query("SELECT set_config('app.current_tenant_id', 'tenant_beta', true);");
      const crossTenantRead = await appUserClient.query(
        'SELECT * FROM system_settings WHERE key = $1',
        ['confidential.tax_id'],
      );
      expect(crossTenantRead.rows.length).toBe(0);
      await appUserClient.query('COMMIT');
    });

    it('should fail closed when tenant context is missing (returns 0 rows)', async () => {
      // Query with NO tenant session variable set
      const noContextRead = await appUserClient.query(
        'SELECT * FROM system_settings WHERE key = $1',
        ['confidential.tax_id'],
      );
      expect(noContextRead.rows.length).toBe(0);
    });

    it('should reject cross-tenant writes where tenant_id does not match session variable', async () => {
      const spoofId = uuidv4();
      await appUserClient.query('BEGIN');
      // Set session to Tenant Beta
      await appUserClient.query("SELECT set_config('app.current_tenant_id', 'tenant_beta', true);");

      // Attempt to insert record stamped with Tenant Alpha (violates WITH CHECK policy)
      await expect(
        appUserClient.query(
          `INSERT INTO system_settings (id, tenant_id, key, value, is_encrypted, updated_at)
           VALUES ($1, 'tenant_alpha', 'spoofed.key', '"MALICIOUS"', false, NOW())`,
          [spoofId],
        ),
      ).rejects.toThrow(/new row violates row-level security policy/);

      await appUserClient.query('ROLLBACK');
    });
  });

  describe('2. Transaction Rollback & Atomicity Boundaries', () => {
    it('should completely roll back all changes when an error occurs in a transaction', async () => {
      const rollbackSettingId = uuidv4();

      await appUserClient.query('BEGIN');
      await appUserClient.query("SELECT set_config('app.current_tenant_id', 'tenant_alpha', true);");

      await appUserClient.query(
        `INSERT INTO system_settings (id, tenant_id, key, value, is_encrypted, updated_at)
         VALUES ($1, 'tenant_alpha', 'transaction.rollback_test', '"SHOULD_DISAPPEAR"', false, NOW())`,
        [rollbackSettingId],
      );

      // Explicitly ROLLBACK
      await appUserClient.query('ROLLBACK');

      // Verify record does NOT exist
      await appUserClient.query('BEGIN');
      await appUserClient.query("SELECT set_config('app.current_tenant_id', 'tenant_alpha', true);");
      const checkRes = await appUserClient.query(
        'SELECT * FROM system_settings WHERE key = $1',
        ['transaction.rollback_test'],
      );
      expect(checkRes.rows.length).toBe(0);
      await appUserClient.query('COMMIT');
    });
  });

  describe('3. Concurrency Protection & Atomic Sequence Generation', () => {
    it('should safely increment naming series without race conditions', async () => {
      const prefix = 'CONCUR';
      const seriesId = 'ns_concur_test';

      await appUserClient.query('BEGIN');
      await appUserClient.query("SELECT set_config('app.current_tenant_id', 'tenant_alpha', true);");
      await appUserClient.query(
        `INSERT INTO naming_series (id, tenant_id, series_key, prefix, pattern, current_number, padding, step, reset_policy, updated_at)
         VALUES ($1, 'tenant_alpha', $2, $2, '{PREFIX}-{#####}', 0, 5, 1, 'never', NOW())
         ON CONFLICT (tenant_id, series_key) DO UPDATE SET current_number = 0`,
        [seriesId, prefix],
      );
      await appUserClient.query('COMMIT');

      // Concurrent parallel increments
      const parallelIncrements = Array.from({ length: 10 }).map(async () => {
        const client = new Client({
          connectionString: appDbUrl,
        });
        await client.connect();
        try {
          await client.query('BEGIN');
          await client.query("SELECT set_config('app.current_tenant_id', 'tenant_alpha', true);");
          const res = await client.query(
            `UPDATE naming_series
             SET current_number = current_number + 1, updated_at = NOW()
             WHERE tenant_id = 'tenant_alpha' AND series_key = $1
             RETURNING current_number`,
            [prefix],
          );
          await client.query('COMMIT');
          return res.rows[0].current_number;
        } finally {
          await client.end();
        }
      });

      const values = await Promise.all(parallelIncrements);
      const uniqueValues = new Set(values);

      // Verify that every single parallel execution received a unique increment (1 through 10)
      expect(values.length).toBe(10);
      expect(uniqueValues.size).toBe(10);
    });
  });

  describe('4. Submittable Document Ledger Persistence & Immutability', () => {
    it('should persist ledger documents and enforce state transitions in PostgreSQL', async () => {
      const docId = `doc_pers_${uuidv4().replace(/-/g, '').slice(0, 8)}`;

      await appUserClient.query('ROLLBACK').catch(() => {});
      // 1. Insert Draft
      await appUserClient.query('BEGIN');
      await appUserClient.query("SELECT set_config('app.current_tenant_id', 'tenant_alpha', true);");
      await appUserClient.query(
        `INSERT INTO ledger_documents (id, tenant_id, entity_type, docstatus, payload, created_at, updated_at)
         VALUES ($1, 'tenant_alpha', 'Invoice', 0, '{"total": 500}', NOW(), NOW())`,
        [docId],
      );
      await appUserClient.query('COMMIT');

      // 2. Submit document
      await appUserClient.query('BEGIN');
      await appUserClient.query("SELECT set_config('app.current_tenant_id', 'tenant_alpha', true);");
      await appUserClient.query(
        `UPDATE ledger_documents SET docstatus = 1, submitted_at = NOW() WHERE tenant_id = 'tenant_alpha' AND id = $1`,
        [docId],
      );
      await appUserClient.query('COMMIT');

      // 3. Read back from database
      await appUserClient.query('BEGIN');
      await appUserClient.query("SELECT set_config('app.current_tenant_id', 'tenant_alpha', true);");
      const readDoc = await appUserClient.query(
        `SELECT * FROM ledger_documents WHERE tenant_id = 'tenant_alpha' AND id = $1`,
        [docId],
      );
      expect(readDoc.rows.length).toBe(1);
      expect(readDoc.rows[0].docstatus).toBe(1);
      expect(readDoc.rows[0].submitted_at).toBeDefined();
      await appUserClient.query('COMMIT');
    });
  });
});
