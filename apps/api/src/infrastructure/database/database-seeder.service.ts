/**
 * @fileoverview Database Seeder Service
 * @module infrastructure/database/database-seeder.service
 * @description
 * Provisions initial baseline system data into PostgreSQL:
 * - Default 'system' tenant
 * - Core RBAC roles (SuperAdmin with wildcard, Organization Admin, Standard Member)
 * - ISO 4217 canonical currency definitions (USD, EUR, GBP, JPY)
 * - Standard operational working hours business calendar
 * - Default white-label branding configuration
 *
 * @enterprise-standard MNC Enterprise Multi-Tenant Bootstrapping & Seeding Standard
 */

import { Injectable, Logger } from '@nestjs/common';
import { Pool } from 'pg';

@Injectable()
export class DatabaseSeederService {
  private readonly logger = new Logger(DatabaseSeederService.name);

  /**
   * Seeds baseline system records if not already initialized.
   *
   * @param pool - Initialized pg.Pool connection.
   */
  async seed(pool: Pool): Promise<void> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SET LOCAL app.bypass_rls = 'on';");

      // 1. Seed System Tenant
      this.logger.log('[DatabaseSeeder] Seeding default system tenant...');
      await client.query(`
        INSERT INTO tenants (id, name, slug, plan, is_active)
        VALUES 
          ('system', 'System Master Organization', 'system', 'enterprise', true),
          ('tenant_system', 'Default System Tenant', 'tenant-system', 'enterprise', true),
          ('tenant_acme', 'Acme Corporation', 'tenant-acme', 'enterprise', true)
        ON CONFLICT (id) DO NOTHING;
      `);

      // 2. Seed Default Roles & Wildcard Permissions
      this.logger.log('[DatabaseSeeder] Seeding default RBAC roles...');
      await client.query(`
        INSERT INTO roles (id, name, description, is_system, tenant_id)
        VALUES 
          ('role_superadmin', 'SuperAdmin', 'Unrestricted administrative access', true, 'system'),
          ('role_org_admin', 'Admin', 'Organization administrator', true, 'system'),
          ('role_member', 'Member', 'Standard organization member', true, 'system')
        ON CONFLICT (id) DO NOTHING;
      `);

      await client.query(`
        INSERT INTO role_permissions (role_id, permission, tenant_id)
        VALUES 
          ('role_superadmin', '*', 'system'),
          ('role_org_admin', 'users:*', 'system'),
          ('role_org_admin', 'teams:*', 'system'),
          ('role_org_admin', 'audit:read', 'system'),
          ('role_member', 'iam:me:read', 'system')
        ON CONFLICT (role_id, permission) DO NOTHING;
      `);

      // 3. Seed Canonical Currencies
      this.logger.log('[DatabaseSeeder] Seeding ISO 4217 currencies...');
      await client.query(`
        INSERT INTO currency_definitions (code, name, symbol, decimal_places, rate_to_base, tenant_id)
        VALUES
          ('USD', 'United States Dollar', '$', 2, 1.0, 'system'),
          ('EUR', 'Euro', '€', 2, 0.92, 'system'),
          ('GBP', 'British Pound Sterling', '£', 2, 0.79, 'system'),
          ('JPY', 'Japanese Yen', '¥', 0, 155.0, 'system')
        ON CONFLICT (tenant_id, code) DO NOTHING;
      `);

      // 4. Seed Standard Business Calendar
      this.logger.log('[DatabaseSeeder] Seeding standard business calendar...');
      await client.query(`
        INSERT INTO business_calendars (id, name, business_days, start_time, end_time, holidays, tenant_id)
        VALUES (
          'cal_default_system',
          'Standard Global Corporate Calendar',
          '{1,2,3,4,5}',
          '09:00',
          '17:00',
          '{"2026-01-01", "2026-12-25"}',
          'system'
        )
        ON CONFLICT (tenant_id) DO NOTHING;
      `);

      // 5. Seed Default Branding
      this.logger.log('[DatabaseSeeder] Seeding default white-label branding tokens...');
      await client.query(`
        INSERT INTO tenant_brand_configs (tenant_id, theme_tokens, branding_assets)
        VALUES (
          'system',
          '{"primaryColor":"#2563eb","secondaryColor":"#475569","accentColor":"#f59e0b","backgroundColor":"#ffffff","textColor":"#0f172a","borderRadius":"0.375rem","fontFamily":"Inter, sans-serif"}'::jsonb,
          '{"appTitle":"Enterprise Core Platform","copyrightNotice":"© 2026 Enterprise Core. All rights reserved."}'::jsonb
        )
        ON CONFLICT (tenant_id) DO NOTHING;
      `);

      // 6. Seed Genesis Cryptographic Audit Block
      this.logger.log('[DatabaseSeeder] Seeding genesis cryptographic audit block...');
      await client.query(`
        INSERT INTO audit_hash_chain (block_id, tenant_id, block_index, prev_hash, payload_hash, current_hash, metadata)
        VALUES (
          'blk_genesis_system',
          'system',
          0,
          '0000000000000000000000000000000000000000000000000000000000000000',
          'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
          '01ba4719c80b6fe911b091a7c05124b64eeece964e09c058ef8f9805daca546b',
          '{"event":"SYSTEM_INITIALIZATION","version":"1.0"}'::jsonb
        )
        ON CONFLICT (tenant_id, block_index) DO NOTHING;
      `);

      // 7. Seed Default Corporate Headquarters Geofence
      this.logger.log('[DatabaseSeeder] Seeding default corporate headquarters geofence...');
      await client.query(`
        INSERT INTO geofences (id, tenant_id, name, description, geometry_type, center_latitude, center_longitude, radius_meters)
        VALUES (
          'geo_hq_system',
          'system',
          'Corporate Global Headquarters',
          'Primary executive campus and server infrastructure boundary',
          'CIRCLE',
          40.7128,
          -74.0060,
          500.00
        )
        ON CONFLICT (id) DO NOTHING;
      `);

      await client.query('COMMIT');
      this.logger.log('[DatabaseSeeder] Baseline system seeding completed successfully.');
    } catch (error) {
      await client.query('ROLLBACK');
      this.logger.error(`[DatabaseSeeder] Failed to seed database: ${(error as Error).message}`);
      throw error;
    } finally {
      client.release();
    }
  }
}
