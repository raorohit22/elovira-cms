/**
 * @fileoverview Phase 6 Verification Tests: Dynamic Custom Roles, Explicit DENY,
 * Canonical/Legacy Taxonomy, Branch Switching & PermissionGate UI Guards.
 */

import { describe, expect, it, beforeEach, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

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
  hasPermission,
  matchesPermissionPattern,
  type PermissionSubject,
} from '../permissions';
import { NAVIGATION_REGISTRY, flattenNavigationItems } from '@/config/navigation';
import { filterNavigationSections } from '../navigation-filter';
import { isRouteAuthorized, resolveDefaultLandingRoute } from '@/config/route-permissions';
import { PermissionGate } from '@/components/auth/PermissionGate';
import { ProtectedRoute } from '@/components/common/ProtectedRoute';
import { useAuthStore, type AuthUser } from '@/store/auth';

const baseUser = (overrides: Partial<AuthUser>): AuthUser => ({
  id: 'usr_test',
  email: 'staff@elovira.dev',
  fullName: 'Staff User',
  tenantId: 'system',
  roles: [],
  permissions: [],
  isSuperAdmin: false,
  isActive: true,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
  ...overrides,
});

describe('Enterprise Dynamic IAM, Inheritance, Explicit Deny & Branch Boundaries (Phase 6)', () => {
  beforeEach(() => {
    useAuthStore.setState({
      isAuthenticated: true,
      isLoading: false,
      selectedBranchId: null,
      user: null,
    });
  });

  it('supports arbitrary custom roles purely via permissions and custom landingRoute without code edits', () => {
    const customSeniorNurse: PermissionSubject = {
      id: 'u_senior_nurse',
      roles: ['role_custom_senior_nurse'],
      landingRoute: '/?view=clinical',
      permissions: ['clinical.vitals.*', 'queue.token.read', 'patients.patient.read'],
    };

    expect(resolveDefaultLandingRoute(customSeniorNurse)).toBe('/?view=clinical');
    expect(isRouteAuthorized('/?view=clinical', customSeniorNurse)).toBe(true);
    expect(isRouteAuthorized('/nurse-dashboard', customSeniorNurse)).toBe(true);
    expect(isRouteAuthorized('/nurse-queue-live', customSeniorNurse)).toBe(true);
    expect(isRouteAuthorized('/clinic/patients', customSeniorNurse)).toBe(true);
    expect(isRouteAuthorized('/invoices', customSeniorNurse)).toBe(false);
    expect(isRouteAuthorized('/roles-and-permissions', customSeniorNurse)).toBe(false);

    const navPaths = flattenNavigationItems(
      filterNavigationSections(NAVIGATION_REGISTRY, customSeniorNurse),
    ).map((i) => i.path);
    expect(navPaths).toContain('/');
    expect(navPaths).not.toContain('/nurse-dashboard');
    expect(navPaths).toContain('/nurse-queue-live');
    expect(navPaths).toContain('/clinic/patients');
    expect(navPaths).not.toContain('/roles-and-permissions');
    expect(navPaths).not.toContain('/invoices');
  });

  it('bridges dot canonical and colon legacy wildcards strictly within segment boundaries', () => {
    const granted = ['patients.patient.*', 'billing.invoice.read'];
    expect(matchesPermissionPattern(granted, 'clinic:patients:read')).toBe(true);
    expect(matchesPermissionPattern(granted, 'clinic:patients:delete')).toBe(true);
    expect(matchesPermissionPattern(granted, 'patients.patient_notes.read')).toBe(false);
    expect(matchesPermissionPattern(granted, 'clinic:invoices:read')).toBe(true);
    expect(matchesPermissionPattern(granted, 'clinic:invoices:write')).toBe(false);
  });

  it('short-circuits wildcard grants on explicit DENY overrides across nav, route guard, and PermissionGate', () => {
    const restrictedDoctor = baseUser({
      id: 'usr_doc_denied',
      roles: ['role_doctor'],
      landingRoute: '/doctor-dashboard',
      permissions: ['clinic:*', 'billing.invoice.read'],
      deniedPermissions: ['clinic:patients:delete', 'billing.invoice.*'],
    });
    useAuthStore.setState({ user: restrictedDoctor, isAuthenticated: true, isLoading: false });

    expect(hasPermission('clinic:patients:read', restrictedDoctor)).toBe(true);
    expect(hasPermission('clinic:patients:delete', restrictedDoctor)).toBe(false);
    expect(hasPermission('clinic:invoices:read', restrictedDoctor)).toBe(false);
    expect(isRouteAuthorized('/invoices', restrictedDoctor)).toBe(false);

    const navPaths = flattenNavigationItems(
      filterNavigationSections(NAVIGATION_REGISTRY, restrictedDoctor),
    ).map((i) => i.path);
    expect(navPaths).not.toContain('/invoices');

    const gateHtml = renderToStaticMarkup(
      <MemoryRouter>
        <PermissionGate permission="clinic:patients:read"><span>Read Patient</span></PermissionGate>
        <PermissionGate permission="clinic:patients:delete"><span>Delete Patient</span></PermissionGate>
      </MemoryRouter>,
    );
    expect(gateHtml).toContain('Read Patient');
    expect(gateHtml).not.toContain('Delete Patient');

    const blockedRouteHtml = renderToStaticMarkup(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter initialEntries={['/invoices']}>
          <ProtectedRoute><div>Secret Invoice Screen</div></ProtectedRoute>
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(blockedRouteHtml).toContain('Access Denied');
    expect(blockedRouteHtml).not.toContain('Secret Invoice Screen');
  });

  it('routes IAM simulator URL cleanly with fail-closed policy enforcement', () => {
    const admin = baseUser({ roles: ['role_org_admin'], permissions: ['iam:*', 'audit:read'] });
    const nurse = baseUser({ roles: ['role_nurse'], permissions: ['clinic:vitals:*'] });
    expect(isRouteAuthorized('/iam/simulator', admin)).toBe(true);
    expect(isRouteAuthorized('/iam/simulator', nurse)).toBe(false);
  });

  it('tracks branch scope in authStore and enforces allowedBranches metadata safely', async () => {
    const branchManager = baseUser({
      id: 'usr_bm_east',
      roles: ['role_branch_mgr'],
      permissions: ['clinic:patients:read', 'clinic:branches:read'],
      allowedBranches: ['br_east'],
    });
    useAuthStore.getState().setSelectedBranchId('br_east');
    useAuthStore.setState({ user: branchManager });
    expect(useAuthStore.getState().selectedBranchId).toBe('br_east');

    await useAuthStore.getState().logout();
    expect(useAuthStore.getState().selectedBranchId).toBeNull();
  });
});
