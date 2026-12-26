/**
 * @fileoverview Normalized Financial & Service Masters Repository
 * @module modules/masters/providers/financial-service-masters.repository
 * @description
 * Replaces `system_settings` JSON blobs cleanly with relational PostgreSQL CRUD
 * for Payment Methods, Expense Categories, Insurance Providers, and Cancellation Reasons.
 */

import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import * as crypto from 'crypto';
import type {
  CancellationReasonMasterItem,
  ExpenseCategoryMasterItem,
  InsuranceProviderItem,
  MasterLifecycleStatus,
  PaymentMethodMasterItem,
} from '@elovira/contracts';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import type {
  UpsertCancellationReasonDto,
  UpsertExpenseCategoryDto,
  UpsertInsuranceProviderDto,
  UpsertPaymentMethodDto,
} from '../dto/masters.dto';
import { MastersCountsAndGuardsRepository } from './masters-counts-and-guards.repository';

function slugCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '');
}

@Injectable()
export class FinancialServiceMastersRepository {
  constructor(
    private readonly dbService: DatabaseService,
    private readonly guards: MastersCountsAndGuardsRepository,
  ) {}

  isDatabaseAvailable(): boolean {
    return Boolean(this.dbService?.getPool?.());
  }

  async listPaymentMethods(tenantId: string): Promise<PaymentMethodMasterItem[]> {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, code, name, method_type AS "methodType", requires_reference AS "requiresReference",
              is_system AS "isSystem", description, status, is_active AS "isActive",
              TO_CHAR(created_at, 'DD Mon YYYY') AS "createdOn"
       FROM cln_payment_methods WHERE tenant_id = $1 ORDER BY name ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows as unknown as PaymentMethodMasterItem[];
  }

  async upsertPaymentMethod(tenantId: string, dto: UpsertPaymentMethodDto, existingId?: string): Promise<PaymentMethodMasterItem> {
    const code = slugCode(dto.code || dto.name);
    const name = dto.name.trim();
    const dup = await this.dbService.query<{ id: string }>(
      `SELECT id FROM cln_payment_methods WHERE tenant_id = $1 AND (UPPER(code) = $2 OR LOWER(name) = LOWER($3)) AND id <> COALESCE($4, '') LIMIT 1`,
      [tenantId, code, name, existingId || ''],
      tenantId,
    );
    if (dup.rows[0]) throw new ConflictException(`Payment method '${name}' already exists`);

    const id = existingId || `pm_${crypto.randomBytes(6).toString('hex')}`;
    const status: MasterLifecycleStatus = dto.status || 'Active';
    const isActive = status === 'Active';
    const res = await this.dbService.query<Record<string, unknown>>(
      existingId
        ? `UPDATE cln_payment_methods SET code = $1, name = $2, method_type = $3, requires_reference = $4,
           description = $5, status = $6, is_active = $7, updated_at = NOW()
           WHERE tenant_id = $8 AND id = $9
           RETURNING id, code, name, method_type AS "methodType", requires_reference AS "requiresReference", is_system AS "isSystem", description, status, is_active AS "isActive", TO_CHAR(created_at, 'DD Mon YYYY') AS "createdOn"`
        : `INSERT INTO cln_payment_methods (id, tenant_id, code, name, method_type, requires_reference, description, status, is_active)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
           RETURNING id, code, name, method_type AS "methodType", requires_reference AS "requiresReference", is_system AS "isSystem", description, status, is_active AS "isActive", TO_CHAR(created_at, 'DD Mon YYYY') AS "createdOn"`,
      existingId
        ? [code, name, dto.methodType || 'GENERAL', Boolean(dto.requiresReference), dto.description || null, status, isActive, tenantId, existingId]
        : [id, tenantId, code, name, dto.methodType || 'GENERAL', Boolean(dto.requiresReference), dto.description || null, status, isActive],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Payment method '${existingId}' not found`);
    return res.rows[0] as unknown as PaymentMethodMasterItem;
  }

  async deletePaymentMethod(tenantId: string, id: string) {
    const cur = await this.dbService.query<{ name: string; code: string; is_system: boolean }>(
      `SELECT name, code, is_system FROM cln_payment_methods WHERE tenant_id = $1 AND id = $2`,
      [tenantId, id],
      tenantId,
    );
    if (!cur.rows[0]) throw new NotFoundException(`Payment method '${id}' not found`);
    if (cur.rows[0].is_system) {
      throw new ConflictException(`System payment method '${cur.rows[0].name}' cannot be deleted. Deactivate it instead.`);
    }
    const used = await this.dbService.query<{ cnt: string }>(
      `SELECT COUNT(*)::text AS cnt FROM cln_invoice_payments WHERE tenant_id = $1 AND LOWER(payment_method) IN (LOWER($2), LOWER($3))`,
      [tenantId, cur.rows[0].name, cur.rows[0].code],
      tenantId,
    );
    if (Number(used.rows[0]?.cnt || 0) > 0) {
      throw new ConflictException(`Payment method '${cur.rows[0].name}' is linked to invoice settlements. Deactivate it instead.`);
    }
    return this.guards.safeDeleteByTenant(tenantId, 'cln_payment_methods', id, 'Payment Method');
  }

  async listExpenseCategories(tenantId: string): Promise<ExpenseCategoryMasterItem[]> {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, code, name, description, gl_account_code AS "glAccountCode", status, is_active AS "isActive"
       FROM cln_expense_categories WHERE tenant_id = $1 ORDER BY name ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows as unknown as ExpenseCategoryMasterItem[];
  }

  async upsertExpenseCategory(tenantId: string, dto: UpsertExpenseCategoryDto, existingId?: string): Promise<ExpenseCategoryMasterItem> {
    const code = slugCode(dto.code || dto.name);
    const name = dto.name.trim();
    const dup = await this.dbService.query<{ id: string }>(
      `SELECT id FROM cln_expense_categories WHERE tenant_id = $1 AND (UPPER(code) = $2 OR LOWER(name) = LOWER($3)) AND id <> COALESCE($4, '') LIMIT 1`,
      [tenantId, code, name, existingId || ''],
      tenantId,
    );
    if (dup.rows[0]) throw new ConflictException(`Expense category '${name}' already exists`);

    const id = existingId || `expcat_${crypto.randomBytes(6).toString('hex')}`;
    const status: MasterLifecycleStatus = dto.status || 'Active';
    const isActive = status === 'Active';
    const res = await this.dbService.query<Record<string, unknown>>(
      existingId
        ? `UPDATE cln_expense_categories SET code = $1, name = $2, description = $3, gl_account_code = $4, status = $5, is_active = $6, updated_at = NOW()
           WHERE tenant_id = $7 AND id = $8 RETURNING id, code, name, description, gl_account_code AS "glAccountCode", status, is_active AS "isActive"`
        : `INSERT INTO cln_expense_categories (id, tenant_id, code, name, description, gl_account_code, status, is_active)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id, code, name, description, gl_account_code AS "glAccountCode", status, is_active AS "isActive"`,
      existingId
        ? [code, name, dto.description || null, dto.glAccountCode || null, status, isActive, tenantId, existingId]
        : [id, tenantId, code, name, dto.description || null, dto.glAccountCode || null, status, isActive],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Expense category '${existingId}' not found`);
    return res.rows[0] as unknown as ExpenseCategoryMasterItem;
  }

  async deleteExpenseCategory(tenantId: string, id: string) {
    const cur = await this.dbService.query<{ name: string; code: string }>(
      `SELECT name, code FROM cln_expense_categories WHERE tenant_id = $1 AND id = $2`,
      [tenantId, id],
      tenantId,
    );
    if (!cur.rows[0]) throw new NotFoundException(`Expense category '${id}' not found`);
    const used = await this.dbService.query<{ cnt: string }>(
      `SELECT COUNT(*)::text AS cnt FROM his_expense_claims WHERE tenant_id = $1 AND LOWER(COALESCE(category, '')) IN (LOWER($2), LOWER($3))`,
      [tenantId, cur.rows[0].name, cur.rows[0].code],
      tenantId,
    );
    if (Number(used.rows[0]?.cnt || 0) > 0) {
      throw new ConflictException(`Expense category '${cur.rows[0].name}' is used by existing expense claims. Deactivate it instead.`);
    }
    return this.guards.safeDeleteByTenant(tenantId, 'cln_expense_categories', id, 'Expense Category');
  }

  async listInsuranceProviders(tenantId: string): Promise<InsuranceProviderItem[]> {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, code, name, payer_type AS "payerType", phone, email, portal_url AS "portalUrl",
              claim_turnaround_days AS "claimTurnaroundDays", coverage_notes AS "coverageNotes",
              status, is_active AS "isActive"
       FROM cln_insurance_providers WHERE tenant_id = $1 ORDER BY name ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows as unknown as InsuranceProviderItem[];
  }

  async upsertInsuranceProvider(tenantId: string, dto: UpsertInsuranceProviderDto, existingId?: string): Promise<InsuranceProviderItem> {
    const code = slugCode(dto.code || dto.name);
    const name = dto.name.trim();
    const dup = await this.dbService.query<{ id: string }>(
      `SELECT id FROM cln_insurance_providers WHERE tenant_id = $1 AND (UPPER(code) = $2 OR LOWER(name) = LOWER($3)) AND id <> COALESCE($4, '') LIMIT 1`,
      [tenantId, code, name, existingId || ''],
      tenantId,
    );
    if (dup.rows[0]) throw new ConflictException(`Insurance provider '${name}' already exists`);

    const id = existingId || `ins_${crypto.randomBytes(6).toString('hex')}`;
    const status: MasterLifecycleStatus = dto.status || 'Active';
    const isActive = status === 'Active';
    const res = await this.dbService.query<Record<string, unknown>>(
      existingId
        ? `UPDATE cln_insurance_providers SET code = $1, name = $2, payer_type = $3, phone = $4, email = $5,
           portal_url = $6, claim_turnaround_days = $7, coverage_notes = $8, status = $9, is_active = $10, updated_at = NOW()
           WHERE tenant_id = $11 AND id = $12
           RETURNING id, code, name, payer_type AS "payerType", phone, email, portal_url AS "portalUrl", claim_turnaround_days AS "claimTurnaroundDays", coverage_notes AS "coverageNotes", status, is_active AS "isActive"`
        : `INSERT INTO cln_insurance_providers (id, tenant_id, code, name, payer_type, phone, email, portal_url, claim_turnaround_days, coverage_notes, status, is_active)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
           RETURNING id, code, name, payer_type AS "payerType", phone, email, portal_url AS "portalUrl", claim_turnaround_days AS "claimTurnaroundDays", coverage_notes AS "coverageNotes", status, is_active AS "isActive"`,
      existingId
        ? [code, name, dto.payerType || 'PRIVATE_INSURER', dto.phone || null, dto.email || null, dto.portalUrl || null, dto.claimTurnaroundDays ?? 14, dto.coverageNotes || null, status, isActive, tenantId, existingId]
        : [id, tenantId, code, name, dto.payerType || 'PRIVATE_INSURER', dto.phone || null, dto.email || null, dto.portalUrl || null, dto.claimTurnaroundDays ?? 14, dto.coverageNotes || null, status, isActive],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Insurance provider '${existingId}' not found`);
    return res.rows[0] as unknown as InsuranceProviderItem;
  }

  async deleteInsuranceProvider(tenantId: string, id: string) {
    const cur = await this.dbService.query<{ name: string; code: string }>(
      `SELECT name, code FROM cln_insurance_providers WHERE tenant_id = $1 AND id = $2`,
      [tenantId, id],
      tenantId,
    );
    if (!cur.rows[0]) throw new NotFoundException(`Insurance provider '${id}' not found`);
    const usedClaims = await this.dbService.query<{ cnt: string }>(
      `SELECT COUNT(*)::text AS cnt FROM his_insurance_claims WHERE tenant_id = $1 AND LOWER(COALESCE(tpa_provider, '')) IN (LOWER($2), LOWER($3))`,
      [tenantId, cur.rows[0].name, cur.rows[0].code],
      tenantId,
    );
    const usedPreAuth = await this.dbService.query<{ cnt: string }>(
      `SELECT COUNT(*)::text AS cnt FROM his_tpa_pre_authorizations WHERE tenant_id = $1 AND (LOWER(COALESCE(tpa_provider, '')) IN (LOWER($2), LOWER($3)) OR LOWER(COALESCE(insurer_name, '')) IN (LOWER($2), LOWER($3)))`,
      [tenantId, cur.rows[0].name, cur.rows[0].code],
      tenantId,
    );
    if (Number(usedClaims.rows[0]?.cnt || 0) > 0 || Number(usedPreAuth.rows[0]?.cnt || 0) > 0) {
      throw new ConflictException(`Insurance provider '${cur.rows[0].name}' is tied to submitted TPA claims or pre-authorizations. Deactivate it instead.`);
    }
    return this.guards.safeDeleteByTenant(tenantId, 'cln_insurance_providers', id, 'Insurance Provider');
  }

  async listCancellationReasons(tenantId: string): Promise<CancellationReasonMasterItem[]> {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, code, reason, applies_to AS "appliesTo", is_required AS "isRequired",
              status, is_active AS "isActive", TO_CHAR(created_at, 'DD Mon YYYY') AS "createdOn"
       FROM cln_cancellation_reasons WHERE tenant_id = $1 ORDER BY reason ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows as unknown as CancellationReasonMasterItem[];
  }

  async upsertCancellationReason(tenantId: string, dto: UpsertCancellationReasonDto, existingId?: string): Promise<CancellationReasonMasterItem> {
    const code = slugCode(dto.code || dto.reason).slice(0, 64);
    const reason = dto.reason.trim();
    const dup = await this.dbService.query<{ id: string }>(
      `SELECT id FROM cln_cancellation_reasons WHERE tenant_id = $1 AND (UPPER(code) = $2 OR LOWER(reason) = LOWER($3)) AND id <> COALESCE($4, '') LIMIT 1`,
      [tenantId, code, reason, existingId || ''],
      tenantId,
    );
    if (dup.rows[0]) throw new ConflictException(`Cancellation reason '${reason}' already exists`);

    const id = existingId || `cr_${crypto.randomBytes(6).toString('hex')}`;
    const status: MasterLifecycleStatus = dto.status || 'Active';
    const isActive = status === 'Active';
    const res = await this.dbService.query<Record<string, unknown>>(
      existingId
        ? `UPDATE cln_cancellation_reasons SET code = $1, reason = $2, applies_to = $3, is_required = $4, status = $5, is_active = $6, updated_at = NOW()
           WHERE tenant_id = $7 AND id = $8 RETURNING id, code, reason, applies_to AS "appliesTo", is_required AS "isRequired", status, is_active AS "isActive", TO_CHAR(created_at, 'DD Mon YYYY') AS "createdOn"`
        : `INSERT INTO cln_cancellation_reasons (id, tenant_id, code, reason, applies_to, is_required, status, is_active)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id, code, reason, applies_to AS "appliesTo", is_required AS "isRequired", status, is_active AS "isActive", TO_CHAR(created_at, 'DD Mon YYYY') AS "createdOn"`,
      existingId
        ? [code, reason, dto.appliesTo || 'APPOINTMENT', dto.isRequired ?? true, status, isActive, tenantId, existingId]
        : [id, tenantId, code, reason, dto.appliesTo || 'APPOINTMENT', dto.isRequired ?? true, status, isActive],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Cancellation reason '${existingId}' not found`);
    return res.rows[0] as unknown as CancellationReasonMasterItem;
  }

  async deleteCancellationReason(tenantId: string, id: string) {
    const cur = await this.dbService.query<{ reason: string }>(
      `SELECT reason FROM cln_cancellation_reasons WHERE tenant_id = $1 AND id = $2`,
      [tenantId, id],
      tenantId,
    );
    if (!cur.rows[0]) throw new NotFoundException(`Cancellation reason '${id}' not found`);
    const used = await this.dbService.query<{ cnt: string }>(
      `SELECT COUNT(*)::text AS cnt FROM cln_appointments WHERE tenant_id = $1 AND LOWER(COALESCE(cancellation_reason, '')) = LOWER($2)`,
      [tenantId, cur.rows[0].reason],
      tenantId,
    );
    if (Number(used.rows[0]?.cnt || 0) > 0) {
      throw new ConflictException(`Cancellation reason '${cur.rows[0].reason}' is used on cancelled appointments. Deactivate it instead.`);
    }
    return this.guards.safeDeleteByTenant(tenantId, 'cln_cancellation_reasons', id, 'Cancellation Reason');
  }
}
