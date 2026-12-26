/**
 * @fileoverview Vitest Suite for Header Masters Trigger Placement, Route Policies & Masters Drawer
 */

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { MasterRegistryCategoryGroup } from '@elovira/contracts';
import { Header } from '@/components/layout/Header';
import { isRouteAuthorized } from '@/config/route-permissions';
import { useAuthStore, type AuthUser } from '@/store/auth';
import { MastersDrawerNavBody } from '../MastersDrawer';
import { filterMasterCategories } from '../../utils/master-filter';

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

function setTestUser(overrides: Partial<AuthUser>) {
  useAuthStore.setState({
    isAuthenticated: true,
    user: {
      id: 'usr_test',
      email: 'user@elovira.dev',
      fullName: 'Test User',
      tenantId: 'system',
      roleIds: ['role_admin'],
      roles: ['Administrator'],
      permissions: ['*'],
      isSuperAdmin: true,
      allowedBranches: ['*'],
      landingRoute: '/',
      ...overrides,
    },
  });
}

const SAMPLE_CATEGORIES: MasterRegistryCategoryGroup[] = [
  {
    category: 'geographic',
    label: 'Geographic Masters',
    description: 'Locations',
    icon: 'Globe',
    items: [
      {
        key: 'countries',
        name: 'Countries',
        singularName: 'Country',
        category: 'geographic',
        categoryLabel: 'Geographic Masters',
        description: 'ISO codes and dialing prefixes',
        icon: 'Flag',
        route: '/masters/geographic/countries',
        legacyRoutes: ['/countries'],
        backingKind: 'domain-table',
        apiEndpoint: '/clinic/geographic/countries',
        tenantScope: 'PLATFORM_SHARED',
        searchFields: ['code', 'name'],
        permissions: { read: ['masters.geographic.read'], create: [], update: [], archive: [], delete: [], importExport: [] },
        operations: ['list'],
        itemCount: 8,
        allowBulkStatus: false,
        isEnabled: true,
      },
    ],
  },
  {
    category: 'clinical',
    label: 'Clinical Masters',
    description: 'Terminologies and complaints',
    icon: 'Stethoscope',
    items: [
      {
        key: 'symptoms',
        name: 'Symptoms & Chief Complaints',
        singularName: 'Symptom',
        category: 'clinical',
        categoryLabel: 'Clinical Masters',
        description: 'Standardized triage complaints',
        icon: 'Thermometer',
        route: '/masters/clinical/symptoms',
        backingKind: 'reference-table',
        tableCode: 'SYMPTOMS',
        apiEndpoint: '/masters/lookups/SYMPTOMS',
        tenantScope: 'PLATFORM_SHARED',
        searchFields: ['code', 'label'],
        permissions: { read: ['masters.clinical.read'], create: [], update: [], archive: [], delete: [], importExport: [] },
        operations: ['list'],
        itemCount: 14,
        allowBulkStatus: true,
        isEnabled: true,
      },
    ],
  },
];

describe('Header Masters Trigger & Navigation Drawer (ELV-45)', () => {
  beforeEach(() => {
    setTestUser({ isSuperAdmin: true, permissions: ['*'] });
  });

  it('replaces standalone Masters trigger with 3x3 Modules trigger between Notifications and Profile dropdown', () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const html = renderToStaticMarkup(
      <QueryClientProvider client={qc}>
        <MemoryRouter>
          <Header onMenuToggle={vi.fn()} />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    const notifIdx = html.indexOf('Notifications');
    const modulesIdx = html.indexOf('data-testid="modules-header-trigger"');
    const profileIdx = html.indexOf('data-title="Profile"');

    expect(notifIdx).toBeGreaterThan(-1);
    expect(modulesIdx).toBeGreaterThan(notifIdx);
    expect(profileIdx).toBeGreaterThan(modulesIdx);
    expect(html).not.toContain('data-testid="masters-header-trigger"');
  });

  it('hides Masters header trigger when user has zero master permissions', () => {
    setTestUser({
      isSuperAdmin: false,
      roles: ['Patient'],
      permissions: ['patient:portal:read'],
    });
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const html = renderToStaticMarkup(
      <QueryClientProvider client={qc}>
        <MemoryRouter>
          <Header onMenuToggle={vi.fn()} />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(html).not.toContain('data-testid="masters-header-trigger"');
  });

  it('filters categories by keyword and renders active navigation states and badge counts', () => {
    const filtered = filterMasterCategories(SAMPLE_CATEGORIES, 'symptom');
    expect(filtered).toHaveLength(1);
    expect(filtered[0].items[0].key).toBe('symptoms');

    const html = renderToStaticMarkup(
      <MastersDrawerNavBody
        categories={SAMPLE_CATEGORIES}
        searchQuery=""
        pathname="/masters/clinical/symptoms"
        collapsedGroups={{}}
        isLoading={false}
        isError={false}
        onRetry={vi.fn()}
        onToggleGroup={vi.fn()}
        onNavigate={vi.fn()}
      />,
    );
    expect(html).toContain('Geographic Masters');
    expect(html).toContain('Clinical Masters');
    expect(html).toContain('data-testid="master-nav-symptoms"');
    expect(html).toContain('14');
    expect(html).toContain('bg-primary/10 text-primary');
  });

  it('enforces granular /masters route authorization policies', () => {
    const labTech: AuthUser = {
      id: 'usr_lab',
      email: 'lab@elovira.dev',
      fullName: 'Lab Tech',
      tenantId: 't1',
      roleIds: ['role_lab_tech'],
      roles: ['Lab Technician'],
      permissions: ['masters.laboratory.read', 'clinic:lab:read'],
      isSuperAdmin: false,
    };
    expect(isRouteAuthorized('/masters/laboratory/tests', labTech)).toBe(true);
    expect(isRouteAuthorized('/masters/financial/payment-methods', labTech)).toBe(false);

    const orgAdmin: AuthUser = {
      id: 'usr_admin',
      email: 'admin@elovira.dev',
      fullName: 'Org Admin',
      tenantId: 't1',
      roleIds: ['role_org_admin'],
      roles: ['Admin'],
      permissions: ['clinic:*', 'regional:*', 'localization:*', 'settings:*'],
      isSuperAdmin: false,
    };
    for (const canonicalRoute of [
      '/masters/geographic/countries',
      '/masters/geographic/states',
      '/masters/geographic/cities',
      '/masters/geographic/pincodes',
      '/masters/healthcare/doctors',
      '/masters/healthcare/specialties',
      '/masters/healthcare/departments',
      '/masters/healthcare/designations',
      '/masters/financial/tax-categories',
      '/masters/financial/currencies',
      '/masters/services/tariffs',
      '/masters/services/packages',
    ]) {
      expect(isRouteAuthorized(canonicalRoute, orgAdmin)).toBe(true);
    }
  });
});
