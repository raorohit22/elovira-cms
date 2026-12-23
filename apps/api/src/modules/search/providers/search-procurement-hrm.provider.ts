/**
 * @fileoverview Procurement & HRM Search Provider (Suppliers, Purchase Orders, Staff, Departments)
 * @module modules/search/providers/search-procurement-hrm.provider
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
export class ProcurementHrmSearchProvider implements GlobalSearchProvider {
  readonly providerKey = 'procurement-hrm';
  readonly categories: ReadonlyArray<Exclude<GlobalSearchCategory, 'all'>> = ['finance', 'staff'];
  readonly entityTypes: ReadonlyArray<GlobalSearchEntityType> = [
    'supplier',
    'purchase_order',
    'staff',
    'department',
  ];

  constructor(private readonly dbService: DatabaseService) {}

  async search(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    if (ctx.isPatientOnly) return [];
    const tasks: Promise<SearchResultItem[]>[] = [];

    if (shouldExecuteEntity(ctx, 'finance', 'supplier') && hasSearchPermission(ctx, ['clinic:pharmacy:read'])) {
      tasks.push(this.searchSuppliers(ctx));
    }
    if (shouldExecuteEntity(ctx, 'finance', 'purchase_order') && hasSearchPermission(ctx, ['clinic:pharmacy:read'])) {
      tasks.push(this.searchPurchaseOrders(ctx));
    }
    if (shouldExecuteEntity(ctx, 'staff', 'staff') && hasSearchPermission(ctx, ['clinic:staff:read'])) {
      tasks.push(this.searchEmployees(ctx));
    }
    if (shouldExecuteEntity(ctx, 'staff', 'department') && hasSearchPermission(ctx, ['clinic:staff:read'])) {
      tasks.push(this.searchDepartments(ctx));
    }

    if (tasks.length === 0) return [];
    return (await Promise.all(tasks)).flat();
  }

  private async searchSuppliers(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['tenant_id = $1', "blacklist_status <> 'DELETED'"];

    appendTextSearchCondition(conditions, params, ['company_name', 'contact_person', 'category', 'email', 'phone'], term, ctx.fuzzy, ctx.hasPgTrgm);
    params.push(ctx.limitPerEntity);

    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, company_name, category, contact_person, phone, is_active, created_at
       FROM his_healthcare_suppliers
       WHERE ${conditions.join(' AND ')}
       ORDER BY company_name ASC
       LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const name = String(r.company_name);
      const rank = computeRelevanceRank({ queryText: term, primaryTitle: name, exactIdentifiers: [String(r.id)], updatedAt: r.created_at as string });
      return {
        id: String(r.id),
        entityType: 'supplier',
        category: 'finance',
        title: name,
        subtitle: `${formatHumanLabel(String(r.category || ''), 'Vendor')} • ${String(r.contact_person || '—')}`,
        status: r.is_active ? 'Active' : 'Inactive',
        metadata: [{ label: 'Phone', value: String(r.phone || '—') }],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/pharmacy/inventory/suppliers?q=${encodeURIComponent(name)}`,
        actions: [{ id: 'open_sup', label: 'View Supplier', href: `/pharmacy/inventory/suppliers?q=${encodeURIComponent(name)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.created_at)).toISOString(),
      };
    });
  }

  private async searchPurchaseOrders(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['p.tenant_id = $1'];

    appendStatusCondition(conditions, params, ctx, 'p.status');
    appendDateCondition(conditions, params, ctx, 'p.created_at');
    appendTextSearchCondition(conditions, params, ['p.po_number', 's.company_name'], term, ctx.fuzzy, ctx.hasPgTrgm);

    params.push(ctx.limitPerEntity);
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT p.id, p.po_number, p.net_amount, p.status, p.created_at, s.company_name
       FROM his_purchase_orders p
       LEFT JOIN his_healthcare_suppliers s ON s.id = p.supplier_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY p.created_at DESC
       LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const code = String(r.po_number || r.id);
      const rank = computeRelevanceRank({ queryText: term, primaryTitle: `${code} — ${String(r.company_name || 'Vendor')}`, exactIdentifiers: [String(r.id), code], updatedAt: r.created_at as string });
      return {
        id: String(r.id),
        entityType: 'purchase_order',
        category: 'finance',
        title: `PO ${code} — ${String(r.company_name || 'Supplier')}`,
        subtitle: `Amount: $${Number(r.net_amount || 0).toFixed(2)}`,
        code,
        status: String(r.status || 'PENDING_APPROVAL'),
        metadata: [{ label: 'Created', value: formatShortDate(r.created_at as string) }],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/pharmacy/inventory/purchase-orders?q=${encodeURIComponent(code)}`,
        actions: [{ id: 'open_po', label: 'View Order', href: `/pharmacy/inventory/purchase-orders?q=${encodeURIComponent(code)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.created_at)).toISOString(),
      };
    });
  }

  private async searchEmployees(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['e.tenant_id = $1'];

    if (ctx.departmentId) {
      params.push(ctx.departmentId);
      conditions.push(`e.department_id = $${params.length}`);
    }
    if (ctx.parsed.operators.dept) {
      params.push(`%${ctx.parsed.operators.dept}%`);
      conditions.push(`d.department_name ILIKE $${params.length}`);
    }
    appendStatusCondition(conditions, params, ctx, 'e.status');
    appendTextSearchCondition(
      conditions,
      params,
      ["e.first_name || ' ' || e.last_name", 'e.employee_number', 'e.email', 'e.designation', 'e.role_name', 'd.department_name'],
      term,
      ctx.fuzzy,
      ctx.hasPgTrgm,
    );

    params.push(ctx.limitPerEntity);
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT e.id, e.employee_number, e.first_name, e.last_name, e.email, e.designation, e.status, e.created_at,
              d.department_name
       FROM hr_employees e
       LEFT JOIN hr_departments d ON d.id = e.department_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY e.first_name ASC
       LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const code = String(r.employee_number || r.id);
      const name = `${String(r.first_name || '')} ${String(r.last_name || '')}`.trim();
      const rank = computeRelevanceRank({
        queryText: term,
        primaryTitle: name,
        exactIdentifiers: [String(r.id), code, String(r.email || '')],
        secondaryFields: [{ field: 'designation', value: String(r.designation || '') }],
        updatedAt: r.created_at as string,
      });

      return {
        id: String(r.id),
        entityType: 'staff',
        category: 'staff',
        title: name,
        subtitle: `${String(r.designation || 'Staff')}${r.department_name ? ` • ${String(r.department_name)}` : ''}`,
        code,
        status: String(r.status || 'ACTIVE'),
        metadata: [{ label: 'Email', value: String(r.email || '—') }],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/hrm/staffs?q=${encodeURIComponent(code)}`,
        actions: [{ id: 'open_staff', label: 'Staff Directory', href: `/hrm/staffs?q=${encodeURIComponent(code)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.created_at)).toISOString(),
      };
    });
  }

  private async searchDepartments(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx, ctx.parsed.operators.dept);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['tenant_id = $1'];

    appendStatusCondition(conditions, params, ctx, 'status');
    appendTextSearchCondition(conditions, params, ['department_name', 'description'], term, ctx.fuzzy, ctx.hasPgTrgm);

    params.push(ctx.limitPerEntity);
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, department_name, description, status, created_at
       FROM hr_departments
       WHERE ${conditions.join(' AND ')}
       ORDER BY department_name ASC
       LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const name = String(r.department_name);
      const rank = computeRelevanceRank({ queryText: term, primaryTitle: name, exactIdentifiers: [String(r.id)], updatedAt: r.created_at as string });
      return {
        id: String(r.id),
        entityType: 'department',
        category: 'staff',
        title: name,
        subtitle: String(r.description || 'Clinical / Operations Department'),
        status: String(r.status || 'Active'),
        metadata: [],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/hrm/departments?q=${encodeURIComponent(name)}`,
        actions: [{ id: 'open_dept', label: 'Open Departments', href: `/hrm/departments?q=${encodeURIComponent(name)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.created_at)).toISOString(),
      };
    });
  }
}
