/**
 * @fileoverview Clinic Income & Insurance Claims CRUD Repository
 * @module apps/clinic/modules/16-billing/income-claims.repository
 */

import { Injectable, NotFoundException } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../../../infrastructure/database/database.service';

export interface IncomeRecordDto {
  incomeName: string;
  category?: string;
  amount: number;
  date?: string;
  payerId?: string;
  payerName: string;
  payerEmail?: string;
  payerAvatar?: string;
  paymentMethod?: string;
  status?: string;
  notes?: string;
}

export interface CreateInsuranceClaimDto {
  patientId?: string;
  patientName?: string;
  insurer: string;
  policyNumber: string;
  relatedInvoiceId?: string;
  amount: number;
  diagnosis?: string;
}

@Injectable()
export class IncomeClaimsRepository {
  constructor(private readonly dbService: DatabaseService) {}

  async listIncomeRecords(tenantId: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, income_name AS "incomeName", category, amount::float AS amount,
              TO_CHAR(income_date, 'DD Mon YYYY') AS date, TO_CHAR(income_date, 'YYYY-MM-DD') AS "isoDate",
              payer_id AS "payerId", payer_name AS "payerName", payer_email AS "payerEmail",
              payer_avatar AS "payerAvatar", payment_method AS "paymentMethod", status, notes
       FROM cln_income_records WHERE tenant_id = $1 ORDER BY income_date DESC, created_at DESC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async createIncomeRecord(tenantId: string, dto: IncomeRecordDto) {
    const id = `inc_${crypto.randomBytes(6).toString('hex')}`;
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO cln_income_records (
         id, tenant_id, income_name, category, amount, income_date,
         payer_id, payer_name, payer_email, payer_avatar, payment_method, status, notes
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
       RETURNING id, income_name AS "incomeName", category, amount::float AS amount,
                 TO_CHAR(income_date, 'DD Mon YYYY') AS date, payer_id AS "payerId",
                 payer_name AS "payerName", payer_email AS "payerEmail", payer_avatar AS "payerAvatar",
                 payment_method AS "paymentMethod", status, notes`,
      [
        id, tenantId, dto.incomeName.trim(), dto.category || 'Consultation', Number(dto.amount || 0),
        dto.date || new Date().toISOString().slice(0, 10), dto.payerId || null, dto.payerName.trim(),
        dto.payerEmail || null, dto.payerAvatar || null, dto.paymentMethod || 'Credit Card',
        dto.status || 'Received', dto.notes || null,
      ],
      tenantId,
    );
    return res.rows[0];
  }

  async updateIncomeRecord(tenantId: string, id: string, dto: Partial<IncomeRecordDto>) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE cln_income_records
       SET income_name = COALESCE($1, income_name), category = COALESCE($2, category),
           amount = COALESCE($3, amount), income_date = COALESCE($4, income_date),
           payer_id = COALESCE($5, payer_id), payer_name = COALESCE($6, payer_name),
           payer_email = COALESCE($7, payer_email), payment_method = COALESCE($8, payment_method),
           status = COALESCE($9, status), notes = COALESCE($10, notes), updated_at = NOW()
       WHERE tenant_id = $11 AND id = $12
       RETURNING id, income_name AS "incomeName", category, amount::float AS amount,
                 TO_CHAR(income_date, 'DD Mon YYYY') AS date, payer_id AS "payerId",
                 payer_name AS "payerName", payer_email AS "payerEmail", payer_avatar AS "payerAvatar",
                 payment_method AS "paymentMethod", status, notes`,
      [
        dto.incomeName ?? null, dto.category ?? null, dto.amount ?? null, dto.date ?? null,
        dto.payerId ?? null, dto.payerName ?? null, dto.payerEmail ?? null, dto.paymentMethod ?? null,
        dto.status ?? null, dto.notes ?? null, tenantId, id,
      ],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Income record '${id}' not found`);
    return res.rows[0];
  }

  async deleteIncomeRecord(tenantId: string, id: string) {
    await this.dbService.query(`DELETE FROM cln_income_records WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }

  async createInsuranceClaim(tenantId: string, dto: CreateInsuranceClaimDto) {
    const patientRes = await this.dbService.query<{ id: string }>(
      `SELECT id FROM cln_patients WHERE tenant_id = $1 AND ($2::text IS NULL OR id = $2) LIMIT 1`,
      [tenantId, dto.patientId || null],
      tenantId,
    );
    const patientId = patientRes.rows[0]?.id || 'pat_eleanor_vance';

    const invRes = await this.dbService.query<{ id: string }>(
      `SELECT id FROM cln_invoices WHERE tenant_id = $1 AND ($2::text IS NULL OR id = $2) LIMIT 1`,
      [tenantId, dto.relatedInvoiceId || null],
      tenantId,
    );
    const invoiceId = invRes.rows[0]?.id || 'inv_001';

    const preId = `pre_${crypto.randomBytes(6).toString('hex')}`;
    const claimId = `clm_${crypto.randomBytes(6).toString('hex')}`;
    const claimCtrl = `CLM-${Date.now().toString().slice(-5)}`;
    const amt = Number(dto.amount || 0);

    await this.dbService.query(
      `INSERT INTO his_tpa_pre_authorizations (
         id, tenant_id, patient_id, policy_number, insurer_name, tpa_provider,
         sum_insured, estimated_cost, requested_amount, approved_amount, co_pay_percent, deductible_amount, status, clinical_notes
       ) VALUES ($1, $2, $3, $4, $5, $5, 50000.00, $6, $6, 0.00, 10.00, 100.00, 'IN_REVIEW', $7)`,
      [preId, tenantId, patientId, dto.policyNumber.trim(), dto.insurer.trim(), amt, dto.diagnosis || 'Clinical claim submission'],
      tenantId,
    );

    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO his_insurance_claims (
         id, tenant_id, pre_auth_id, invoice_id, patient_id, tpa_provider,
         claim_control_number, total_claimed_amount, adjudicated_amount, disallowed_amount,
         co_pay_deduction, settlement_status, denial_reason_code
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 0.00, 0.00, 0.00, 'Submitted', 'NONE')
       RETURNING *`,
      [claimId, tenantId, preId, invoiceId, patientId, dto.insurer.trim(), claimCtrl, amt],
      tenantId,
    );
    return res.rows[0];
  }

  async updateInsuranceClaimStatus(tenantId: string, id: string, status: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE his_insurance_claims SET settlement_status = $1, updated_at = NOW() WHERE tenant_id = $2 AND id = $3 RETURNING *`,
      [status, tenantId, id],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Claim '${id}' not found`);
    return res.rows[0];
  }
}
