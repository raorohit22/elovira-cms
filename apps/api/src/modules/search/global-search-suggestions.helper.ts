/**
 * @fileoverview Non-PHI Operator & Filter Autocomplete Builder
 * @module modules/search/global-search-suggestions.helper
 */

import type { SearchSuggestionItem } from '@elovira/contracts';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { formatHumanLabel, hasSearchPermission } from './global-search-scoring.helper';
import type { SearchExecutionContext } from './global-search.types';

const STATUS_SUGGESTIONS: ReadonlyArray<{ value: string; label: string; desc: string }> = [
  { value: 'ACTIVE', label: 'Active', desc: 'Active patients, staff, users, or packages' },
  { value: 'SCHEDULED', label: 'Scheduled', desc: 'Upcoming scheduled appointments' },
  { value: 'CONFIRMED', label: 'Confirmed', desc: 'Confirmed bookings' },
  { value: 'CHECKED_IN', label: 'Checked In', desc: 'Checked-in clinic visits' },
  { value: 'COMPLETED', label: 'Completed', desc: 'Completed encounters, orders, or visits' },
  { value: 'PAID', label: 'Paid', desc: 'Settled invoices' },
  { value: 'UNPAID', label: 'Unpaid', desc: 'Invoices awaiting payment' },
  { value: 'PENDING', label: 'Pending', desc: 'Pending lab, claim, or order items' },
  { value: 'CANCELLED', label: 'Cancelled', desc: 'Cancelled appointments or orders' },
];

const DATE_PRESET_LABELS: Readonly<Record<'today' | 'week' | 'month', string>> = {
  today: 'Today',
  week: 'Last 7 Days',
  month: 'This Month',
};

async function listAuthorizedBranches(
  dbService: DatabaseService | undefined,
  tenantId: string,
  allowedBranches: string[],
  isSuperAdmin: boolean,
): Promise<Array<{ id: string; code: string; name: string }>> {
  if (!dbService?.getPool?.()) return [];
  const params: unknown[] = [tenantId];
  let branchClause = '';
  if (!isSuperAdmin && !allowedBranches.includes('*')) {
    if (allowedBranches.length === 0) return [];
    params.push(allowedBranches);
    branchClause = ` AND id = ANY($${params.length}::text[])`;
  }
  const res = await dbService.query<{ id: string; code: string; name: string }>(
    `SELECT id, code, name FROM cln_branches WHERE tenant_id = $1 AND is_active = true${branchClause} ORDER BY is_default DESC, name ASC LIMIT 16`,
    params,
    tenantId,
  );
  return res.rows;
}

/** Builds strictly non-PHI operator and authorized human-readable filter value suggestions. */
export async function buildNonPhiSearchSuggestions(
  dbService: DatabaseService | undefined,
  ctx: SearchExecutionContext,
  rawQuery?: string,
): Promise<SearchSuggestionItem[]> {
  const q = (rawQuery || '').trim();
  const lastToken = (q.split(/\s+/).pop() || '').toLowerCase();
  const suggestions: SearchSuggestionItem[] = [];

  if (lastToken.startsWith('status:')) {
    const prefix = lastToken.slice('status:'.length).toUpperCase();
    return STATUS_SUGGESTIONS.filter(
      (s) => !prefix || s.value.startsWith(prefix) || s.label.toUpperCase().startsWith(prefix),
    )
      .slice(0, 8)
      .map((s) => ({
        id: `op_status_${s.value}`,
        kind: 'filter_value',
        token: `status:${s.value.toLowerCase()}`,
        label: s.label,
        description: s.desc,
      }));
  }

  if (lastToken.startsWith('date:')) {
    return (['today', 'week', 'month'] as const).map((preset) => ({
      id: `op_date_${preset}`,
      kind: 'filter_value',
      token: `date:${preset}`,
      label: DATE_PRESET_LABELS[preset],
      description: `Filter records from ${DATE_PRESET_LABELS[preset]}`,
    }));
  }

  if (lastToken.startsWith('branch:') && !ctx.isPatientOnly && hasSearchPermission(ctx, ['clinic:branches:read', 'clinic:appointments:read'])) {
    const branches = await listAuthorizedBranches(dbService, ctx.tenantId, ctx.allowedBranches, ctx.isSuperAdmin);
    const prefix = lastToken.slice('branch:'.length).replace(/^"/, '');
    const seenNames = new Set<string>();
    const results: SearchSuggestionItem[] = [];

    for (const br of branches) {
      const displayName = (br.name || '').trim() || formatHumanLabel(br.code, 'Clinic Branch');
      const dedupeKey = displayName.toLowerCase();
      if (seenNames.has(dedupeKey)) continue;
      if (prefix && !dedupeKey.includes(prefix) && !br.code.toLowerCase().includes(prefix)) {
        continue;
      }
      seenNames.add(dedupeKey);
      const tokenVal = displayName.includes(' ') ? `"${displayName}"` : displayName;
      results.push({
        id: `op_branch_${br.id}`,
        kind: 'filter_value',
        token: `branch:${tokenVal}`,
        label: displayName,
        description: `Filter to branch: ${displayName}`,
        category: 'administration',
      });
    }
    return results.slice(0, 8);
  }

  if (!ctx.isPatientOnly) {
    if (hasSearchPermission(ctx, ['clinic:patients:read'])) {
      suggestions.push({ id: 'op_patient', kind: 'operator', token: 'patient:', label: 'patient:', description: 'Filter by patient name or MRN', category: 'patients' });
    }
    if (hasSearchPermission(ctx, ['clinic:appointments:read', 'own:appointments:read'])) {
      suggestions.push({ id: 'op_appt', kind: 'operator', token: 'appointment:', label: 'appointment:', description: 'Filter by appointment ID or patient', category: 'appointments' });
    }
    if (hasSearchPermission(ctx, ['clinic:invoices:read'])) {
      suggestions.push({ id: 'op_inv', kind: 'operator', token: 'invoice:', label: 'invoice:', description: 'Filter by invoice number or billing', category: 'finance' });
    }
    if (hasSearchPermission(ctx, ['clinic:practitioners:read', 'clinic:appointments:read'])) {
      suggestions.push({ id: 'op_doc', kind: 'operator', token: 'doctor:', label: 'doctor:', description: 'Filter appointments & doctors by practitioner', category: 'staff' });
    }
    if (hasSearchPermission(ctx, ['clinic:branches:read'])) {
      suggestions.push({ id: 'op_branch', kind: 'operator', token: 'branch:', label: 'branch:', description: 'Filter records to a specific clinic branch', category: 'administration' });
    }
  }

  suggestions.push(
    { id: 'op_status', kind: 'operator', token: 'status:', label: 'status:', description: 'Filter by record status (Active, Paid, Pending)' },
    { id: 'op_date', kind: 'operator', token: 'date:', label: 'date:', description: 'Restrict results to a date window' },
  );

  const filtered = lastToken && !lastToken.includes(':')
    ? suggestions.filter((s) => s.token.startsWith(lastToken))
    : suggestions;

  return filtered.slice(0, 8);
}
