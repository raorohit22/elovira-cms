/**
 * @fileoverview Extended Finance, Operations & Governance Search Provider (Transactions, Refunds, Tariffs, Teams, Permissions)
 * @module modules/search/providers/search-extended-ops.provider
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
  formatHumanLabel,
  formatShortDate,
  hasSearchPermission,
  resolveEntitySearchTerm,
  shouldExecuteEntity,
} from '../global-search-scoring.helper';

@Injectable()
export class ExtendedOpsSearchProvider implements GlobalSearchProvider {
  readonly providerKey = 'extended-ops';
  readonly categories: ReadonlyArray<Exclude<GlobalSearchCategory, 'all'>> = ['finance', 'administration'];
  readonly entityTypes: ReadonlyArray<GlobalSearchEntityType> = ['transaction', 'refund', 'tariff', 'team', 'permission'];

  constructor(private readonly dbService: DatabaseService) {}

  async search(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    if (ctx.isPatientOnly) return [];
    const tasks: Array<Promise<SearchResultItem[]>> = [];

    if (shouldExecuteEntity(ctx, 'finance', 'transaction') && hasSearchPermission(ctx, ['clinic:finance:read', 'clinic:invoices:read'])) {
      tasks.push(this.searchTransactions(ctx));
    }
    if (shouldExecuteEntity(ctx, 'finance', 'refund') && hasSearchPermission(ctx, ['clinic:finance:read', 'clinic:invoices:read'])) {
      tasks.push(this.searchRefunds(ctx));
    }
    if (shouldExecuteEntity(ctx, 'finance', 'tariff') && hasSearchPermission(ctx, ['clinic:tariffs:read', 'clinic:services:read', 'clinic:invoices:read'])) {
      tasks.push(this.searchTariffs(ctx));
    }
    if (shouldExecuteEntity(ctx, 'administration', 'team') && hasSearchPermission(ctx, ['teams:read', 'users:read'])) {
      tasks.push(this.searchTeams(ctx));
    }
    if (shouldExecuteEntity(ctx, 'administration', 'permission') && hasSearchPermission(ctx, ['iam:roles:read', 'iam:permissions:read'])) {
      tasks.push(this.searchPermissions(ctx));
    }

    if (tasks.length === 0) return [];
    return (await Promise.all(tasks)).flat();
  }

  private async searchTransactions(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx, ctx.parsed.operators.invoice || ctx.parsed.operators.patient);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['t.tenant_id = $1'];
    appendDateCondition(conditions, params, ctx, 't.created_at');
    appendTextSearchCondition(conditions, params, ['t.transaction_reference', 't.receipt_number', 't.tender_type', "p.first_name || ' ' || p.last_name"], term, ctx.fuzzy, ctx.hasPgTrgm);
    params.push(ctx.limitPerEntity);

    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT t.id, t.receipt_number, t.transaction_reference, t.amount, t.tender_type, t.created_at, p.first_name, p.last_name
       FROM his_payment_transactions t LEFT JOIN cln_patients p ON p.id = t.patient_id
       WHERE ${conditions.join(' AND ')} ORDER BY t.created_at DESC LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const code = String(r.transaction_reference || r.receipt_number || r.id);
      const patient = `${String(r.first_name || '')} ${String(r.last_name || '')}`.trim() || 'Walk-in';
      const rank = computeRelevanceRank({ queryText: term, primaryTitle: `Transaction ${code} — ${patient}`, exactIdentifiers: [String(r.id), code], updatedAt: r.created_at as string });
      return {
        id: String(r.id),
        entityType: 'transaction',
        category: 'finance',
        title: `Transaction ${code} — ${patient}`,
        subtitle: `${formatHumanLabel(String(r.tender_type || 'Payment'))} • $${Number(r.amount || 0).toFixed(2)}`,
        code,
        status: 'Recorded',
        metadata: [{ label: 'Date', value: formatShortDate(r.created_at as string) }],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/finance-accounts/transactions?q=${encodeURIComponent(code)}`,
        actions: [{ id: 'open_txn', label: 'View Transactions', href: `/finance-accounts/transactions?q=${encodeURIComponent(code)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.created_at)).toISOString(),
      };
    });
  }

  private async searchRefunds(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx, ctx.parsed.operators.invoice || ctx.parsed.operators.patient);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['rv.tenant_id = $1'];
    appendStatusCondition(conditions, params, ctx, 'rv.status');
    appendDateCondition(conditions, params, ctx, 'rv.created_at');
    appendTextSearchCondition(conditions, params, ['rv.refund_number', 'rv.reason', "p.first_name || ' ' || p.last_name"], term, ctx.fuzzy, ctx.hasPgTrgm);
    params.push(ctx.limitPerEntity);

    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT rv.id, rv.refund_number, rv.amount, rv.reason, rv.status, rv.updated_at, p.first_name, p.last_name
       FROM his_refund_vouchers rv LEFT JOIN cln_patients p ON p.id = rv.patient_id
       WHERE ${conditions.join(' AND ')} ORDER BY rv.updated_at DESC LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const code = String(r.refund_number || r.id);
      const patient = `${String(r.first_name || '')} ${String(r.last_name || '')}`.trim() || 'Patient';
      const rank = computeRelevanceRank({ queryText: term, primaryTitle: `Refund ${code} — ${patient}`, exactIdentifiers: [String(r.id), code], updatedAt: r.updated_at as string });
      return {
        id: String(r.id),
        entityType: 'refund',
        category: 'finance',
        title: `Refund ${code} — ${patient}`,
        subtitle: `$${Number(r.amount || 0).toFixed(2)} • ${String(r.reason || 'Refund Voucher')}`,
        code,
        status: formatHumanLabel(String(r.status || 'Processed')),
        metadata: [],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/finance-accounts/payments?q=${encodeURIComponent(code)}`,
        actions: [{ id: 'open_refund', label: 'View Payments', href: `/finance-accounts/payments?q=${encodeURIComponent(code)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.updated_at)).toISOString(),
      };
    });
  }

  private async searchTariffs(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['tenant_id = $1', 'is_active = true'];
    appendTextSearchCondition(conditions, params, ['name', 'code', 'category', 'description'], term, ctx.fuzzy, ctx.hasPgTrgm);
    params.push(ctx.limitPerEntity);

    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, code, name, category, price, is_active, updated_at
       FROM cln_tariffs WHERE ${conditions.join(' AND ')} ORDER BY name ASC LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const code = String(r.code || r.id);
      const name = String(r.name);
      const rank = computeRelevanceRank({ queryText: term, primaryTitle: name, exactIdentifiers: [String(r.id), code], updatedAt: r.updated_at as string });
      return {
        id: String(r.id),
        entityType: 'tariff',
        category: 'finance',
        title: name,
        subtitle: `${formatHumanLabel(String(r.category || 'Service'))} • $${Number(r.price || 0).toFixed(2)}`,
        code,
        status: r.is_active ? 'Active' : 'Inactive',
        metadata: [],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/clinic/services?q=${encodeURIComponent(name)}`,
        actions: [{ id: 'open_srv', label: 'Manage Services', href: `/clinic/services?q=${encodeURIComponent(name)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.updated_at)).toISOString(),
      };
    });
  }

  private async searchTeams(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['tenant_id = $1'];
    appendTextSearchCondition(conditions, params, ['name', 'description'], term, ctx.fuzzy, ctx.hasPgTrgm);
    params.push(ctx.limitPerEntity);

    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, name, description, is_active, updated_at FROM teams WHERE ${conditions.join(' AND ')} ORDER BY name ASC LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const name = String(r.name);
      const rank = computeRelevanceRank({ queryText: term, primaryTitle: name, exactIdentifiers: [String(r.id)], updatedAt: r.updated_at as string });
      return {
        id: String(r.id),
        entityType: 'team',
        category: 'administration',
        title: name,
        subtitle: String(r.description || 'Clinic Team'),
        status: r.is_active === false ? 'Inactive' : 'Active',
        metadata: [],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/users?q=${encodeURIComponent(name)}`,
        actions: [{ id: 'open_team', label: 'Users & Teams', href: `/users?q=${encodeURIComponent(name)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.updated_at)).toISOString(),
      };
    });
  }

  private async searchPermissions(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx);
    const params: unknown[] = [];
    const conditions = ['is_deprecated = false'];
    appendTextSearchCondition(conditions, params, ['key', 'domain', 'module', 'description'], term, ctx.fuzzy, ctx.hasPgTrgm);
    params.push(ctx.limitPerEntity);

    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT key, domain, module, sensitivity, description FROM iam_permissions WHERE ${conditions.join(' AND ')} ORDER BY domain ASC, module ASC LIMIT $${params.length}`,
      params,
    );

    return res.rows.map((r) => {
      const key = String(r.key);
      const title = `${formatHumanLabel(String(r.module || r.domain || 'System'))} — ${formatHumanLabel(key)}`;
      const rank = computeRelevanceRank({ queryText: term, primaryTitle: title, exactIdentifiers: [key] });
      return {
        id: key,
        entityType: 'permission',
        category: 'administration',
        title,
        subtitle: String(r.description || `${formatHumanLabel(String(r.domain || 'IAM'))} Permission`),
        status: formatHumanLabel(String(r.sensitivity || 'Standard')),
        metadata: [{ label: 'Module', value: formatHumanLabel(String(r.module || 'Core')) }],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/permissions?q=${encodeURIComponent(key)}`,
        actions: [{ id: 'open_perm', label: 'View Permissions', href: `/permissions?q=${encodeURIComponent(key)}`, intent: 'primary' }],
      };
    });
  }
}
