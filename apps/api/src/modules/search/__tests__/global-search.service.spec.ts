/**
 * @fileoverview Unit & Security Tests for Enterprise Global Search Engine
 */

import { ForbiddenException } from '@nestjs/common';
import type { SearchResultItem } from '@elovira/contracts';
import type { AuthenticatedUser } from '../../../common/types/auth.types';
import type { DatabaseService } from '../../../infrastructure/database/database.service';
import { parseGlobalSearchQuery, resolveEntityTypeRestrictions } from '../global-search-query.parser';
import { computeRelevanceRank } from '../global-search-scoring.helper';
import { GlobalSearchService } from '../global-search.service';
import { AdminSearchProvider } from '../providers/search-admin.provider';
import { DirectorySearchProvider } from '../providers/search-directory.provider';
import { FinanceSearchProvider } from '../providers/search-finance.provider';
import { OperationsCommsSearchProvider } from '../providers/search-operations-comms.provider';

function buildMockDb(rowsBySqlPattern: Array<{ match: string; rows: Array<Record<string, unknown>> }>): DatabaseService {
  const queryMock = jest.fn(async (sql: string) => {
    for (const rule of rowsBySqlPattern) {
      if (sql.includes(rule.match)) {
        return { rows: rule.rows, rowCount: rule.rows.length };
      }
    }
    return { rows: [], rowCount: 0 };
  });

  return {
    getPool: jest.fn(() => ({})),
    query: queryMock,
  } as unknown as DatabaseService;
}

function makeUser(overrides: Partial<AuthenticatedUser>): AuthenticatedUser {
  return {
    id: 'usr_test_1',
    email: 'tester@elovira.dev',
    tenantId: 'system',
    roles: ['role_receptionist'],
    permissions: ['clinic:patients:read', 'clinic:appointments:read', 'clinic:invoices:read'],
    allowedBranches: ['*'],
    ...overrides,
  };
}

describe('Enterprise GlobalSearchService', () => {
  it('ignores incomplete trailing operators and formats audit log labels cleanly', () => {
    const partialOp = parseGlobalSearchQuery('branch:');
    expect(partialOp.freeQuery).toBe('');
    expect(partialOp.operators.branch).toBeUndefined();

    const parsed = parseGlobalSearchQuery('patient:"Rahul Sharma" status:active branch:br_delhi follow up');
    expect(parsed.operators.patient).toBe('Rahul Sharma');
    expect(parsed.operators.status).toBe('active');
    expect(parsed.operators.branch).toBe('br_delhi');
    expect(parsed.freeQuery).toBe('follow up');

    const entitySet = resolveEntityTypeRestrictions(undefined, parsed.operators);
    expect(entitySet?.has('patient')).toBe(true);
    expect(entitySet?.size).toBe(1);

    const branchOnly = parseGlobalSearchQuery('branch:"Main Clinic"');
    const branchEntities = resolveEntityTypeRestrictions(undefined, branchOnly.operators);
    expect(branchEntities?.has('branch')).toBe(true);
    expect(branchEntities?.has('appointment')).toBe(true);
    expect(branchEntities?.has('announcement')).toBe(false);
  });

  it('ranks exact ID matches ahead of exact name, prefix, partial, and fuzzy matches', () => {
    const exactId = computeRelevanceRank({
      queryText: 'PAT-10245',
      primaryTitle: 'Rahul Sharma',
      exactIdentifiers: ['PAT-10245'],
    });
    const exactName = computeRelevanceRank({
      queryText: 'Rahul Sharma',
      primaryTitle: 'Rahul Sharma',
      exactIdentifiers: ['PAT-10892'],
    });
    const prefixMatch = computeRelevanceRank({
      queryText: 'Rahul',
      primaryTitle: 'Rahul Verma',
      exactIdentifiers: ['PAT-10999'],
    });
    const partialMatch = computeRelevanceRank({
      queryText: 'Sharma',
      primaryTitle: 'Amit Sharma',
      exactIdentifiers: ['PAT-11001'],
    });

    expect(exactId.matchTier).toBe('exact_id');
    expect(exactName.matchTier).toBe('exact_name');
    expect(prefixMatch.matchTier).toBe('prefix');
    expect(partialMatch.matchTier).toBe('partial');
    expect(exactId.score).toBeGreaterThan(exactName.score);
    expect(exactName.score).toBeGreaterThan(prefixMatch.score);
    expect(prefixMatch.score).toBeGreaterThan(partialMatch.score);
  });

  it('blocks unauthorized branch filter requests with ForbiddenException', async () => {
    const db = buildMockDb([]);
    const service = new GlobalSearchService(db, undefined, new DirectorySearchProvider(db));
    const restrictedUser = makeUser({ allowedBranches: ['br_main'] });

    await expect(
      service.globalSearch(restrictedUser, { q: 'Rahul', branchId: 'br_other' }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('enforces RBAC + explicit DENY overrides per provider without blocking authorized domains', async () => {
    const db = buildMockDb([
      {
        match: 'FROM cln_patients p',
        rows: [
          {
            id: 'pat_1',
            mrn: 'PAT-10245',
            first_name: 'Rahul',
            last_name: 'Sharma',
            gender: 'MALE',
            phone: '9999999999',
            is_active: true,
            age: 34,
            updated_at: new Date().toISOString(),
          },
        ],
      },
      {
        match: 'FROM cln_invoices i',
        rows: [
          {
            id: 'inv_1',
            invoice_number: 'INV-3021',
            patient_id: 'pat_1',
            total_amount: 4500,
            balance_amount: 0,
            status: 'PAID',
            due_date: new Date().toISOString(),
            first_name: 'Rahul',
            last_name: 'Sharma',
            mrn: 'PAT-10245',
            updated_at: new Date().toISOString(),
          },
        ],
      },
    ]);

    const service = new GlobalSearchService(
      db,
      undefined,
      new DirectorySearchProvider(db),
      undefined,
      undefined,
      undefined,
      new FinanceSearchProvider(db),
      undefined,
      new AdminSearchProvider(db),
    );

    const userWithPatientDeny = makeUser({
      permissions: ['clinic:patients:read', 'clinic:invoices:read'],
      deniedPermissions: ['clinic:patients:read'],
    });

    const response = await service.globalSearch(userWithPatientDeny, { q: 'Rahul' });
    expect(response.results.some((r) => r.entityType === 'patient')).toBe(false);
    expect(response.results.some((r) => r.entityType === 'invoice')).toBe(true);
    expect(response.categoryCounts.patients).toBe(0);
    expect(response.categoryCounts.finance).toBe(1);
  });

  it('prevents patient portal users from searching organization clinic tables', async () => {
    const db = buildMockDb([
      {
        match: 'FROM cln_patients p',
        rows: [{ id: 'pat_leak', mrn: 'PAT-1', first_name: 'Other', last_name: 'Patient', updated_at: new Date().toISOString() }],
      },
    ]);
    const service = new GlobalSearchService(
      db,
      undefined,
      new DirectorySearchProvider(db),
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      new OperationsCommsSearchProvider(db),
    );

    const patientUser = makeUser({
      id: 'usr_patient_eleanor',
      roles: ['role_patient'],
      permissions: ['clinic:portal:read', 'own:appointments:read'],
      patientId: 'pat_eleanor',
    });

    const res = await service.globalSearch(patientUser, { q: 'Other' });
    expect(res.results.filter((r) => r.entityType === 'patient')).toHaveLength(0);

    const sugg = await service.getSuggestions(patientUser, '');
    expect(sugg.suggestions.some((s) => s.token === 'patient:')).toBe(false);
    expect(sugg.suggestions.some((s) => s.token === 'appointment:')).toBe(false);
  });

  it('returns non-PHI operator suggestions scoped by caller permissions', async () => {
    const db = buildMockDb([
      {
        match: 'FROM cln_branches',
        rows: [{ id: 'br_1', code: 'DELHI', name: 'Delhi Clinic' }],
      },
    ]);
    const service = new GlobalSearchService(db, undefined, new DirectorySearchProvider(db));
    const user = makeUser({
      permissions: ['clinic:branches:read', 'clinic:patients:read'],
    });

    const branchSuggestions = await service.getSuggestions(user, 'branch:del');
    expect(branchSuggestions.suggestions).toHaveLength(1);
    expect(branchSuggestions.suggestions[0].label).toBe('Delhi Clinic');
    expect(branchSuggestions.suggestions[0].token).toBe('branch:"Delhi Clinic"');
  });

  it('formats audit log labels, actor names, and hides internal surrogate IDs', async () => {
    const db = buildMockDb([
      {
        match: 'FROM audit_logs al',
        rows: [{
          id: 'audit_1',
          action: 'DOCUMENT_BRANDING_UPDATED',
          actor_id: 'usr_superadmin_system',
          actor_first_name: 'System',
          actor_last_name: 'SuperAdmin',
          resource_type: 'document_branding_profiles',
          resource_id: 'docbrand_system_root',
          created_at: new Date().toISOString(),
        }],
      },
    ]);
    const service = new GlobalSearchService(db, undefined, undefined, undefined, undefined, undefined, undefined, undefined, new AdminSearchProvider(db));
    const res = await service.globalSearch(makeUser({ isSuperAdmin: true, permissions: ['*'] }), { q: 'branding' });
    expect(res.results).toHaveLength(1);
    expect(res.results[0].title).toBe('Document Branding Updated — Document Branding Profiles');
    expect(res.results[0].subtitle).toContain('By System SuperAdmin');
    expect(res.results[0].code).toBeUndefined();
  });

  it('degrades gracefully when one search provider throws or rejects', async () => {
    const db = buildMockDb([
      {
        match: 'FROM cln_patients p',
        rows: [
          {
            id: 'pat_2',
            mrn: 'PAT-900',
            first_name: 'Ananya',
            last_name: 'Rao',
            gender: 'FEMALE',
            phone: '8888888888',
            is_active: true,
            age: 28,
            updated_at: new Date().toISOString(),
          },
        ],
      },
    ]);
    const brokenProvider = {
      providerKey: 'broken-mock',
      categories: ['other'] as const,
      entityTypes: ['ticket'] as const,
      search: jest.fn(async (): Promise<SearchResultItem[]> => {
        throw new Error('Simulated timeout');
      }),
    };

    const service = new GlobalSearchService(
      db,
      undefined,
      new DirectorySearchProvider(db),
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      brokenProvider as unknown as OperationsCommsSearchProvider,
    );

    const res = await service.globalSearch(makeUser({ isSuperAdmin: true, permissions: ['*'] }), { q: 'Ananya' });
    expect(res.partialFailures).toContain('broken-mock');
    expect(res.results).toHaveLength(1);
    expect(res.results[0].code).toBe('PAT-900');
  });
});
