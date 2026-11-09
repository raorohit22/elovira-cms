/**
 * @fileoverview Standalone PostgreSQL Database Seeder CLI Runner
 * @description
 * Provisions baseline system records into PostgreSQL:
 * - Default 'system' and 'tenant_apollo' organization partitions
 * - Core CMS RBAC roles (SuperAdmin, Admin, Physician, Nurse, Pharmacist, LabTechnician, Receptionist, BillingClerk)
 * - Default Administrator user credentials (bcrypt hash)
 * - Atomic sequential numbering series counters (MRN, APT, ENC, INV, LAB, RX, TOKEN)
 * - Standard consultation and procedure tariff rate cards
 *
 * Usage: pnpm run db:seed
 */

import { Pool } from 'pg';
import * as bcrypt from 'bcryptjs';
import * as dotenv from 'dotenv';

dotenv.config();

export async function seed(pool: Pool): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // Bypass Row-Level Security during administrative system provisioning
    await client.query("SET LOCAL app.bypass_rls = 'on';");

    console.log('[SEED] 1. Seeding Default Tenants...');
    await client.query(`
      INSERT INTO tenants (id, name, slug, plan, currency, timezone, is_active)
      VALUES 
        ('system', 'Elovira System Master', 'system', 'enterprise', 'INR', 'Asia/Kolkata', true),
        ('tenant_apollo', 'Apollo Clinic Network', 'apollo-clinic', 'enterprise', 'INR', 'Asia/Kolkata', true)
      ON CONFLICT (id) DO NOTHING;
    `);

    console.log('[SEED] 2. Seeding Default Clinic Branch...');
    await client.query(`
      INSERT INTO cln_branches (id, tenant_id, name, code, phone, email, is_active)
      VALUES 
        ('branch_main', 'tenant_apollo', 'Main Flagship Clinic', 'MAIN-01', '+91 98765 43210', 'contact@apollo-clinic.com', true)
      ON CONFLICT (id) DO NOTHING;
    `);

    console.log('[SEED] 3. Seeding CMS RBAC Roles...');
    await client.query(`
      INSERT INTO roles (id, tenant_id, name, description, is_system)
      VALUES 
        ('role_superadmin', 'system', 'SuperAdmin', 'Unrestricted administrative access across all system resources', true),
        ('role_clinic_admin', 'tenant_apollo', 'Admin', 'Clinic Administrator with full organizational privileges', true),
        ('role_physician', 'tenant_apollo', 'Physician', 'Licensed medical doctor / specialist clinician', true),
        ('role_nurse', 'tenant_apollo', 'Nurse', 'Clinical triage nurse and vital monitoring staff', true),
        ('role_pharmacist', 'tenant_apollo', 'Pharmacist', 'Pharmacy dispensary manager and stock controller', true),
        ('role_lab_tech', 'tenant_apollo', 'LabTechnician', 'Laboratory diagnostics operator', true),
        ('role_receptionist', 'tenant_apollo', 'Receptionist', 'Front desk registration and queue coordinator', true),
        ('role_billing_clerk', 'tenant_apollo', 'BillingClerk', 'Cashier and patient financial billing clerk', true)
      ON CONFLICT (id) DO NOTHING;
    `);

    console.log('[SEED] 4. Seeding Granular Role Permissions...');
    await client.query(`
      INSERT INTO role_permissions (tenant_id, role_id, permission)
      VALUES 
        -- SuperAdmin Wildcard
        ('system', 'role_superadmin', '*'),
        -- Clinic Admin
        ('tenant_apollo', 'role_clinic_admin', 'patients:*'),
        ('tenant_apollo', 'role_clinic_admin', 'appointments:*'),
        ('tenant_apollo', 'role_clinic_admin', 'clinical:*'),
        ('tenant_apollo', 'role_clinic_admin', 'pharmacy:*'),
        ('tenant_apollo', 'role_clinic_admin', 'billing:*'),
        ('tenant_apollo', 'role_clinic_admin', 'users:*'),
        ('tenant_apollo', 'role_clinic_admin', 'reports:*'),
        -- Physician
        ('tenant_apollo', 'role_physician', 'patients:read'),
        ('tenant_apollo', 'role_physician', 'appointments:read'),
        ('tenant_apollo', 'role_physician', 'appointments:update'),
        ('tenant_apollo', 'role_physician', 'clinical:*'),
        ('tenant_apollo', 'role_physician', 'pharmacy:read'),
        -- Nurse
        ('tenant_apollo', 'role_nurse', 'patients:read'),
        ('tenant_apollo', 'role_nurse', 'appointments:read'),
        ('tenant_apollo', 'role_nurse', 'clinical:vitals:write'),
        ('tenant_apollo', 'role_nurse', 'clinical:queue:write'),
        -- Pharmacist
        ('tenant_apollo', 'role_pharmacist', 'pharmacy:*'),
        ('tenant_apollo', 'role_pharmacist', 'patients:read'),
        ('tenant_apollo', 'role_pharmacist', 'clinical:prescriptions:read'),
        -- Receptionist
        ('tenant_apollo', 'role_receptionist', 'patients:*'),
        ('tenant_apollo', 'role_receptionist', 'appointments:*'),
        ('tenant_apollo', 'role_receptionist', 'clinical:queue:*'),
        -- Billing Clerk
        ('tenant_apollo', 'role_billing_clerk', 'billing:*'),
        ('tenant_apollo', 'role_billing_clerk', 'patients:read')
      ON CONFLICT DO NOTHING;
    `);

    console.log('[SEED] 5. Seeding Default Administrator Account...');
    const defaultPasswordHash = await bcrypt.hash('Elovira@Admin2026!', 10);
    await client.query(
      `
      INSERT INTO users (id, tenant_id, email, password_hash, first_name, last_name, phone, is_active)
      VALUES 
        ('usr_admin_system', 'system', 'admin@elovira.health', $1, 'System', 'Administrator', '+91 99999 00000', true),
        ('usr_admin_apollo', 'tenant_apollo', 'admin@apollo-clinic.com', $1, 'Apollo', 'Admin', '+91 98765 00001', true)
      ON CONFLICT (id) DO NOTHING;
    `,
      [defaultPasswordHash],
    );

    await client.query(`
      INSERT INTO user_roles (tenant_id, user_id, role_id)
      VALUES 
        ('system', 'usr_admin_system', 'role_superadmin'),
        ('tenant_apollo', 'usr_admin_apollo', 'role_clinic_admin')
      ON CONFLICT DO NOTHING;
    `);

    console.log('[SEED] 6. Seeding Atomic Numbering Series...');
    await client.query(`
      INSERT INTO numbering_series (tenant_id, series_key, prefix, current_value, padding)
      VALUES 
        ('tenant_apollo', 'MRN', 'MRN-2026-', 100, 5),
        ('tenant_apollo', 'APT', 'APT-2026-', 500, 5),
        ('tenant_apollo', 'ENC', 'ENC-2026-', 1000, 5),
        ('tenant_apollo', 'INV', 'INV-2026-', 2000, 5),
        ('tenant_apollo', 'RX', 'RX-2026-', 3000, 5),
        ('tenant_apollo', 'LAB', 'LAB-2026-', 4000, 5),
        ('tenant_apollo', 'TOKEN', 'OPD-', 10, 3)
      ON CONFLICT (tenant_id, series_key) DO NOTHING;
    `);

    console.log('[SEED] 7. Seeding Standard Clinic Tariff Rate Cards...');
    await client.query(`
      INSERT INTO cln_tariffs (id, tenant_id, code, name, category, standard_rate, tax_percentage, is_active)
      VALUES 
        ('trf_gen_consult', 'tenant_apollo', 'GEN-CON', 'General Physician Consultation', 'CONSULTATION', 500.00, 0.00, true),
        ('trf_spc_consult', 'tenant_apollo', 'SPEC-CON', 'Specialist Doctor Consultation', 'CONSULTATION', 1000.00, 0.00, true),
        ('trf_followup', 'tenant_apollo', 'FOL-CON', 'Follow-up Consultation (Within 7 Days)', 'CONSULTATION', 250.00, 0.00, true),
        ('trf_ecg', 'tenant_apollo', 'PROC-ECG', '12-Lead Electrocardiogram (ECG)', 'PROCEDURE', 450.00, 5.00, true),
        ('trf_nebulization', 'tenant_apollo', 'PROC-NEB', 'Nebulization Therapy', 'PROCEDURE', 200.00, 5.00, true),
        ('trf_blood_sugar', 'tenant_apollo', 'LAB-RBS', 'Random Blood Sugar (Glucometer)', 'INVESTIGATION', 80.00, 0.00, true)
      ON CONFLICT (id) DO NOTHING;
    `);

    await client.query('COMMIT');
    console.log('[SEED] Baseline clinic provisioning completed successfully!');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('[SEED] Error during database seeding. Rolled back transaction:', error);
    throw error;
  } finally {
    client.release();
  }
}

async function main() {
  const databaseUrl =
    process.env.DATABASE_URL ||
    'postgresql://postgres:postgres@localhost:5432/elovira_core?sslmode=disable';

  console.log(`[CLI] Connecting to PostgreSQL at: ${databaseUrl.replace(/:[^:@]+@/, ':***@')}`);

  const pool = new Pool({
    connectionString: databaseUrl,
    connectionTimeoutMillis: 5000,
  });

  try {
    await seed(pool);
  } catch (err) {
    process.exit(1);
  } finally {
    await pool.end();
  }
}

if (require.main === module) {
  main();
}
