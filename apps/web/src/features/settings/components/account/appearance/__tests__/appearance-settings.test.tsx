/**
 * @fileoverview Enterprise Settings -> Appearance & Personalization Test Suite
 */

import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';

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

vi.mock('@/store/layout', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/store/layout')>();
  type StoreState = ReturnType<typeof actual.useLayoutStore.getState>;
  const storeProxy = function useLayoutStoreProxy<T = StoreState>(
    selector?: (state: StoreState) => T,
  ): T | StoreState {
    const state = actual.useLayoutStore.getState();
    return selector ? selector(state) : state;
  };
  Object.assign(storeProxy, actual.useLayoutStore);
  return { ...actual, useLayoutStore: storeProxy };
});

import { AppLayout } from '@/components/layout/AppLayout';
import { NAVIGATION_REGISTRY, flattenNavigationItems } from '@/config/navigation';
import { isRouteAuthorized } from '@/config/route-permissions';
import { filterNavigationSections } from '@/lib/navigation-filter';
import { SettingsLayout } from '@/features/settings/components/layout/SettingsLayout';
import {
  normalizeSidebarColor,
  normalizeTopbarColor,
  resolveThemeMode,
} from '@/lib/appearance-runtime';
import { useAuthStore } from '@/store/auth';
import { useEnterpriseContext } from '@/store/enterprise-context';
import { useLayoutStore } from '@/store/layout';
import { AppearanceSettingsView } from '../AppearanceSettingsView';

function withProviders(node: React.ReactNode, initialPath = '/appearance-settings'): string {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return renderToStaticMarkup(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[initialPath]}>{node}</MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Appearance & Personalization Settings Suite', () => {
  beforeEach(() => {
    useLayoutStore.getState().resetTheme();
    useAuthStore.setState({
      isAuthenticated: true,
      isLoading: false,
      error: null,
      errorCode: null,
      user: {
        id: 'usr_doc_1',
        email: 'dr.smith@elovira.dev',
        fullName: 'Dr. Marcus Smith',
        tenantId: 'system',
        roles: ['role_doctor'],
        permissions: ['clinic:doctor-portal:*', 'clinic:patients:*'],
        isSuperAdmin: false,
        isActive: true,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
    });
  });

  it('removes the global floating ThemeCustomizer button while preserving AppLayout shell', () => {
    const html = withProviders(<AppLayout />, '/profile-settings');
    expect(html).not.toContain('Open Theme Customizer');
    expect(html).not.toContain('Theme Customizer');
  });

  it('resolves light/dark/system theme modes and persists layout, density, radius, and accessibility state', () => {
    expect(resolveThemeMode('light')).toBe('light');
    expect(resolveThemeMode('dark')).toBe('dark');
    expect(resolveThemeMode('system')).toBe('light');
    expect(normalizeSidebarColor('gradientsidebar1')).toBe('light');
    expect(normalizeTopbarColor('gradienttopbar1')).toBe('white');

    const store = useLayoutStore.getState();
    store.setThemeMode('dark');
    store.setLayoutMode('mini');
    store.setSidebarColor('sidebar4');
    store.setTopbarColor('topbar3');
    store.setThemeColor('teal');
    store.setContentDensity('ultra-compact');
    store.setTableRowDensity('compact');
    store.setDefaultPageSize(50);
    store.setPageWidthMode('wide');
    store.setDefaultFilterBehavior('reset');
    store.setDashboardDensity('ultra-compact');
    store.setToolbarMode('expanded');
    store.setBorderRadius('rounded');
    store.setReducedMotion('reduce');
    store.setHighContrast(true);
    store.setFontScale('large');

    const updated = useLayoutStore.getState();
    expect(updated.themeMode).toBe('dark');
    expect(updated.resolvedTheme).toBe('dark');
    expect(updated.layoutMode).toBe('mini');
    expect(updated.sidebarColor).toBe('sidebar4');
    expect(updated.topbarColor).toBe('topbar3');
    expect(updated.themeColor).toBe('teal');
    expect(updated.contentDensity).toBe('ultra-compact');
    expect(updated.tableRowDensity).toBe('compact');
    expect(updated.defaultPageSize).toBe(50);
    expect(updated.pageWidthMode).toBe('wide');
    expect(updated.defaultFilterBehavior).toBe('reset');
    expect(updated.dashboardDensity).toBe('ultra-compact');
    expect(updated.toolbarMode).toBe('expanded');
    expect(updated.borderRadius).toBe('rounded');
    expect(updated.reducedMotion).toBe('reduce');
    expect(updated.highContrast).toBe(true);
    expect(updated.fontScale).toBe('large');

    updated.resetTheme({ themeMode: 'system', contentDensity: 'compact' });
    const reset = useLayoutStore.getState();
    expect(reset.themeMode).toBe('system');
    expect(reset.contentDensity).toBe('compact');
    expect(reset.defaultPageSize).toBe(25);
    expect(reset.pageWidthMode).toBe('standard');
    expect(reset.layoutMode).toBe('default');
    expect(reset.highContrast).toBe(false);
  });

  it('exposes /appearance-settings across unified navigation & routes without rendering a second Settings sidebar', () => {
    const doctorUser = useAuthStore.getState().user!;
    expect(isRouteAuthorized('/appearance-settings', doctorUser)).toBe(true);

    const navPaths = flattenNavigationItems(filterNavigationSections(NAVIGATION_REGISTRY, doctorUser)).map(
      (i) => i.path,
    );
    expect(navPaths).toContain('/appearance-settings');

    const settingsHtml = withProviders(
      <SettingsLayout title="Appearance & Personalization">
        <div>Appearance Body</div>
      </SettingsLayout>,
      '/appearance-settings',
    );
    expect(settingsHtml).toContain('Appearance &amp; Personalization');
    expect(settingsHtml).not.toContain('Account Settings');
    expect(settingsHtml).not.toContain('Website Settings');
  });

  it('shows Personal Preferences to clinicians and gates Organization Defaults & Branding via IAM permissions', () => {
    const doctorHtml = withProviders(<AppearanceSettingsView />, '/appearance-settings');
    expect(doctorHtml).toContain('Color Mode &amp; Theme Palette');
    expect(doctorHtml).toContain('Navigation &amp; Shell Layout');
    expect(doctorHtml).toContain('Interface Density &amp; Surface Geometry');
    expect(doctorHtml).toContain('Ultra Compact');
    expect(doctorHtml).toContain('Data Tables, Workspace Width &amp; Dashboard Preferences');
    expect(doctorHtml).toContain('Saved Table Views &amp; Filter Presets');
    expect(doctorHtml).toContain('Accessibility &amp; Readability');
    expect(doctorHtml).not.toContain('Gradient Schemes');
    expect(doctorHtml).not.toContain('Organization Defaults &amp; Branding');

    useAuthStore.setState({
      user: {
        ...useAuthStore.getState().user!,
        id: 'usr_orgadmin',
        roles: ['role_org_admin'],
        permissions: ['branding:read', 'branding:write', 'settings:*'],
      },
    });
    const adminHtml = withProviders(<AppearanceSettingsView />, '/appearance-settings');
    expect(adminHtml).toContain('Personal Preferences');
    expect(adminHtml).toContain('Organization Defaults &amp; Branding');
  });

  it('surfaces organization brand palette lock notice while keeping accessibility customizable', () => {
    useEnterpriseContext.setState({
      branding: {
        ...useEnterpriseContext.getState().branding,
        appTitle: 'Elovira Medical Group',
        enforceOrgPalette: true,
      },
    });

    const html = withProviders(<AppearanceSettingsView />, '/appearance-settings');
    expect(html).toContain('governed by your organization');
    expect(html).toContain('Elovira Medical Group');
    expect(html).toContain('Accessibility &amp; Readability');

    useEnterpriseContext.setState({
      branding: {
        ...useEnterpriseContext.getState().branding,
        enforceOrgPalette: false,
      },
    });
  });
});
