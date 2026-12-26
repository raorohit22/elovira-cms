import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { MasterRegistryResponse } from '@elovira/contracts';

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

vi.mock('@/store/enterprise-context', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/store/enterprise-context')>();
  type StoreState = ReturnType<typeof actual.useEnterpriseContext.getState>;
  const storeProxy = function useEnterpriseContextProxy<T = StoreState>(
    selector?: (state: StoreState) => T,
  ): T | StoreState {
    const state = actual.useEnterpriseContext.getState();
    return selector ? selector(state) : state;
  };
  Object.assign(storeProxy, actual.useEnterpriseContext);
  return { ...actual, useEnterpriseContext: storeProxy };
});

import { APP_MODULE_REGISTRY, MODULE_CATEGORIES } from '@/config/module-registry';
import {
  buildDynamicMastersSections,
  getAuthorizedModuleCategories,
  getAuthorizedModules,
  resolveModuleForPath,
  resolveModuleLandingRoute,
  resolveModuleSidebarSections,
} from '@/config/module-navigation-resolvers';
import { MODULE_ROOT_DEFAULTS, MODULE_ROUTE_ALIASES } from '@/config/module-routes';
import { isRouteAuthorized } from '@/config/route-permissions';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { resetToHomeModule } from '@/hooks/use-active-module-navigation';
import { useAuthStore } from '@/store/auth';
import { useLayoutStore } from '@/store/layout';
import { useModuleStore } from '@/store/module-navigation';
import { ModulesDrawerBody } from '../ModulesDrawer';
import { ModulesHeaderTrigger } from '../ModulesHeaderTrigger';

const SUPER_ADMIN_USER = {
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

const PHARMACIST_USER = {
  id: 'usr_pharm',
  email: 'pharm@elovira.dev',
  fullName: 'Clinic Pharmacist',
  tenantId: 'clinic_1',
  roleIds: ['role_pharmacist'],
  roles: ['Pharmacist'],
  permissions: ['clinic:pharmacy:read'],
  isSuperAdmin: false,
  allowedBranches: ['br_1'],
  landingRoute: '/',
};

const PATIENT_USER = {
  id: 'usr_patient',
  email: 'patient@elovira.dev',
  fullName: 'Jane Patient',
  tenantId: 'clinic_1',
  roleIds: ['role_patient'],
  roles: ['Patient'],
  permissions: ['clinic:portal:read'],
  isSuperAdmin: false,
  allowedBranches: [],
  landingRoute: '/profile',
};

const MOCK_MASTER_REGISTRY: MasterRegistryResponse = {
  totalMasters: 2,
  totalCategories: 2,
  categories: [
    {
      category: 'geographic',
      label: 'Geographic Masters',
      description: 'Countries, states, cities & pincodes',
      icon: 'Globe',
      items: [
        {
          key: 'countries',
          name: 'Countries',
          singularName: 'Country',
          category: 'geographic',
          categoryLabel: 'Geographic Masters',
          description: 'ISO countries',
          icon: 'Globe',
          route: '/masters/geographic/countries',
          backingKind: 'domain-table',
          apiEndpoint: '/masters/countries',
          tenantScope: 'PLATFORM_SHARED',
          searchFields: ['name'],
          permissions: { read: ['masters.geographic.read'], create: [], update: [], archive: [], delete: [], importExport: [] },
          operations: ['list'],
          itemCount: 12,
          allowBulkStatus: false,
          isEnabled: true,
        },
      ],
    },
    {
      category: 'healthcare',
      label: 'Healthcare Masters',
      description: 'Departments & specialties',
      icon: 'Stethoscope',
      items: [
        {
          key: 'departments',
          name: 'Departments',
          singularName: 'Department',
          category: 'healthcare',
          categoryLabel: 'Healthcare Masters',
          description: 'Clinical departments',
          icon: 'Building2',
          route: '/masters/healthcare/departments',
          backingKind: 'domain-table',
          apiEndpoint: '/masters/departments',
          tenantScope: 'TENANT_SCOPED',
          searchFields: ['name'],
          permissions: { read: ['masters.healthcare.read'], create: [], update: [], archive: [], delete: [], importExport: [] },
          operations: ['list'],
          itemCount: 8,
          allowBulkStatus: true,
          isEnabled: true,
        },
      ],
    },
  ],
};

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
}

describe('Enterprise App Switcher Modules Drawer & Context Sidebar', () => {
  beforeEach(() => {
    useLayoutStore.getState().resetTheme();
    useModuleStore.setState({ activeModuleId: null, modulesDrawerOpen: false });
    useAuthStore.setState({ isAuthenticated: true, user: SUPER_ADMIN_USER });
  });

  it('catalogs 20 working Elovira modules across 6 categories without unimplemented inpatient placeholders', () => {
    expect(MODULE_CATEGORIES).toHaveLength(6);
    expect(APP_MODULE_REGISTRY).toHaveLength(20);

    const titles = APP_MODULE_REGISTRY.map((m) => m.title.toLowerCase());
    const omittedPlaceholders = [
      'ipd',
      'operation theatre',
      'cssd',
      'blood bank',
      'dietary',
      'house keeping',
      'laundry',
      'bio-medical waste',
      'vaccination',
      'ambulance',
    ];
    for (const forbidden of omittedPlaceholders) {
      expect(titles).not.toContain(forbidden);
    }
  });

  it('places the 3x3 Modules header trigger right after notifications and before ProfileDropdown', () => {
    const html = renderToStaticMarkup(
      <QueryClientProvider client={createTestQueryClient()}>
        <MemoryRouter initialEntries={['/']}>
          <Header />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    const notifIndex = html.indexOf('Notifications');
    const modulesIndex = html.indexOf('data-testid="modules-header-trigger"');
    const profileIndex = html.indexOf('data-title="Profile"');
    expect(notifIndex).toBeGreaterThan(-1);
    expect(modulesIndex).toBeGreaterThan(notifIndex);
    expect(profileIndex).toBeGreaterThan(modulesIndex);
    expect(html).not.toContain('data-testid="masters-header-trigger"');

    // Search trigger uses clamped flex width and scope selectors render lightweight dropdown menus (no <select>)
    expect(html).toContain('min-w-[160px]');
    expect(html).toContain('data-testid="header-language-dropdown"');
    expect(html).not.toContain('role="combobox"');
  });

  it('matches Header Modules button dimensions to Calendar/Notifications and renders two-tone animated emblems', () => {
    const triggerHtml = renderToStaticMarkup(
      <MemoryRouter>
        <ModulesHeaderTrigger />
      </MemoryRouter>,
    );
    expect(triggerHtml).toContain('h-4 w-4');
    expect(triggerHtml).toContain('data-slot="button"');

    const superCategories = getAuthorizedModuleCategories(SUPER_ADMIN_USER);
    const bodyHtml = renderToStaticMarkup(
      <ModulesDrawerBody
        categories={superCategories}
        activeModuleId="registrations"
        searchQuery=""
        onSelectModule={() => undefined}
      />,
    );
    expect(bodyHtml).toContain('animate-modules-cat-in');
    expect(bodyHtml).toContain('data-slot="elovira-animated-icon"');
    expect(bodyHtml).toContain('data-icon-key="patients"');
    expect(bodyHtml).toContain('elv-part-heartbeat');
    expect(bodyHtml).toContain('elv-part-spin');
    expect(bodyHtml).toContain('elv-part-clock-hand');
    expect(bodyHtml).toContain('elv-part-stroke-draw');

    // Verify Sheet transitions & proprietary @elovira/ui/icons CSS are imported by index.css
    const indexCss = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf8');
    const motionCss = readFileSync(resolve(process.cwd(), 'src/styles/motion.css'), 'utf8');
    expect(indexCss).toContain('@elovira/ui/icons.css');
    expect(indexCss).toContain('./styles/motion.css');
    expect(motionCss).toContain('sheet-slide-in-right');
    expect(motionCss).toContain('sheet-slide-out-right');
  });

  it('hides the Modules trigger when user has zero permitted clinic modules', () => {
    useAuthStore.setState({ isAuthenticated: true, user: PATIENT_USER });
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <ModulesHeaderTrigger />
      </MemoryRouter>,
    );
    expect(html).toBe('');
  });

  it('renders categorized 3-column grid and supports keyword search + RBAC scoping', () => {
    const superCategories = getAuthorizedModuleCategories(SUPER_ADMIN_USER);
    expect(superCategories).toHaveLength(6);

    const html = renderToStaticMarkup(
      <ModulesDrawerBody
        categories={superCategories}
        activeModuleId="masters"
        searchQuery=""
        onSelectModule={() => undefined}
      />,
    );

    expect(html).toContain('grid-cols-3');
    expect(html).toContain('Clinical &amp; Patient Care');
    expect(html).toContain('Diagnostics &amp; Pharmacy');
    expect(html).toContain('Finance &amp; Assets');
    expect(html).toContain('Workforce &amp; HR');
    expect(html).toContain('Analytics &amp; Governance');
    expect(html).toContain('Masters &amp; Setup');
    expect(html).toContain('data-testid="module-tile-masters"');
    expect(html).toContain('aria-current="true"');

    // Keyword matching reaches nested workflow titles like Expiry Alerts -> Inventory
    const expirySearch = getAuthorizedModuleCategories(SUPER_ADMIN_USER, 'Expiry Alerts');
    const matchedIds = expirySearch.flatMap((g) => g.modules.map((m) => m.id));
    expect(matchedIds).toEqual(['inventory']);

    // RBAC strictly constrains modules visible to a Pharmacist
    const pharmIds = getAuthorizedModules(PHARMACIST_USER).map((m) => m.id);
    expect(pharmIds).toContain('pharmacy');
    expect(pharmIds).toContain('inventory');
    expect(pharmIds).toContain('purchase');
    expect(pharmIds).not.toContain('billing');
    expect(pharmIds).not.toContain('opd');
  });

  it('synchronizes active module from URL and keeps shared routes sticky', () => {
    // Supports both canonical /<module>/<submenu> URLs and legacy bookmarks
    expect(resolveModuleForPath('/laboratory/lab-tests', null, SUPER_ADMIN_USER)).toBe('laboratory');
    expect(resolveModuleForPath('/clinical/lab-tests', null, SUPER_ADMIN_USER)).toBe('laboratory');
    expect(resolveModuleForPath('/pharmacy/inventory/purchase-orders', null, SUPER_ADMIN_USER)).toBe('purchase');
    expect(resolveModuleForPath('/duty-roster/doctor-schedules', null, SUPER_ADMIN_USER)).toBe('duty-roster');
    expect(resolveModuleForPath('/clinic/doctors/doctor-schedule', null, SUPER_ADMIN_USER)).toBe('duty-roster');
    expect(resolveModuleForPath('/clinic/doctors', null, SUPER_ADMIN_USER)).toBe('opd');
    expect(resolveModuleForPath('/employee/doctors', null, SUPER_ADMIN_USER)).toBe('employee');
    expect(resolveModuleForPath('/masters/geographic/pincodes', null, SUPER_ADMIN_USER)).toBe('masters');
    expect(resolveModuleForPath('/logs/security-audit', null, SUPER_ADMIN_USER)).toBe('logs');
    expect(resolveModuleForPath('/setup/users', null, SUPER_ADMIN_USER)).toBe('setup');

    // Navigating to shared `/notifications` keeps user's current module sticky
    expect(resolveModuleForPath('/notifications', 'masters', SUPER_ADMIN_USER)).toBe('masters');
    expect(resolveModuleForPath('/', 'billing', SUPER_ADMIN_USER)).toBe('billing');

    // Every non-Master module remaps submenus & landing URLs under `/<moduleId>/...`
    for (const mod of APP_MODULE_REGISTRY) {
      expect(MODULE_ROOT_DEFAULTS[mod.id]).toBeTruthy();
      const landing = resolveModuleLandingRoute(mod, SUPER_ADMIN_USER);
      expect(landing.startsWith(`/${mod.id}`)).toBe(true);
      if (mod.id === 'masters') continue;
      const sections = resolveModuleSidebarSections(mod.id, SUPER_ADMIN_USER);
      for (const sec of sections) {
        for (const item of sec.items) {
          if (item.path && item.path !== '/') {
            expect(item.path.startsWith(`/${mod.id}/`)).toBe(true);
          }
          for (const child of item.children ?? []) {
            if (child.path && child.path !== '/') {
              expect(child.path.startsWith(`/${mod.id}/`)).toBe(true);
            }
          }
        }
      }
    }

    // Verify every canonical module alias maps to a real route file on disk
    for (const alias of MODULE_ROUTE_ALIASES) {
      expect(alias.canonicalPath.startsWith(`/${alias.moduleId}/`)).toBe(true);
      expect(existsSync(resolve(process.cwd(), 'src/routes', `${alias.sourceRouteKey}.tsx`))).toBe(true);
    }

    // RBAC enforces underlying route permissions on canonical `/<module>/<submenu>` URLs
    expect(isRouteAuthorized('/billing/invoices', SUPER_ADMIN_USER)).toBe(true);
    expect(isRouteAuthorized('/billing/invoices', PHARMACIST_USER)).toBe(false);
    expect(isRouteAuthorized('/inventory/stock-management', PHARMACIST_USER)).toBe(true);
    expect(isRouteAuthorized('/profile', PATIENT_USER)).toBe(true);
    expect(isRouteAuthorized('/setup/profile', PATIENT_USER)).toBe(true);
  });

  it('keeps ProfileDropdown focused on My Profile (/setup/profile) and Log Out only', () => {
    const profileSource = readFileSync(resolve(process.cwd(), 'src/components/common/ProfileDropdown.tsx'), 'utf8');
    expect(profileSource).toContain('to="/setup/profile"');
    expect(profileSource).toContain('My Profile');
    expect(profileSource).toContain('Log Out');
    expect(profileSource).not.toContain('Account Settings');
    expect(profileSource).not.toContain('Appearance &');
    expect(profileSource).not.toContain('Transactions');
  });

  it('renders Masters switcher and dynamic Master catalogs inside Left Sidebar when /masters is active', () => {
    const sections = buildDynamicMastersSections(MOCK_MASTER_REGISTRY);
    expect(sections[0].items[0].path).toBe('/masters');
    expect(sections[1].items.map((g) => g.title)).toEqual(['Geographic Masters', 'Healthcare Masters']);
    expect(sections[1].items[0].children?.[0].path).toBe('/masters/geographic/countries');

    const sidebarHtml = renderToStaticMarkup(
      <QueryClientProvider client={createTestQueryClient()}>
        <MemoryRouter initialEntries={['/masters']}>
          <Sidebar />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(sidebarHtml).toContain('data-testid="sidebar-module-switcher"');
    expect(sidebarHtml).toContain('Masters');
    expect(sidebarHtml).toContain('Dashboard');
    expect(sidebarHtml).toContain('href="/masters"');
  });

  it('resets active module back to Registrations Dashboard on brand logo click', () => {
    useModuleStore.setState({ activeModuleId: 'masters' });
    resetToHomeModule(SUPER_ADMIN_USER);
    expect(useModuleStore.getState().activeModuleId).toBe('registrations');

    const sidebarHtml = renderToStaticMarkup(
      <QueryClientProvider client={createTestQueryClient()}>
        <MemoryRouter initialEntries={['/']}>
          <Sidebar />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(sidebarHtml).toContain('data-testid="sidebar-brand-logo-link"');
    expect(sidebarHtml).toContain('Registrations');
    expect(sidebarHtml).toContain('bg-[var(--sidebar-active-bg)]');
  });

  it('falls back cleanly to self-service NAVIGATION_REGISTRY sections when user has zero modules', () => {
    const sections = resolveModuleSidebarSections(null, PATIENT_USER);
    const titles = sections.flatMap((s) => s.items.map((i) => i.title));
    expect(titles).toContain('Dashboard');
    expect(titles).toContain('My Profile');
  });
});
