/**
 * @fileoverview Financial Accounting, Ledger & Insurance Claims Master Data Seeder
 * @module infrastructure/database/financial-seeder.service
 * @description
 * Seeds financial accounting, payments, and insurance claims entities:
 * - Patient invoice payment receipts across tender types (Cash, Credit Card, Debit Card)
 * - Third-Party Administrator (TPA) pre-authorizations
 * - Clinical insurance claims with adjudication statuses and claim control numbers
 * - Additional clinical invoices for multi-year financial statements
 *
 * @enterprise-standard Clean Architecture / Database Seeder Standard
 */

import { Injectable, Logger } from '@nestjs/common';
import { PoolClient } from 'pg';

@Injectable()
export class FinancialSeederService {
  private readonly logger = new Logger(FinancialSeederService.name);

  /**
   * Seeds all financial payments, TPA pre-authorizations, and insurance claims.
   *
   * @param client - Active PostgreSQL client transaction.
   * @param tenantId - Scoped tenant identifier (defaults to 'system').
   */
  async seedFinancialData(client: PoolClient, tenantId = 'system'): Promise<void> {
    this.logger.log(`[FinancialSeeder] Seeding financial & insurance dataset for tenant '${tenantId}'...`);

    // 1. Patient Invoice Payments (cln_invoice_payments)
    await client.query(`
      INSERT INTO cln_invoice_payments (
        id, tenant_id, invoice_id, payment_number, payment_method,
        amount, payment_date, transaction_reference, receipt_number, notes
      )
      VALUES
        ('pay_001', $1, 'inv_001', 'PAY-2026-0001', 'CREDIT_CARD', 195.0000,
         CURRENT_TIMESTAMP - INTERVAL '5 days', 'TXN_AUTH_998124', 'RCPT-2026-0001', 'Settled via Visa Credit Card'),
        ('pay_002', $1, 'inv_003', 'PAY-2026-0002', 'CASH', 70.0000,
         CURRENT_TIMESTAMP - INTERVAL '3 days', 'CSH_REF_88190', 'RCPT-2026-0002', 'Co-payment collected at front desk'),
        ('pay_003', $1, 'inv_001', 'PAY-2026-0003', 'DEBIT_CARD', 250.0000,
         CURRENT_TIMESTAMP - INTERVAL '2 days', 'TXN_DEB_334190', 'RCPT-2026-0003', 'Pathology diagnostics panel fee'),
        ('pay_004', $1, 'inv_002', 'PAY-2026-0004', 'UPI', 120.0000,
         CURRENT_TIMESTAMP - INTERVAL '1 day', 'UPI_RR_771890', 'RCPT-2026-0004', 'Pharmacy prescription copay'),
        ('pay_005', $1, 'inv_003', 'PAY-2026-0005', 'CASH', 350.0000,
         CURRENT_TIMESTAMP - INTERVAL '12 hours', 'CSH_REF_99182', 'RCPT-2026-0005', 'Emergency room observation deposit'),
        ('pay_006', $1, 'inv_001', 'PAY-2026-0006', 'CREDIT_CARD', 500.0000,
         CURRENT_TIMESTAMP - INTERVAL '4 hours', 'TXN_AUTH_442190', 'RCPT-2026-0006', 'Cardiology Doppler package settlement')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    // 2. TPA Pre-Authorizations (his_tpa_pre_authorizations)
    await client.query(`
      INSERT INTO his_tpa_pre_authorizations (
        id, tenant_id, patient_id, policy_number, insurer_name, tpa_provider,
        sum_insured, estimated_cost, requested_amount, approved_amount, co_pay_percent,
        deductible_amount, status, clinical_notes
      )
      VALUES
        ('pre_001', $1, 'pat_eleanor_vance', 'POL-448210', 'BlueShield Health', 'MediAssist TPA',
         50000.00, 1500.00, 1240.00, 1240.00, 10.00, 100.00, 'APPROVED', 'Acute coronary syndrome workup and admission'),
        ('pre_002', $1, 'pat_james_wilson', 'POL-772911', 'MediCare Plus', 'Vidal Health TPA',
         75000.00, 3200.00, 2850.00, 2850.00, 15.00, 200.00, 'APPROVED', 'Type-2 diabetic ketoacidosis stabilization'),
        ('pre_003', $1, 'pat_sophia_martinez', 'POL-110293', 'SecureLife Insurance', 'Heritage Health TPA',
         30000.00, 1100.00, 890.00, 0.00, 0.00, 50.00, 'IN_REVIEW', 'Emergency observation and CT scanning'),
        ('pre_004', $1, 'pat_david_kim', 'POL-993812', 'BlueShield Health', 'MediAssist TPA',
         100000.00, 4500.00, 4100.00, 4100.00, 10.00, 150.00, 'APPROVED', 'Laparoscopic appendectomy clinical episode'),
        ('pre_005', $1, 'pat_aisha_khan', 'POL-556128', 'SecureLife Insurance', 'Heritage Health TPA',
         40000.00, 2000.00, 1650.00, 0.00, 20.00, 100.00, 'REJECTED', 'Outpatient cosmetic dermatology treatment')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    // 3. Clinical Insurance Claims (his_insurance_claims)
    await client.query(`
      INSERT INTO his_insurance_claims (
        id, tenant_id, pre_auth_id, invoice_id, patient_id, tpa_provider,
        claim_control_number, total_claimed_amount, adjudicated_amount, disallowed_amount,
        co_pay_deduction, settlement_status, denial_reason_code
      )
      VALUES
        ('clm_001', $1, 'pre_001', 'inv_001', 'pat_eleanor_vance', 'BlueShield Health',
         'CLM-9001', 1240.00, 1116.00, 0.00, 124.00, 'Approved', 'NONE'),
        ('clm_002', $1, 'pre_002', 'inv_002', 'pat_james_wilson', 'MediCare Plus',
         'CLM-9002', 2850.00, 2422.50, 0.00, 427.50, 'Approved', 'NONE'),
        ('clm_003', $1, 'pre_003', 'inv_003', 'pat_sophia_martinez', 'SecureLife Insurance',
         'CLM-9003', 890.00, 0.00, 0.00, 0.00, 'Under Review', 'NONE'),
        ('clm_004', $1, 'pre_004', 'inv_001', 'pat_david_kim', 'BlueShield Health',
         'CLM-9004', 4100.00, 0.00, 0.00, 0.00, 'Submitted', 'NONE'),
        ('clm_005', $1, 'pre_005', 'inv_002', 'pat_aisha_khan', 'SecureLife Insurance',
         'CLM-9005', 1650.00, 0.00, 1650.00, 0.00, 'Rejected', 'NON_COVERED_PROCEDURE')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    // 4. Outpatient Income Ledger Records (cln_income_records)
    await client.query(`
      INSERT INTO cln_income_records (
        id, tenant_id, income_name, category, amount, income_date,
        payer_id, payer_name, payer_email, payment_method, status, notes
      )
      VALUES
        ('inc_001', $1, 'Cardiology Specialist Consultation', 'Consultation', 195.00, CURRENT_DATE - INTERVAL '5 days', 'pat_eleanor_vance', 'Eleanor Vance', 'patient@elovira.dev', 'Credit Card', 'Received', 'Follow-up cardiology & lipid panel fee'),
        ('inc_002', $1, 'Glycated Hemoglobin (HbA1c) Assay', 'Laboratory', 155.00, CURRENT_DATE - INTERVAL '3 days', 'pat_james_wilson', 'James Wilson', 'james.wilson@elovira.dev', 'Debit Card', 'Pending', 'Outpatient metabolic workup'),
        ('inc_003', $1, 'Executive Heart Wellness Bundle', 'Service Package', 350.00, CURRENT_DATE - INTERVAL '2 days', 'pat_david_kim', 'David Kim', 'david.kim@elovira.dev', 'UPI', 'Received', 'Preventive cardiovascular wellness enrollment'),
        ('inc_004', $1, 'Lumbar Spine Multi-planar MRI', 'Radiology', 480.00, CURRENT_DATE - INTERVAL '1 day', 'pat_aisha_khan', 'Aisha Khan', 'aisha.khan@elovira.dev', 'Bank Transfer', 'Received', 'MRI lumbar imaging interpretation settled'),
        ('inc_005', $1, 'Dermatology Telehealth Session', 'Teleconsultation', 140.00, CURRENT_DATE, 'pat_sophia_martinez', 'Sophia Martinez', 'sophia.m@elovira.dev', 'Credit Card', 'Received', 'Virtual video follow-up co-payment')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    this.logger.log(`[FinancialSeeder] Successfully seeded payments, pre-authorizations, claims, and income records.`);
  }
}
