/**
 * @fileoverview Vitest Suite for Reusable Master CRUD Components, Configs & Live Option Hooks
 */

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mergeCurrentOption } from '@/lib/hooks/use-master-options';
import { useAuthStore, type AuthUser } from '@/store/auth';
import { REFERENCE_MASTER_CONFIGS } from '../../config/reference-master-configs';
import { MasterWorkspacePage } from '../MasterWorkspacePage';
import type { MasterRegistryEntry } from '@elovira/contracts';

vi.mock('@/store/auth', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/store/auth')>();
  type StoreState = ReturnType<typeof actual.useAuthStore.getState>;
  const storeProxy = function useAuthStoreProxy<T = StoreState>(
    selector?: (state: StoreState) => T,
  ): T | StoreState {
    const state = actual.useAuthStore.getState();
    return selector ? selector(state) : state;
  };
  Object.assign(storeProxy, actual.useAuthStore);
  return { ...actual, useAuthStore: storeProxy };
});

function setUser(overrides: Partial<AuthUser>) {
  useAuthStore.setState({
    isAuthenticated: true,
    user: {
      id: 'usr_1',
      email: 'u@elovira.dev',
      fullName: 'User',
      tenantId: 't1',
      roleIds: ['role_1'],
      roles: ['User'],
      permissions: ['*'],
      isSuperAdmin: true,
      ...overrides,
    },
  });
}

describe('Enterprise Master CRUD Components & Options Helpers (ELV-46..ELV-48)', () => {
  beforeEach(() => setUser({ isSuperAdmin: true, permissions: ['*'] }));

  it('merges legacy option values cleanly without duplicating active master choices', () => {
    const active = [
      { value: 'Cardiology', label: 'Cardiology' },
      { value: 'Pediatrics', label: 'Pediatrics' },
    ];
    expect(mergeCurrentOption(active, 'Cardiology')).toHaveLength(2);
    expect(mergeCurrentOption(active, 'Legacy Unit')).toEqual([
      { value: 'Legacy Unit', label: 'Legacy Unit' },
      ...active,
    ]);
  });

  it('defines all 14 reference-table master configurations cleanly', () => {
    const keys = Object.keys(REFERENCE_MASTER_CONFIGS);
    expect(keys).toHaveLength(14);
    expect(keys).toContain('blood-groups');
    expect(keys).toContain('imaging-modalities');
    expect(keys).toContain('consultation-types');
  });

  it('gates Create and CSV Import controls in MasterWorkspacePage strictly by RBAC permissions', () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const entry: MasterRegistryEntry = {
      key: 'symptoms',
      name: 'Symptoms',
      singularName: 'Symptom',
      category: 'clinical',
      categoryLabel: 'Clinical Masters',
      description: 'Clinical triage symptoms',
      icon: 'Thermometer',
      route: '/masters/clinical/symptoms',
      backingKind: 'reference-table',
      tableCode: 'SYMPTOMS',
      apiEndpoint: '/masters/lookups/SYMPTOMS',
      tenantScope: 'PLATFORM_SHARED',
      searchFields: ['code', 'label'],
      permissions: {
        read: ['masters.clinical.read'],
        create: ['masters.clinical.write'],
        update: ['masters.clinical.write'],
        archive: ['masters.clinical.write'],
        delete: ['masters.clinical.write'],
        importExport: ['masters.data.import'],
      },
      operations: ['list', 'view', 'create', 'import', 'export'],
      itemCount: 1,
      allowBulkStatus: true,
      isEnabled: true,
    };

    setUser({ isSuperAdmin: false, permissions: ['masters.clinical.read'] });
    const readOnlyHtml = renderToStaticMarkup(
      <QueryClientProvider client={qc}>
        <MemoryRouter>
          <MasterWorkspacePage
            title="Symptoms"
            categoryLabel="Clinical Masters"
            description="Triage"
            entry={entry}
            data={[{ code: 'FEVER', status: 'Active' }]}
            columns={[]}
            onAdd={vi.fn()}
            onOpenImport={vi.fn()}
            onExportCsv={vi.fn()}
          />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(readOnlyHtml).not.toContain('New Record');
    expect(readOnlyHtml).not.toContain('Import CSV');

    setUser({ isSuperAdmin: false, permissions: ['masters.clinical.read', 'masters.clinical.write', 'masters.data.import'] });
    const writeHtml = renderToStaticMarkup(
      <QueryClientProvider client={qc}>
        <MemoryRouter>
          <MasterWorkspacePage
            title="Symptoms"
            categoryLabel="Clinical Masters"
            description="Triage"
            entry={entry}
            data={[{ code: 'FEVER', status: 'Active' }]}
            columns={[]}
            addLabel="Add Symptom"
            onAdd={vi.fn()}
            onOpenImport={vi.fn()}
            onExportCsv={vi.fn()}
          />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(writeHtml).toContain('Add Symptom');
    expect(writeHtml).toContain('Import CSV');
  });
});
