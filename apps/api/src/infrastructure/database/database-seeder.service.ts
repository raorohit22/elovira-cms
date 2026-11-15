/**
 * @fileoverview Database Seeder Service
 * @module infrastructure/database/database-seeder.service
 * @description
 * Provisions initial baseline system data into PostgreSQL:
 * - Default 'system' and 'tenant_system' tenants
 * - Core RBAC roles (SuperAdmin, OrgAdmin, Doctor, Nurse, Receptionist, Pharmacist, LabTech, Member)
 * - Cryptographically salted administrative and clinical user accounts
 * - ISO 4217 canonical currency definitions (USD, EUR, GBP, JPY)
 * - Standard operational working hours business calendar
 * - Default white-label branding configuration
 * - Genesis cryptographic audit block & corporate headquarters geofence
 * - Enterprise outpatient clinical master data (delegated to ClinicalSeederService)
 *
 * @enterprise-standard MNC Enterprise Multi-Tenant Bootstrapping & Seeding Standard
 */

import { Injectable, Logger, Optional } from '@nestjs/common';
import { Pool } from 'pg';
import * as bcrypt from 'bcryptjs';
import { ClinicalSeederService } from './clinical-seeder.service';
import { OperationalSeederService } from './operational-seeder.service';
import { DiagnosticsPharmacySeederService } from './diagnostics-pharmacy-seeder.service';
import { FinancialSeederService } from './financial-seeder.service';
import { SecuritySeederService } from './security-seeder.service';

@Injectable()
export class DatabaseSeederService {
  private readonly logger = new Logger(DatabaseSeederService.name);
  private readonly clinicalSeeder: ClinicalSeederService;
  private readonly operationalSeeder: OperationalSeederService;
  private readonly diagnosticsPharmacySeeder: DiagnosticsPharmacySeederService;
  private readonly financialSeeder: FinancialSeederService;
  private readonly securitySeeder: SecuritySeederService;

  constructor(
    @Optional() clinicalSeeder?: ClinicalSeederService,
    @Optional() operationalSeeder?: OperationalSeederService,
    @Optional() diagnosticsPharmacySeeder?: DiagnosticsPharmacySeederService,
    @Optional() financialSeeder?: FinancialSeederService,
    @Optional() securitySeeder?: SecuritySeederService,
  ) {
    this.clinicalSeeder = clinicalSeeder || new ClinicalSeederService();
    this.operationalSeeder = operationalSeeder || new OperationalSeederService();
    this.diagnosticsPharmacySeeder = diagnosticsPharmacySeeder || new DiagnosticsPharmacySeederService();
    this.financialSeeder = financialSeeder || new FinancialSeederService();
    this.securitySeeder = securitySeeder || new SecuritySeederService();
  }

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

      // 1. Seed System Tenants
      this.logger.log('[DatabaseSeeder] Seeding default system tenants...');
      await client.query(`
        INSERT INTO tenants (id, name, slug, plan, is_active)
        VALUES 
          ('system', 'System Master Organization', 'system', 'enterprise', true),
          ('tenant_system', 'Default System Tenant', 'tenant-system', 'enterprise', true),
          ('tenant_acme', 'Acme Corporation', 'tenant-acme', 'enterprise', true)
        ON CONFLICT (id) DO NOTHING;
      `);

      // 2. Seed Default Roles & Permissions
      this.logger.log('[DatabaseSeeder] Seeding RBAC roles & permissions...');
      await client.query(`
        INSERT INTO roles (id, name, description, is_system, tenant_id)
        VALUES 
          ('role_superadmin', 'SuperAdmin', 'Unrestricted administrative access', true, 'system'),
          ('role_org_admin', 'Admin', 'Organization administrator', true, 'system'),
          ('role_doctor', 'Doctor', 'Licensed clinical physician', true, 'system'),
          ('role_nurse', 'Nurse', 'Clinical nursing staff', true, 'system'),
          ('role_receptionist', 'Receptionist', 'Front desk and scheduling staff', true, 'system'),
          ('role_pharmacist', 'Pharmacist', 'Medication dispensing specialist', true, 'system'),
          ('role_lab_tech', 'Lab Technician', 'Diagnostic lab operator', true, 'system'),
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
          ('role_org_admin', 'clinic:*', 'system'),
          ('role_doctor', 'clinic:patients:*', 'system'),
          ('role_doctor', 'clinic:appointments:*', 'system'),
          ('role_doctor', 'clinic:encounters:*', 'system'),
          ('role_doctor', 'clinic:vitals:*', 'system'),
          ('role_doctor', 'clinic:diagnoses:*', 'system'),
          ('role_doctor', 'clinic:prescriptions:*', 'system'),
          ('role_doctor', 'clinic:lab:*', 'system'),
          ('role_nurse', 'clinic:patients:read', 'system'),
          ('role_nurse', 'clinic:vitals:*', 'system'),
          ('role_nurse', 'clinic:queue:*', 'system'),
          ('role_receptionist', 'clinic:patients:*', 'system'),
          ('role_receptionist', 'clinic:appointments:*', 'system'),
          ('role_receptionist', 'clinic:queue:*', 'system'),
          ('role_receptionist', 'clinic:invoices:read', 'system'),
          ('role_pharmacist', 'clinic:pharmacy:*', 'system'),
          ('role_pharmacist', 'clinic:prescriptions:read', 'system'),
          ('role_lab_tech', 'clinic:lab:*', 'system'),
          ('role_member', 'iam:me:read', 'system')
        ON CONFLICT (role_id, permission) DO NOTHING;
      `);

      // 3. Seed Default System and Clinical Users (Admin123!)
      this.logger.log('[DatabaseSeeder] Seeding administrative & clinical user accounts...');
      const passwordHash = await bcrypt.hash('Admin123!', 10);

      await client.query(`
        INSERT INTO users (id, email, password_hash, first_name, last_name, status, failed_login_attempts, tenant_id, metadata)
        VALUES
          ('usr_superadmin_system', 'admin@elovira.dev', $1, 'System', 'SuperAdmin', 'active', 0, 'system', '{"isSuperAdmin":true}'::jsonb),
          ('usr_doctor_smith', 'dr.smith@elovira.dev', $1, 'Marcus', 'Smith', 'active', 0, 'system', '{"specialty":"Cardiology"}'::jsonb),
          ('usr_doctor_chen', 'dr.chen@elovira.dev', $1, 'Sarah', 'Chen', 'active', 0, 'system', '{"specialty":"Internal Medicine"}'::jsonb),
          ('usr_nurse_sarah', 'nurse.sarah@elovira.dev', $1, 'Sarah', 'Jenkins', 'active', 0, 'system', '{"department":"Outpatient"}'::jsonb),
          ('usr_receptionist_john', 'receptionist@elovira.dev', $1, 'John', 'Davis', 'active', 0, 'system', '{"counter":"Front Desk A"}'::jsonb),
          ('usr_pharmacist_elena', 'pharmacist@elovira.dev', $1, 'Elena', 'Rostova', 'active', 0, 'system', '{"license":"RPH-8849"}'::jsonb)
        ON CONFLICT (tenant_id, email) DO UPDATE SET password_hash = EXCLUDED.password_hash;
      `, [passwordHash]);

      await client.query(`
        INSERT INTO user_roles (user_id, role_id, tenant_id)
        VALUES
          ('usr_superadmin_system', 'role_superadmin', 'system'),
          ('usr_doctor_smith', 'role_doctor', 'system'),
          ('usr_doctor_chen', 'role_doctor', 'system'),
          ('usr_nurse_sarah', 'role_nurse', 'system'),
          ('usr_receptionist_john', 'role_receptionist', 'system'),
          ('usr_pharmacist_elena', 'role_pharmacist', 'system')
        ON CONFLICT (user_id, role_id) DO NOTHING;
      `);

      // 4. Seed Canonical Currencies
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

      // 5. Seed Standard Business Calendar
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

      // 6. Seed Default Branding
      this.logger.log('[DatabaseSeeder] Seeding default white-label branding tokens...');
      await client.query(`
        INSERT INTO tenant_brand_configs (tenant_id, theme_tokens, branding_assets)
        VALUES (
          'system',
          '{"primaryColor":"#2563eb","secondaryColor":"#475569","accentColor":"#f59e0b","backgroundColor":"#ffffff","textColor":"#0f172a","borderRadius":"0.375rem","fontFamily":"Inter, sans-serif"}'::jsonb,
          '{"appTitle":"Elovira Clinic Management","copyrightNotice":"© 2026 Elovira Healthcare. All rights reserved."}'::jsonb
        )
        ON CONFLICT (tenant_id) DO NOTHING;
      `);

      // 7. Seed Genesis Cryptographic Audit Block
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

      // 8. Seed Default Corporate Headquarters Geofence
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

      // 9. Seed Enterprise Clinical Domain Master Records (Outpatient Clinic)
      await this.clinicalSeeder.seedClinicalData(client, 'system');

      // 10. Seed Enterprise Operational, HRM, Assets & Expenses
      await this.operationalSeeder.seedOperationalData(client, 'system');

      // 11. Seed Enterprise Diagnostics, Radiology, Pharmacy & Procurement
      await this.diagnosticsPharmacySeeder.seedDiagnosticsAndPharmacy(client, 'system');

      // 12. Seed Enterprise Financial Accounting, Ledger & Insurance Claims
      await this.financialSeeder.seedFinancialData(client, 'system');

      // 13. Seed Enterprise Security Rules & Deletion Requests
      await this.securitySeeder.seedSecurityData(client, 'system');

      await client.query('COMMIT');
      this.logger.log('[DatabaseSeeder] Enterprise system seeding completed successfully.');
    } catch (error) {
      await client.query('ROLLBACK');
      this.logger.error(`[DatabaseSeeder] Failed to seed database: ${(error as Error).message}`);
      throw error;
    } finally {
      client.release();
    }
  }
}
