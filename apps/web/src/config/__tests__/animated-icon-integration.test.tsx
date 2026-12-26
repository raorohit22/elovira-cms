import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { hasAnimatedIcon } from '@elovira/ui/icons';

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

import {
  resolveDashboardViewAnimatedIconKey,
  resolveModuleAnimatedIconKey,
  resolveNavAnimatedIconKey,
} from '@/config/animated-icon-map';
import { APP_MODULE_REGISTRY, MODULE_CATEGORIES } from '@/config/module-registry';
import { NAVIGATION_REGISTRY } from '@/config/navigation';
import type { NavSection } from '@/types/navigation';
import { EntityTypeIcon } from '@/features/global-search/components/search-entity-icons';
import { CATEGORY_META } from '@/features/notifications/utils/notification-presentation';
import { DASHBOARD_VIEWS } from '@/features/dashboard-command/constants/dashboard-catalog';
import { DashboardViewTabs } from '@/features/dashboard-command/components/DashboardViewTabs';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { ModuleEmblem } from '@/features/modules/components/ModuleEmblem';
import { useAuthStore } from '@/store/auth';
import { useLayoutStore } from '@/store/layout';
import { useModuleStore } from '@/store/module-navigation';

const ADMIN_SUBJECT = {
  id: 'usr_superadmin',
  email: 'admin@elovira.dev',
  fullName: 'System SuperAdmin',
  tenantId: 'system',
  roleIds: ['role_superadmin'],
  roles: ['SuperAdmin'],
  permissions: ['*'],
  isSuperAdmin: true,
  allowedBranches: ['*'],
  landingRoute: '/',
};

describe('Phase 5 — Proprietary Animated Icons Production Integration (ELV-82)', () => {
  beforeEach(() => {
    useLayoutStore.getState().resetTheme();
    useModuleStore.setState({ activeModuleId: 'registrations', modulesDrawerOpen: false });
    useAuthStore.setState({ isAuthenticated: true, user: ADMIN_SUBJECT });
  });

  it('maps all 20 modules and all 10 dashboard views to valid @elovira/ui/icons keys', () => {
    expect(APP_MODULE_REGISTRY).toHaveLength(20);
    for (const mod of APP_MODULE_REGISTRY) {
      const iconKey = resolveModuleAnimatedIconKey(mod.id);
      expect(hasAnimatedIcon(iconKey)).toBe(true);
      const html = renderToStaticMarkup(<ModuleEmblem moduleId={mod.id} />);
      expect(html).toContain(`data-icon-key="${iconKey}"`);
    }

    expect(DASHBOARD_VIEWS).toHaveLength(10);
    for (const view of DASHBOARD_VIEWS) {
      const iconKey = resolveDashboardViewAnimatedIconKey(view.id);
      expect(hasAnimatedIcon(iconKey)).toBe(true);
    }
  });

  it('resolves navigation items, overview roots, and unique Masters child submenu icons', () => {
    expect(resolveNavAnimatedIconKey({ id: 'dash_overview', path: '/' })).toBe('dashboard');
    expect(resolveNavAnimatedIconKey({ id: 'opd_overview', path: '/opd' })).toBe('dashboard');
    expect(resolveNavAnimatedIconKey({ id: 'clinic_patients' })).toBe('patients');
    expect(resolveNavAnimatedIconKey({ id: 'clinic_practitioners' })).toBe('doctors');
    expect(resolveNavAnimatedIconKey({ id: 'doc_rx', path: '/doctors-prescriptions' })).toBe('prescriptions');
    expect(resolveNavAnimatedIconKey({ id: 'mst_grp_geographic' })).toBe('branches');
    expect(resolveNavAnimatedIconKey({ id: 'mst_grp_medical-catalog' })).toBe('pharmacy');

    // Every child item inside each Masters category resolves to a distinct animated icon (zero repeats per category)
    const mastersCategories: readonly (readonly string[])[] = [
      ['countries', 'states', 'cities', 'pincodes'],
      ['specialties', 'departments', 'designations', 'qualifications', 'doctors-directory'],
      ['diagnoses', 'symptoms', 'allergens', 'procedures', 'blood-groups'],
      ['medicines', 'drug-categories', 'dosage-forms', 'routes', 'uoms', 'pharmacy-stores', 'suppliers', 'supplier-categories'],
      ['lab-tests', 'test-categories', 'specimen-types', 'reference-ranges', 'imaging-modalities'],
      ['payment-methods', 'expense-categories', 'insurance-providers', 'tax-categories', 'currencies'],
      ['services', 'service-categories', 'service-packages', 'consultation-types', 'cancellation-reasons'],
    ];
    for (const groupKeys of mastersCategories) {
      const resolvedIcons = groupKeys.map((k) => resolveNavAnimatedIconKey({ id: `mst_item_${k}` }));
      expect(resolvedIcons.every((k) => k && hasAnimatedIcon(k))).toBe(true);
      expect(new Set(resolvedIcons).size).toBe(groupKeys.length);
    }
  });

  it('guarantees every menu and child submenu across all 20 modules and global nav resolves to a unique sibling icon', () => {
    const assertUniqueSections = (sections: readonly NavSection[]) => {
      for (const sec of sections) {
        const siblingIcons = sec.items.map((item) => resolveNavAnimatedIconKey(item));
        expect(siblingIcons.every((k) => k && hasAnimatedIcon(k))).toBe(true);
        expect(new Set(siblingIcons).size).toBe(sec.items.length);

        const checkChildren = (items: readonly typeof sec.items[number][]) => {
          for (const item of items) {
            if (item.children?.length) {
              const childIcons = item.children.map((c) => resolveNavAnimatedIconKey(c));
              expect(childIcons.every((k) => k && hasAnimatedIcon(k))).toBe(true);
              expect(new Set(childIcons).size).toBe(item.children.length);
              checkChildren(item.children);
            }
          }
        };
        checkChildren(sec.items);
      }
    };

    for (const mod of APP_MODULE_REGISTRY) {
      assertUniqueSections(mod.sections);
    }
    assertUniqueSections(NAVIGATION_REGISTRY);
  });

  it('renders Header Calendar & Notifications actions, Sidebar nav items, and DashboardViewTabs with animated icons', () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const headerHtml = renderToStaticMarkup(
      <QueryClientProvider client={qc}>
        <MemoryRouter initialEntries={['/']}>
          <Header />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(headerHtml).toContain('data-icon-key="appointments"');
    expect(headerHtml).toContain('data-icon-key="notifications"');

    const sidebarHtml = renderToStaticMarkup(
      <QueryClientProvider client={qc}>
        <MemoryRouter initialEntries={['/registrations/patients']}>
          <Sidebar />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(sidebarHtml).toContain('data-slot="elovira-animated-icon"');
    expect(sidebarHtml).toContain('data-icon-key="patients"');
    expect(sidebarHtml).toContain('width="22"');

    const tabsHtml = renderToStaticMarkup(
      <MemoryRouter>
        <DashboardViewTabs views={DASHBOARD_VIEWS} activeView="clinical" onSelectView={() => undefined} />
      </MemoryRouter>,
    );
    expect(tabsHtml).toContain('data-icon-key="encounters"');
    expect(tabsHtml).toContain('data-active="true"');
  });

  it('replaces domain metadata, Global Search entity icons & Notification categories with valid animated icons', () => {
    for (const cat of MODULE_CATEGORIES) {
      expect(hasAnimatedIcon(cat.icon)).toBe(true);
    }
    for (const mod of APP_MODULE_REGISTRY) {
      expect(hasAnimatedIcon(mod.icon)).toBe(true);
    }
    for (const view of DASHBOARD_VIEWS) {
      expect(hasAnimatedIcon(view.icon)).toBe(true);
    }
    for (const meta of Object.values(CATEGORY_META)) {
      expect(hasAnimatedIcon(meta.iconKey)).toBe(true);
    }
    const entityHtml = renderToStaticMarkup(
      <div>
        <EntityTypeIcon entityType="patient" />
        <EntityTypeIcon entityType="appointment" />
        <EntityTypeIcon entityType="medicine" />
        <EntityTypeIcon entityType="invoice" />
      </div>,
    );
    expect(entityHtml).toContain('data-icon-key="patients"');
    expect(entityHtml).toContain('data-icon-key="appointments"');
    expect(entityHtml).toContain('data-icon-key="pharmacy"');
    expect(entityHtml).toContain('data-icon-key="billing"');
  });
});
