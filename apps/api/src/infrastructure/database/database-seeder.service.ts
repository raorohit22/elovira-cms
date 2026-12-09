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

  constructor(
    @Optional() clinicalSeeder?: ClinicalSeederService,
    @Optional() operationalSeeder?: OperationalSeederService,
    @Optional() diagnosticsPharmacySeeder?: DiagnosticsPharmacySeederService,
    @Optional() financialSeeder?: FinancialSeederService,
    @Optional() securitySeeder?: SecuritySeederService,
    @Optional() settingsSeeder?: SettingsSeederService,
    @Optional() cmsWorkspaceSeeder?: CmsWorkspaceSeederService,
    @Optional() specialtySeeder?: SpecialtyClinicalSeederService,
  ) {
    this.clinicalSeeder = clinicalSeeder || new ClinicalSeederService();
    this.operationalSeeder = operationalSeeder || new OperationalSeederService();
    this.diagnosticsPharmacySeeder = diagnosticsPharmacySeeder || new DiagnosticsPharmacySeederService();
    this.financialSeeder = financialSeeder || new FinancialSeederService();
    this.securitySeeder = securitySeeder || new SecuritySeederService();
    this.settingsSeeder = settingsSeeder || new SettingsSeederService();
    this.cmsWorkspaceSeeder = cmsWorkspaceSeeder || new CmsWorkspaceSeederService();
    this.specialtySeeder = specialtySeeder || new SpecialtyClinicalSeederService();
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

      // 2. Seed Default Roles & Permissions (canonical 3-part domain:resource:action + system core)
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
          ('role_patient', 'Patient', 'Self-service patient portal user', true, 'system'),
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
          ('role_org_admin', 'regional:*', 'system'),
          ('role_org_admin', 'settings:*', 'system'),
          ('role_org_admin', 'branding:*', 'system'),
          ('role_org_admin', 'localization:*', 'system'),
          ('role_org_admin', 'backup:*', 'system'),
          ('role_org_admin', 'accounting:*', 'system'),
          ('role_org_admin', 'notifications:*', 'system'),
          ('role_org_admin', 'iam:*', 'system'),
          ('role_org_admin', 'metadata:*', 'system'),
          ('role_org_admin', 'primitives:*', 'system'),
          ('role_doctor', 'clinic:dashboard:read', 'system'),
          ('role_doctor', 'clinic:patients:*', 'system'),
          ('role_doctor', 'clinic:appointments:*', 'system'),
          ('role_doctor', 'clinic:queue:read', 'system'),
          ('role_doctor', 'clinic:practitioners:read', 'system'),
          ('role_doctor', 'clinic:encounters:*', 'system'),
          ('role_doctor', 'clinic:ehr:read', 'system'),
          ('role_doctor', 'clinic:vitals:*', 'system'),
          ('role_doctor', 'clinic:diagnoses:*', 'system'),
          ('role_doctor', 'clinic:prescriptions:*', 'system'),
          ('role_doctor', 'clinic:lab:read', 'system'),
          ('role_doctor', 'clinic:lab:write', 'system'),
          ('role_doctor', 'clinic:radiology:*', 'system'),
          ('role_doctor', 'clinic:procedures:read', 'system'),
          ('role_doctor', 'clinic:telehealth:*', 'system'),
          ('role_doctor', 'clinic:documents:*', 'system'),
          ('role_doctor', 'clinic:forms:*', 'system'),
          ('role_doctor', 'clinic:followup:write', 'system'),
          ('role_doctor', 'clinic:consents:*', 'system'),
          ('role_doctor', 'clinic:terminology:read', 'system'),
          ('role_doctor', 'clinic:doctor-portal:*', 'system'),
          ('role_doctor', 'clinic:packages:read', 'system'),
          ('role_doctor', 'clinic:branches:read', 'system'),
          ('role_doctor', 'metadata:read', 'system'),
          ('role_doctor', 'primitives:read', 'system'),
          ('role_doctor', 'notifications:read', 'system'),
          ('role_doctor', 'notifications:send', 'system'),
          ('role_doctor', 'settings:read', 'system'),
          ('role_doctor', 'settings:write', 'system'),
          ('role_doctor', 'clinic:finance:read', 'system'),
          ('role_doctor', 'clinic:staff:read', 'system'),
          ('role_doctor', 'iam:me:read', 'system'),
          ('role_doctor', 'iam:self:*', 'system'),
          ('role_nurse', 'clinic:dashboard:read', 'system'),
          ('role_nurse', 'clinic:patients:*', 'system'),
          ('role_nurse', 'clinic:appointments:read', 'system'),
          ('role_nurse', 'clinic:queue:*', 'system'),
          ('role_nurse', 'clinic:encounters:read', 'system'),
          ('role_nurse', 'clinic:ehr:read', 'system'),
          ('role_nurse', 'clinic:vitals:*', 'system'),
          ('role_nurse', 'clinic:lab:read', 'system'),
          ('role_nurse', 'clinic:forms:*', 'system'),
          ('role_nurse', 'clinic:documents:*', 'system'),
          ('role_nurse', 'clinic:consents:read', 'system'),
          ('role_nurse', 'clinic:branches:read', 'system'),
          ('role_nurse', 'notifications:read', 'system'),
          ('role_nurse', 'settings:read', 'system'),
          ('role_nurse', 'settings:write', 'system'),
          ('role_nurse', 'metadata:read', 'system'),
          ('role_nurse', 'primitives:read', 'system'),
          ('role_nurse', 'iam:me:read', 'system'),
          ('role_nurse', 'iam:self:*', 'system'),
          ('role_receptionist', 'clinic:dashboard:read', 'system'),
          ('role_receptionist', 'clinic:patients:*', 'system'),
          ('role_receptionist', 'clinic:appointments:*', 'system'),
          ('role_receptionist', 'clinic:queue:*', 'system'),
          ('role_receptionist', 'clinic:practitioners:read', 'system'),
          ('role_receptionist', 'clinic:invoices:*', 'system'),
          ('role_receptionist', 'clinic:finance:read', 'system'),
          ('role_receptionist', 'clinic:tariffs:read', 'system'),
          ('role_receptionist', 'clinic:packages:*', 'system'),
          ('role_receptionist', 'clinic:notifications:write', 'system'),
          ('role_receptionist', 'notifications:read', 'system'),
          ('role_receptionist', 'settings:read', 'system'),
          ('role_receptionist', 'settings:write', 'system'),
          ('role_receptionist', 'clinic:consents:*', 'system'),
          ('role_receptionist', 'clinic:branches:read', 'system'),
          ('role_receptionist', 'metadata:read', 'system'),
          ('role_receptionist', 'primitives:read', 'system'),
          ('role_receptionist', 'iam:me:read', 'system'),
          ('role_receptionist', 'iam:self:*', 'system'),
          ('role_pharmacist', 'clinic:dashboard:read', 'system'),
          ('role_pharmacist', 'clinic:pharmacy:*', 'system'),
          ('role_pharmacist', 'clinic:prescriptions:read', 'system'),
          ('role_pharmacist', 'clinic:patients:read', 'system'),
          ('role_pharmacist', 'clinic:branches:read', 'system'),
          ('role_pharmacist', 'notifications:read', 'system'),
          ('role_pharmacist', 'settings:read', 'system'),
          ('role_pharmacist', 'settings:write', 'system'),
          ('role_pharmacist', 'iam:me:read', 'system'),
          ('role_pharmacist', 'iam:self:*', 'system'),
          ('role_lab_tech', 'clinic:dashboard:read', 'system'),
          ('role_lab_tech', 'clinic:lab:*', 'system'),
          ('role_lab_tech', 'clinic:radiology:*', 'system'),
          ('role_lab_tech', 'clinic:patients:read', 'system'),
          ('role_lab_tech', 'clinic:documents:*', 'system'),
          ('role_lab_tech', 'clinic:branches:read', 'system'),
          ('role_lab_tech', 'notifications:read', 'system'),
          ('role_lab_tech', 'iam:me:read', 'system'),
          ('role_lab_tech', 'iam:self:*', 'system'),
          ('role_patient', 'clinic:portal:*', 'system'),
          ('role_patient', 'clinic:appointments:read', 'system'),
          ('role_patient', 'clinic:telehealth:*', 'system'),
          ('role_patient', 'clinic:documents:read', 'system'),
          ('role_patient', 'clinic:consents:*', 'system'),
          ('role_patient', 'clinic:packages:read', 'system'),
          ('role_patient', 'notifications:read', 'system'),
          ('role_patient', 'iam:me:read', 'system'),
          ('role_patient', 'iam:self:*', 'system'),
          ('role_member', 'users:read', 'system'),
          ('role_member', 'tenancy:read', 'system'),
          ('role_member', 'iam:me:read', 'system'),
          ('role_member', 'iam:self:*', 'system')
        ON CONFLICT (role_id, permission) DO NOTHING;
      `);

      const allowDemoSeed =
        process.env.NODE_ENV !== 'production' || process.env.ALLOW_DEMO_SEED === 'true';

      if (allowDemoSeed) {
        // 3. Seed Default System and Clinical Users (non-production demo fixture accounts)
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
          ON CONFLICT (tenant_id, email) DO UPDATE SET password_hash = EXCLUDED.password_hash, active_tenant_id = 'system', metadata = EXCLUDED.metadata;
        `, [passwordHash]);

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
      } else {
        this.logger.warn('[DatabaseSeeder] Production mode detected — skipped demo account seeding.');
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
          '{"primaryColor":"#2563eb","secondaryColor":"#475569","accentColor":"#f59e0b","backgroundColor":"#ffffff","textColor":"#0f172a","borderRadius":"0.375rem","fontFamily":"Inter, sans-serif"}'::jsonb,
          '{"appTitle":"Elovira Clinic Management","copyrightNotice":"© 2026 Elovira Healthcare. All rights reserved."}'::jsonb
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
