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
import * as crypto from 'crypto';
import { ClinicalSeederService } from './clinical-seeder.service';
import { OperationalSeederService } from './operational-seeder.service';
import { DiagnosticsPharmacySeederService } from './diagnostics-pharmacy-seeder.service';
import { FinancialSeederService } from './financial-seeder.service';
import { SecuritySeederService } from './security-seeder.service';
import { SettingsSeederService } from './settings-seeder.service';
import { CmsWorkspaceSeederService } from './cms-workspace-seeder.service';
import { SpecialtyClinicalSeederService } from './specialty-clinical-seeder.service';
import { MastersSeederService } from './masters-seeder.service';
import { OFFICIAL_SYSTEM_ROLES } from '../../modules/iam/constants/system-roles';
import { CANONICAL_PERMISSION_CATALOG } from '../../modules/iam/constants/permission-catalog';

@Injectable()
export class DatabaseSeederService {
  private readonly logger = new Logger(DatabaseSeederService.name);
  private readonly clinicalSeeder: ClinicalSeederService;
  private readonly operationalSeeder: OperationalSeederService;
  private readonly diagnosticsPharmacySeeder: DiagnosticsPharmacySeederService;
  private readonly financialSeeder: FinancialSeederService;
  private readonly securitySeeder: SecuritySeederService;
  private readonly settingsSeeder: SettingsSeederService;
  private readonly cmsWorkspaceSeeder: CmsWorkspaceSeederService;
  private readonly specialtySeeder: SpecialtyClinicalSeederService;
  private readonly mastersSeeder: MastersSeederService;

  constructor(
    @Optional() clinicalSeeder?: ClinicalSeederService,
    @Optional() operationalSeeder?: OperationalSeederService,
    @Optional() diagnosticsPharmacySeeder?: DiagnosticsPharmacySeederService,
    @Optional() financialSeeder?: FinancialSeederService,
    @Optional() securitySeeder?: SecuritySeederService,
    @Optional() settingsSeeder?: SettingsSeederService,
    @Optional() cmsWorkspaceSeeder?: CmsWorkspaceSeederService,
    @Optional() specialtySeeder?: SpecialtyClinicalSeederService,
    @Optional() mastersSeeder?: MastersSeederService,
  ) {
    this.clinicalSeeder = clinicalSeeder || new ClinicalSeederService();
    this.operationalSeeder = operationalSeeder || new OperationalSeederService();
    this.diagnosticsPharmacySeeder = diagnosticsPharmacySeeder || new DiagnosticsPharmacySeederService();
    this.financialSeeder = financialSeeder || new FinancialSeederService();
    this.securitySeeder = securitySeeder || new SecuritySeederService();
    this.settingsSeeder = settingsSeeder || new SettingsSeederService();
    this.cmsWorkspaceSeeder = cmsWorkspaceSeeder || new CmsWorkspaceSeederService();
    this.specialtySeeder = specialtySeeder || new SpecialtyClinicalSeederService();
    this.mastersSeeder = mastersSeeder || new MastersSeederService();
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
      await client.query("SELECT set_config('app.current_tenant_id', 'system', true);");

      // 1. Seed Primary Organization & Default Tenants
      this.logger.log('[DatabaseSeeder] Seeding organization and system tenants...');
      const organizationName =
        (process.env.ORGANIZATION_NAME || '').trim() || 'Elovira Clinic Network';
      await client.query(
        `INSERT INTO tenants (id, name, slug, plan, is_active)
         VALUES
           ('system', $1, 'system', 'enterprise', true),
           ('tenant_system', 'Default System Tenant', 'tenant-system', 'enterprise', true),
           ('tenant_acme', 'Acme Corporation', 'tenant-acme', 'enterprise', true)
         ON CONFLICT (id) DO NOTHING;`,
        [organizationName],
      );

      // 2. Seed & Synchronize Official 9 System Roles Idempotently (preserving custom roles/grants)
      this.logger.log('[DatabaseSeeder] Seeding RBAC roles & permissions...');
      await client.query(`
        INSERT INTO roles (id, name, description, is_system, tenant_id)
        VALUES 
          ('role_superadmin', 'SuperAdmin', 'Unrestricted platform administration across all organizations and modules', true, 'system'),
          ('role_org_admin', 'Admin', 'Tenant-scoped organization and clinic administrator', true, 'system'),
          ('role_doctor', 'Doctor', 'Licensed clinical physician managing consultations, EHR, diagnoses, and prescriptions', true, 'system'),
          ('role_nurse', 'Nurse', 'Clinical nursing staff managing patient intake, vitals, triage queue, and clinical forms', true, 'system'),
          ('role_receptionist', 'Receptionist', 'Front desk coordinator handling registration, scheduling, queue, invoicing, and consents', true, 'system'),
          ('role_pharmacist', 'Pharmacist', 'Medication dispensing and pharmacy inventory specialist', true, 'system'),
          ('role_lab_tech', 'Lab Technician', 'Diagnostic laboratory and radiology RIS/PACS operator', true, 'system'),
          ('role_patient', 'Patient', 'Self-service patient portal user with strict record ownership isolation', true, 'system'),
          ('role_member', 'Member', 'Standard authenticated member with self-service profile and workspace read access', true, 'system')
        ON CONFLICT (id) DO UPDATE
        SET name = EXCLUDED.name,
            description = EXCLUDED.description,
            is_system = true,
            tenant_id = 'system';
      `);

      // Reconcile official system role baseline grants non-destructively (preserve admin customizations unless strict mode enabled)
      const strictReconcile = process.env.SEED_RECONCILE_STRICT === 'true';
      for (const roleDef of OFFICIAL_SYSTEM_ROLES) {
        const permList = [...roleDef.permissions];
        if (strictReconcile) {
          await client.query(
            `DELETE FROM role_permissions WHERE role_id = $1 AND NOT (permission = ANY($2::text[]))`,
            [roleDef.id, permList],
          );
        }
        for (const permission of permList) {
          await client.query(
            `INSERT INTO role_permissions (role_id, permission, tenant_id)
             VALUES ($1, $2, 'system')
             ON CONFLICT (role_id, permission) DO NOTHING`,
            [roleDef.id, permission],
          );
        }
      }

      // 2b. Synchronize canonical permission catalog into iam_permissions when migration 096+ is active
      const hasCatalogTable = await client.query<{ tbl: string | null }>(
        `SELECT to_regclass('public.iam_permissions') AS tbl`,
      );
      if (hasCatalogTable?.rows?.[0]?.tbl) {
        for (const spec of CANONICAL_PERMISSION_CATALOG) {
          await client.query(
            `INSERT INTO iam_permissions (key, domain, module, resource, action, legacy_key, sensitivity, supports_scope, description)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
             ON CONFLICT (key) DO UPDATE SET
               domain = EXCLUDED.domain, module = EXCLUDED.module, resource = EXCLUDED.resource,
               action = EXCLUDED.action, legacy_key = EXCLUDED.legacy_key,
               sensitivity = EXCLUDED.sensitivity, supports_scope = EXCLUDED.supports_scope,
               description = EXCLUDED.description`,
            [spec.key, spec.domain, spec.module, spec.resource, spec.action, spec.legacyKey || null, spec.sensitivity, spec.supportsScope, spec.description],
          );
        }
      }

      // 3a. Always Bootstrap Default Organization Root Admin if None Exists (Product Turnkey Ready)
      const adminCheck = await client.query<{ id: string }>(
        `SELECT u.id FROM users u
         INNER JOIN user_roles ur ON ur.user_id = u.id
         WHERE ur.role_id = 'role_superadmin' AND u.status = 'active'
         LIMIT 1`,
      );
      if (!adminCheck?.rows?.length) {
        const initialEmail = (process.env.INITIAL_ADMIN_EMAIL || 'admin@elovira.dev').trim().toLowerCase();
        const configuredPass = (process.env.INITIAL_ADMIN_PASSWORD || '').trim();
        const initialPass = configuredPass || 'Admin123!';
        const initialPassHash = await bcrypt.hash(initialPass, 10);

        if (!configuredPass && process.env.NODE_ENV === 'production') {
          this.logger.warn(
            `[DatabaseSeeder] Bootstrapping default Organization Admin (${initialEmail}) with initial setup credentials — set INITIAL_ADMIN_PASSWORD or change password after first login.`,
          );
        }

        await client.query(
          `INSERT INTO users (id, email, password_hash, first_name, last_name, status, failed_login_attempts, tenant_id, active_tenant_id, metadata)
           VALUES
             ('usr_superadmin_system', $1, $2, 'Organization', 'Admin', 'active', 0, 'system', 'system', '{"isSuperAdmin":true,"department":"Administration","bio":"Default organization administrator with full module, role, and staff provisioning control."}'::jsonb)
           ON CONFLICT DO NOTHING;`,
          [initialEmail, initialPassHash],
        );
        const resolvedAdminRes = await client.query<{ id: string }>(
          `SELECT id FROM users WHERE tenant_id = 'system' AND (id = 'usr_superadmin_system' OR LOWER(email) = LOWER($1)) LIMIT 1`,
          [initialEmail],
        );
        const rootAdminId = resolvedAdminRes?.rows?.[0]?.id || 'usr_superadmin_system';
        await client.query(
          `INSERT INTO user_roles (user_id, role_id, tenant_id)
           VALUES ($1, 'role_superadmin', 'system')
           ON CONFLICT (user_id, role_id) DO NOTHING;`,
          [rootAdminId],
        );
        await client.query(
          `INSERT INTO user_tenant_memberships (id, user_id, tenant_id, role_id, is_default, is_active)
           VALUES ('utm_superadmin_system', $1, 'system', 'role_superadmin', true, true)
           ON CONFLICT (user_id, tenant_id, role_id) DO NOTHING;`,
          [rootAdminId],
        );
        const hasScopedTableAdmin = await client.query<{ tbl: string | null }>(
          `SELECT to_regclass('public.iam_user_role_assignments') AS tbl`,
        );
        if (hasScopedTableAdmin?.rows?.[0]?.tbl) {
          await client.query(
            `INSERT INTO iam_user_role_assignments (id, tenant_id, user_id, role_id, is_active, reason)
             VALUES ('ura_superadmin_system', 'system', $1, 'role_superadmin', true, 'Initial root admin bootstrap')
             ON CONFLICT DO NOTHING;`,
            [rootAdminId],
          );
        }
      }

      const allowDemoSeed =
        process.env.NODE_ENV !== 'production' || process.env.ALLOW_DEMO_SEED === 'true';

      if (allowDemoSeed) {
        // 3b. Seed Additional Role-Specific Evaluation & Clinical Accounts (when demo seed enabled)
        this.logger.log('[DatabaseSeeder] Seeding administrative & clinical user accounts...');
        const passwordHash = await bcrypt.hash('Admin123!', 10);

        await client.query(`
          INSERT INTO users (id, email, password_hash, first_name, last_name, status, failed_login_attempts, tenant_id, active_tenant_id, metadata)
          VALUES
            ('usr_superadmin_system', 'admin@elovira.dev', $1, 'System', 'SuperAdmin', 'active', 0, 'system', 'system', '{"isSuperAdmin":true,"phone":"+1 555 200 0001","department":"Administration","address":"100 Healthcare Blvd, Suite 400","city":"New York","state":"New York","country":"USA","postalCode":"10001","bio":"Enterprise clinic super-administrator overseeing multi-tenant governance and compliance."}'::jsonb),
            ('usr_orgadmin_system', 'orgadmin@elovira.dev', $1, 'Olivia', 'Carter', 'active', 0, 'system', 'system', '{"phone":"+1 555 200 0002","department":"Clinic Operations","address":"100 Healthcare Blvd","city":"New York","state":"New York","country":"USA","postalCode":"10001","bio":"Clinic operations administrator managing staffing, billing, and outpatient capacity."}'::jsonb),
            ('usr_doctor_smith', 'dr.smith@elovira.dev', $1, 'Marcus', 'Smith', 'active', 0, 'system', 'system', '{"specialty":"Cardiology","phone":"+1 (555) 019-2832","department":"Cardiology","address":"100 Healthcare Blvd, Suite 210","city":"New York","state":"New York","country":"USA","postalCode":"10001","bio":"Senior Consultant Cardiologist specializing in preventive heart care and echocardiography."}'::jsonb),
            ('usr_doctor_chen', 'dr.chen@elovira.dev', $1, 'Sarah', 'Chen', 'active', 0, 'system', 'system', '{"specialty":"Internal Medicine","phone":"+1 (555) 019-2833","department":"Internal Medicine","address":"100 Healthcare Blvd, Suite 310","city":"New York","state":"New York","country":"USA","postalCode":"10001","bio":"Consultant Internist managing complex adult primary care and metabolic disorders."}'::jsonb),
            ('usr_nurse_sarah', 'nurse.sarah@elovira.dev', $1, 'Sarah', 'Jenkins', 'active', 0, 'system', 'system', '{"department":"Outpatient Nursing","phone":"+1 555 201 8805","license":"RN-44821","address":"450 Lexington Ave","city":"New York","state":"New York","country":"USA","postalCode":"10017","bio":"Registered Head Clinical Nurse coordinating triage vitals, medications, and shift handovers."}'::jsonb),
            ('usr_receptionist_john', 'receptionist@elovira.dev', $1, 'John', 'Davis', 'active', 0, 'system', 'system', '{"counter":"Front Desk A","department":"Clinic Administration","phone":"+1 555 201 8806","address":"100 Healthcare Blvd, Lobby A","city":"New York","state":"New York","country":"USA","postalCode":"10001","bio":"Chief Medical Receptionist handling outpatient intake, token queues, and co-payments."}'::jsonb),
            ('usr_pharmacist_elena', 'pharmacist@elovira.dev', $1, 'Elena', 'Rostova', 'active', 0, 'system', 'system', '{"license":"RPH-8849","department":"Clinical Pharmacy","phone":"+1 555 201 8807","address":"100 Healthcare Blvd, Dispensary Wing","city":"New York","state":"New York","country":"USA","postalCode":"10001","bio":"Lead Clinical Pharmacist overseeing medication dispensing, expiry controls, and supplier POs."}'::jsonb),
            ('usr_lab_tech', 'labtech@elovira.dev', $1, 'Arjun', 'Mehta', 'active', 0, 'system', 'system', '{"department":"Pathology & Laboratory","phone":"+1 555 201 8808","address":"100 Healthcare Blvd, Diagnostics Lab","city":"New York","state":"New York","country":"USA","postalCode":"10001","bio":"Senior Diagnostic Technologist managing hematology, biochemistry, and RIS/PACS imaging workflows."}'::jsonb),
            ('usr_patient_eleanor', 'patient@elovira.dev', $1, 'Eleanor', 'Vance', 'active', 0, 'system', 'system', '{"patientPortal":true,"phone":"+1 (555) 234-5678","address":"742 Evergreen Terrace","city":"Springfield","state":"Oregon","country":"USA","postalCode":"97477","bio":"Outpatient portal member tracking cardiovascular wellness and lab diagnostics."}'::jsonb)
          ON CONFLICT (tenant_id, email) DO UPDATE
          SET first_name = EXCLUDED.first_name,
              last_name = EXCLUDED.last_name,
              status = 'active',
              metadata = COALESCE(users.metadata, EXCLUDED.metadata);
        `, [passwordHash]);

        const officialSeedRoles: Array<[string, string]> = [
          ['usr_superadmin_system', 'role_superadmin'],
          ['usr_orgadmin_system', 'role_org_admin'],
          ['usr_doctor_smith', 'role_doctor'],
          ['usr_doctor_chen', 'role_doctor'],
          ['usr_nurse_sarah', 'role_nurse'],
          ['usr_receptionist_john', 'role_receptionist'],
          ['usr_pharmacist_elena', 'role_pharmacist'],
          ['usr_lab_tech', 'role_lab_tech'],
          ['usr_patient_eleanor', 'role_patient'],
        ];
        if (strictReconcile) {
          const systemRoleIds = OFFICIAL_SYSTEM_ROLES.map((r) => r.id);
          for (const [uid, expectedRoleId] of officialSeedRoles) {
            await client.query(
              `DELETE FROM user_roles WHERE user_id = $1 AND role_id <> $2 AND role_id = ANY($3::text[])`,
              [uid, expectedRoleId, systemRoleIds],
            );
            await client.query(
              `DELETE FROM user_tenant_memberships WHERE user_id = $1 AND tenant_id = 'system' AND role_id <> $2 AND role_id = ANY($3::text[])`,
              [uid, expectedRoleId, systemRoleIds],
            );
          }
        }

        await client.query(`
          INSERT INTO user_roles (user_id, role_id, tenant_id)
          VALUES
            ('usr_superadmin_system', 'role_superadmin', 'system'),
            ('usr_orgadmin_system', 'role_org_admin', 'system'),
            ('usr_doctor_smith', 'role_doctor', 'system'),
            ('usr_doctor_chen', 'role_doctor', 'system'),
            ('usr_nurse_sarah', 'role_nurse', 'system'),
            ('usr_receptionist_john', 'role_receptionist', 'system'),
            ('usr_pharmacist_elena', 'role_pharmacist', 'system'),
            ('usr_lab_tech', 'role_lab_tech', 'system'),
            ('usr_patient_eleanor', 'role_patient', 'system')
          ON CONFLICT (user_id, role_id) DO NOTHING;
        `);

        await client.query(`
          INSERT INTO user_tenant_memberships (id, user_id, tenant_id, role_id, is_default, is_active)
          VALUES
            ('utm_superadmin_system', 'usr_superadmin_system', 'system', 'role_superadmin', true, true),
            ('utm_orgadmin_system', 'usr_orgadmin_system', 'system', 'role_org_admin', true, true),
            ('utm_doctor_smith', 'usr_doctor_smith', 'system', 'role_doctor', true, true),
            ('utm_doctor_chen', 'usr_doctor_chen', 'system', 'role_doctor', true, true),
            ('utm_nurse_sarah', 'usr_nurse_sarah', 'system', 'role_nurse', true, true),
            ('utm_receptionist_john', 'usr_receptionist_john', 'system', 'role_receptionist', true, true),
            ('utm_pharmacist_elena', 'usr_pharmacist_elena', 'system', 'role_pharmacist', true, true),
            ('utm_lab_tech', 'usr_lab_tech', 'system', 'role_lab_tech', true, true),
            ('utm_patient_eleanor', 'usr_patient_eleanor', 'system', 'role_patient', true, true)
          ON CONFLICT (user_id, tenant_id, role_id) DO NOTHING;
        `);

        const hasScopedTable = await client.query<{ tbl: string | null }>(
          `SELECT to_regclass('public.iam_user_role_assignments') AS tbl`,
        );
        if (hasScopedTable?.rows?.[0]?.tbl) {
          await client.query(`
            INSERT INTO iam_user_role_assignments (id, tenant_id, user_id, role_id, is_active, reason)
            VALUES
              ('ura_superadmin_system', 'system', 'usr_superadmin_system', 'role_superadmin', true, 'Baseline system seed'),
              ('ura_orgadmin_system', 'system', 'usr_orgadmin_system', 'role_org_admin', true, 'Baseline system seed'),
              ('ura_doctor_smith', 'system', 'usr_doctor_smith', 'role_doctor', true, 'Baseline system seed'),
              ('ura_doctor_chen', 'system', 'usr_doctor_chen', 'role_doctor', true, 'Baseline system seed'),
              ('ura_nurse_sarah', 'system', 'usr_nurse_sarah', 'role_nurse', true, 'Baseline system seed'),
              ('ura_receptionist_john', 'system', 'usr_receptionist_john', 'role_receptionist', true, 'Baseline system seed'),
              ('ura_pharmacist_elena', 'system', 'usr_pharmacist_elena', 'role_pharmacist', true, 'Baseline system seed'),
              ('ura_lab_tech', 'system', 'usr_lab_tech', 'role_lab_tech', true, 'Baseline system seed'),
              ('ura_patient_eleanor', 'system', 'usr_patient_eleanor', 'role_patient', true, 'Baseline system seed')
            ON CONFLICT DO NOTHING;
          `);
        }
      } else {
        this.logger.log('[DatabaseSeeder] Clean product install: demo clinic accounts skipped (Organization Admin ready).');
      }

      // 4. Seed Canonical Currencies
      this.logger.log('[DatabaseSeeder] Seeding ISO 4217 currencies...');
      await client.query(`
        INSERT INTO currency_definitions (code, name, symbol, decimal_places, rate_to_base, tenant_id)
        VALUES
          ('USD', 'United States Dollar', '$', 2, 1.0, 'system'),
          ('EUR', 'Euro', '€', 2, 0.92, 'system'),
          ('GBP', 'British Pound Sterling', '£', 2, 0.79, 'system'),
          ('INR', 'Indian Rupee', '₹', 2, 86.50, 'system'),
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
          '{"primaryColor":"#2563eb","secondaryColor":"#4f46e5","accentColor":"#0b1f44","backgroundColor":"#ffffff","textColor":"#0b1f44","borderRadius":"0.375rem","fontFamily":"Plus Jakarta Sans, sans-serif"}'::jsonb,
          '{"appTitle":"Elovira Healthcare","copyrightNotice":"© 2026 Elovira Healthcare. All rights reserved."}'::jsonb
        )
        ON CONFLICT (tenant_id) DO NOTHING;
      `);

      // 6b. Seed Default Multi-Language Locales & Core Labels
      await client.query(`
        INSERT INTO locales (id, code, name, is_rtl, currency_code, date_format, is_default, tenant_id)
        VALUES
          (gen_random_uuid(), 'en-US', 'English (United States)', false, 'USD', 'YYYY-MM-DD', true, 'system'),
          (gen_random_uuid(), 'es-ES', 'Español (España)', false, 'EUR', 'DD/MM/YYYY', false, 'system'),
          (gen_random_uuid(), 'ar-SA', 'العربية (المملكة العربية السعودية)', true, 'SAR', 'YYYY/MM/DD', false, 'system')
        ON CONFLICT (tenant_id, code) DO NOTHING;
      `);

      // 7. Seed Genesis Cryptographic Audit Block (cryptographically consistent with HashChainService)
      this.logger.log('[DatabaseSeeder] Seeding genesis cryptographic audit block...');
      const genesisPrev = '0'.repeat(64);
      const genesisPayloadHash = crypto.createHash('sha256').update('{}').digest('hex');
      const genesisTimestamp = '2026-01-01T00:00:00.000Z';
      const genesisCurrentHash = crypto
        .createHash('sha256')
        .update(`system:0:${genesisPrev}:${genesisPayloadHash}:${genesisTimestamp}`)
        .digest('hex');

      await client.query(
        `INSERT INTO audit_hash_chain (block_id, tenant_id, block_index, prev_hash, payload_hash, current_hash, metadata, timestamp)
         VALUES ($1, 'system', 0, $2, $3, $4, $5, $6)
         ON CONFLICT (tenant_id, block_index) DO NOTHING;`,
        [
          'blk_genesis_system',
          genesisPrev,
          genesisPayloadHash,
          genesisCurrentHash,
          JSON.stringify({ event: 'SYSTEM_INITIALIZATION', version: '1.0' }),
          genesisTimestamp,
        ],
      );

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

      if (allowDemoSeed) {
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

        // 14. Seed System Settings, Templates, Sessions, Notifications, Cronjobs & Backups
        await this.settingsSeeder.seedSettingsAndSystem(client, 'system');

        // 15. Seed CMS, Geographic Hierarchy, Support & Workspace Productivity
        await this.cmsWorkspaceSeeder.seedCmsAndWorkspace(client, 'system');

        // 16. Seed Multi-Month Historical Analytics, Service Packages & Specialty Clinical Records
        await this.specialtySeeder.seedSpecialtyClinicalData(client, 'system');

        // 17. Seed Enterprise MDM Shared Reference Taxonomies & Master Defaults
        await this.mastersSeeder.seedMasters(client, 'system');
      } else {
        // Ensure mandatory baseline MDM taxonomies exist even in minimal production installs
        await this.mastersSeeder.seedMasters(client, 'system');
      }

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
