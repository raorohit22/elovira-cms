/**
 * @fileoverview Finance & Billing Search Provider (Invoices, Payments, Insurance Claims, Expenses)
 * @module modules/search/providers/search-finance.provider
 */

import { Injectable } from '@nestjs/common';
import type { GlobalSearchCategory, GlobalSearchEntityType, SearchResultItem } from '@elovira/contracts';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import type { GlobalSearchProvider, SearchExecutionContext } from '../global-search.types';
import {
  appendDateCondition,
  appendStatusCondition,
  appendTextSearchCondition,
  computeRelevanceRank,
  filterAuthorizedActions,
  formatHumanLabel,
  formatShortDate,
  hasSearchPermission,
  resolveEntitySearchTerm,
  shouldExecuteEntity,
} from '../global-search-scoring.helper';

@Injectable()
export class FinanceSearchProvider implements GlobalSearchProvider {
  readonly providerKey = 'finance';
  readonly categories: ReadonlyArray<Exclude<GlobalSearchCategory, 'all'>> = ['finance'];
  readonly entityTypes: ReadonlyArray<GlobalSearchEntityType> = [
    'invoice',
    'payment',
    'insurance_claim',
    'expense',
  ];

  constructor(private readonly dbService: DatabaseService) {}

  async search(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    if (ctx.isPatientOnly) return [];
    const tasks: Promise<SearchResultItem[]>[] = [];

    if (shouldExecuteEntity(ctx, 'finance', 'invoice') && hasSearchPermission(ctx, ['clinic:invoices:read'])) {
      tasks.push(this.searchInvoices(ctx));
    }
    if (shouldExecuteEntity(ctx, 'finance', 'payment') && hasSearchPermission(ctx, ['clinic:finance:read', 'clinic:invoices:read'])) {
      tasks.push(this.searchPayments(ctx));
    }
    if (shouldExecuteEntity(ctx, 'finance', 'insurance_claim') && hasSearchPermission(ctx, ['clinic:finance:read'])) {
      tasks.push(this.searchClaims(ctx));
    }
    if (shouldExecuteEntity(ctx, 'finance', 'expense') && hasSearchPermission(ctx, ['clinic:staff:read', 'clinic:finance:read'])) {
      tasks.push(this.searchExpenses(ctx));
    }

    if (tasks.length === 0) return [];
    return (await Promise.all(tasks)).flat();
  }

  private async searchInvoices(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx, ctx.parsed.operators.invoice || ctx.parsed.operators.patient);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['i.tenant_id = $1'];

    appendStatusCondition(conditions, params, ctx, 'i.status');
    appendDateCondition(conditions, params, ctx, 'i.created_at');
    appendTextSearchCondition(
      conditions,
      params,
      ['i.invoice_number', "p.first_name || ' ' || p.last_name", 'p.mrn', 'i.status'],
      term,
      ctx.fuzzy,
      ctx.hasPgTrgm,
    );

    params.push(ctx.limitPerEntity);
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT i.id, i.invoice_number, i.patient_id, i.total_amount, i.balance_amount, i.status, i.due_date, i.updated_at,
              p.first_name, p.last_name, p.mrn
       FROM cln_invoices i
       LEFT JOIN cln_patients p ON p.id = i.patient_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY i.created_at DESC
       LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const id = String(r.id);
      const invNum = String(r.invoice_number || id);
      const patientName = `${String(r.first_name || '')} ${String(r.last_name || '')}`.trim() || 'Patient';
      const total = Number(r.total_amount || 0);
      const balance = Number(r.balance_amount || 0);
      const rank = computeRelevanceRank({
        queryText: term,
        primaryTitle: `${patientName} — ${invNum}`,
        exactIdentifiers: [id, invNum, String(r.mrn || '')],
        updatedAt: r.updated_at as string,
        hasOperatorMatch: Boolean(ctx.parsed.operators.invoice),
      });

      return {
        id,
        entityType: 'invoice',
        category: 'finance',
        title: `${patientName} — ${invNum}`,
        subtitle: `Total: $${total.toFixed(2)} • Balance: $${balance.toFixed(2)}`,
        code: invNum,
        status: String(r.status || 'UNPAID'),
        metadata: [
          { label: 'Amount', value: `$${total.toFixed(2)}` },
          { label: 'Due', value: formatShortDate(r.due_date as string) },
        ],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/invoices/invoice-details?id=${encodeURIComponent(id)}`,
        actions: filterAuthorizedActions(ctx, [
          { id: 'open_inv', label: 'Open Invoice', href: `/invoices/invoice-details?id=${encodeURIComponent(id)}`, intent: 'primary' },
          { id: 'view_pat', label: 'View Patient', href: `/clinic/patients/patient-details?id=${encodeURIComponent(String(r.patient_id))}`, requiredPermissions: ['clinic:patients:read'] },
        ]),
        updatedAt: new Date(String(r.updated_at)).toISOString(),
      };
    });
  }

  private async searchPayments(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx, ctx.parsed.operators.invoice || ctx.parsed.operators.patient);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['pay.tenant_id = $1'];

    appendDateCondition(conditions, params, ctx, 'pay.payment_date');
    appendTextSearchCondition(
      conditions,
      params,
      ['pay.payment_number', 'pay.receipt_number', 'pay.transaction_reference', 'i.invoice_number', "p.first_name || ' ' || p.last_name"],
      term,
      ctx.fuzzy,
      ctx.hasPgTrgm,
    );

    params.push(ctx.limitPerEntity);
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT pay.id, pay.invoice_id, pay.payment_number, pay.payment_method, pay.amount, pay.payment_date,
              pay.receipt_number, pay.is_refund, i.invoice_number, p.first_name, p.last_name
       FROM cln_invoice_payments pay
       LEFT JOIN cln_invoices i ON i.id = pay.invoice_id
       LEFT JOIN cln_patients p ON p.id = i.patient_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY pay.payment_date DESC
       LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const code = String(r.payment_number || r.id);
      const patientName = `${String(r.first_name || '')} ${String(r.last_name || '')}`.trim() || 'Patient';
      const rank = computeRelevanceRank({
        queryText: term,
        primaryTitle: `${code} — ${patientName}`,
        exactIdentifiers: [String(r.id), code, String(r.receipt_number || ''), String(r.invoice_number || '')],
        updatedAt: r.payment_date as string,
      });

      return {
        id: String(r.id),
        entityType: 'payment',
        category: 'finance',
        title: `${r.is_refund ? 'Refund' : 'Payment'} ${code} — ${patientName}`,
        subtitle: `${formatHumanLabel(String(r.payment_method || ''), 'Cash')} • $${Number(r.amount || 0).toFixed(2)} (${String(r.invoice_number || '—')})`,
        code,
        status: r.is_refund ? 'Refunded' : 'Paid',
        metadata: [{ label: 'Date', value: formatShortDate(r.payment_date as string) }],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/finance-accounts/payments?q=${encodeURIComponent(code)}`,
        actions: [
          { id: 'open_pay', label: 'Payments Ledger', href: `/finance-accounts/payments?q=${encodeURIComponent(code)}`, intent: 'primary' },
          { id: 'open_inv', label: 'Open Invoice', href: `/invoices/invoice-details?id=${encodeURIComponent(String(r.invoice_id))}` },
        ],
        updatedAt: new Date(String(r.payment_date)).toISOString(),
      };
    });
  }

  private async searchClaims(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx, ctx.parsed.operators.patient);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['c.tenant_id = $1'];

    appendStatusCondition(conditions, params, ctx, 'c.settlement_status');
    appendDateCondition(conditions, params, ctx, 'c.created_at');
    appendTextSearchCondition(
      conditions,
      params,
      ['c.claim_control_number', 'c.tpa_provider', 'pre.insurer_name', 'pre.policy_number', "p.first_name || ' ' || p.last_name"],
      term,
      ctx.fuzzy,
      ctx.hasPgTrgm,
    );

    params.push(ctx.limitPerEntity);
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT c.id, c.claim_control_number, c.tpa_provider, c.total_claimed_amount, c.settlement_status, c.updated_at,
              pre.insurer_name, pre.policy_number, p.first_name, p.last_name
       FROM his_insurance_claims c
       JOIN his_tpa_pre_authorizations pre ON pre.id = c.pre_auth_id
       LEFT JOIN cln_patients p ON p.id = c.patient_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY c.updated_at DESC
       LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const code = String(r.claim_control_number || r.id);
      const patientName = `${String(r.first_name || '')} ${String(r.last_name || '')}`.trim() || 'Patient';
      const rank = computeRelevanceRank({
        queryText: term,
        primaryTitle: `${code} — ${patientName}`,
        exactIdentifiers: [String(r.id), code, String(r.policy_number || '')],
        updatedAt: r.updated_at as string,
      });

      return {
        id: String(r.id),
        entityType: 'insurance_claim',
        category: 'finance',
        title: `Claim ${code} — ${patientName}`,
        subtitle: `${String(r.insurer_name || r.tpa_provider)} • $${Number(r.total_claimed_amount || 0).toFixed(2)}`,
        code,
        status: String(r.settlement_status || 'SUBMITTED'),
        metadata: [{ label: 'Policy', value: String(r.policy_number || '—') }],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/insurance-claims?q=${encodeURIComponent(code)}`,
        actions: [{ id: 'open_claim', label: 'View Claims', href: `/insurance-claims?q=${encodeURIComponent(code)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.updated_at)).toISOString(),
      };
    });
  }

  private async searchExpenses(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['tenant_id = $1'];

    appendStatusCondition(conditions, params, ctx, 'status');
    appendDateCondition(conditions, params, ctx, 'created_at');
    appendTextSearchCondition(conditions, params, ['claim_number', 'purpose', 'claimant_name', 'category', 'department'], term, ctx.fuzzy, ctx.hasPgTrgm);

    params.push(ctx.limitPerEntity);
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, claim_number, claimant_name, department, category, total_amount, purpose, status, updated_at
       FROM his_expense_claims
       WHERE ${conditions.join(' AND ')}
       ORDER BY updated_at DESC
       LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const code = String(r.claim_number || r.id);
      const rank = computeRelevanceRank({
        queryText: term,
        primaryTitle: String(r.purpose || code),
        exactIdentifiers: [String(r.id), code],
        updatedAt: r.updated_at as string,
      });

      return {
        id: String(r.id),
        entityType: 'expense',
        category: 'finance',
        title: String(r.purpose || 'Clinic Expense'),
        subtitle: `${String(r.claimant_name)} • ${formatHumanLabel(String(r.category || ''), 'Expense')} • $${Number(r.total_amount || 0).toFixed(2)}`,
        code,
        status: String(r.status || 'SUBMITTED'),
        metadata: [{ label: 'Department', value: String(r.department || '—') }],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/expenses?q=${encodeURIComponent(code)}`,
        actions: [{ id: 'open_exp', label: 'View Expense', href: `/expenses?q=${encodeURIComponent(code)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.updated_at)).toISOString(),
      };
    });
  }
}
