import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';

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
  hasAllPermissions,
  hasAnyPermission,
  hasAnyRole,
  hasPermission,
  hasRole,
  matchesPermissionPattern,
  OFFICIAL_ROLE_LANDING_ROUTES,
  type PermissionSubject,
} from '../permissions';
import { NAVIGATION_REGISTRY, flattenNavigationItems } from '@/config/navigation';
import { filterNavigationSections } from '../navigation-filter';
import {
  isPublicStandalonePath,
  isRouteAuthorized,
  resolveDefaultLandingRoute,
} from '@/config/route-permissions';
import { DEMO_ACCOUNT_PRESETS } from '@/features/auth/constants/demo-accounts';
import { DemoRoleQuickSelect } from '@/features/auth/components/DemoRoleQuickSelect';
import { PermissionGate } from '@/components/auth/PermissionGate';
import { ProtectedRoute } from '@/components/common/ProtectedRoute';
import { useAuthStore } from '@/store/auth';

const ROLE_FIXTURES: Record<string, PermissionSubject> = {
  role_superadmin: {
    id: 'u_superadmin',
    roles: ['role_superadmin'],
    permissions: ['*'],
    isSuperAdmin: true,
  },
  role_org_admin: {
    id: 'u_org_admin',
    roles: ['role_org_admin'],
    permissions: [
      'users:*',
      'teams:*',
      'clinic:*',
      'settings:*',
      'branding:*',
      'localization:*',
      'backup:*',
      'accounting:*',
      'notifications:*',
      'iam:*',
      'security:*',
      'metadata:*',
      'primitives:*',
      'regional:*',
      'audit:read',
    ],
  },
  role_doctor: {
    id: 'u_doctor',
    roles: ['role_doctor'],
    permissions: [
      'clinic:doctor-portal:*',
      'clinic:patients:*',
      'clinic:appointments:*',
      'clinic:encounters:*',
      'clinic:ehr:read',
      'clinic:vitals:*',
      'clinic:diagnoses:*',
      'clinic:prescriptions:*',
      'clinic:lab:read',
    ],
  },
  role_nurse: {
    id: 'u_nurse',
    roles: ['role_nurse'],
    permissions: [
      'clinic:vitals:*',
      'clinic:patients:*',
      'clinic:queue:*',
      'clinic:forms:*',
      'clinic:documents:*',
      'clinic:appointments:read',
      'clinic:encounters:read',
      'clinic:ehr:read',
      'clinic:lab:read',
    ],
  },
  role_receptionist: {
    id: 'u_receptionist',
    roles: ['role_receptionist'],
    permissions: [
      'clinic:patients:*',
      'clinic:appointments:*',
      'clinic:queue:*',
      'clinic:invoices:*',
      'clinic:packages:*',
      'clinic:consents:*',
      'clinic:finance:read',
      'clinic:tariffs:read',
    ],
  },
  role_pharmacist: {
    id: 'u_pharmacist',
    roles: ['role_pharmacist'],
    permissions: ['clinic:pharmacy:*', 'clinic:prescriptions:read', 'clinic:patients:read'],
  },
  role_lab_tech: {
    id: 'u_lab_tech',
    roles: ['role_lab_tech'],
    permissions: ['clinic:lab:*', 'clinic:radiology:*', 'clinic:documents:*', 'clinic:patients:read'],
  },
  role_patient: {
    id: 'u_patient',
    roles: ['role_patient'],
    permissions: [
      'clinic:portal:*',
      'clinic:telehealth:*',
      'clinic:consents:*',
      'own:appointments:read',
      'own:documents:read',
      'own:packages:read',
    ],
  },
  role_member: {
    id: 'u_member',
    roles: ['role_member'],
    permissions: ['users:read', 'tenancy:read', 'iam:me:read', 'iam:self:*'],
  },
};

function collectVisiblePaths(roleId: string): string[] {
  const sections = filterNavigationSections(NAVIGATION_REGISTRY, ROLE_FIXTURES[roleId]);
  return flattenNavigationItems(sections)
    .map((item) => item.path)
    .filter((p): p is string => Boolean(p));
}

describe('Frontend RBAC Permissions, Navigation & Route Authorization', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, isAuthenticated: false, isLoading: false, error: null });
  });

  it('matches wildcards strictly along colon boundaries and fails closed when null', () => {
    expect(matchesPermissionPattern(['clinic:patients:*'], 'clinic:patients:write')).toBe(true);
    expect(matchesPermissionPattern(['clinic:patients:*'], 'clinic:patients-archive:read')).toBe(false);
    expect(hasPermission('clinic:patients:read', null)).toBe(false);
    expect(hasAnyPermission(['clinic:lab:read'], ROLE_FIXTURES.role_doctor)).toBe(true);
    expect(hasAllPermissions(['clinic:patients:read', 'clinic:invoices:read'], ROLE_FIXTURES.role_doctor)).toBe(false);
    expect(hasRole('role_nurse', ROLE_FIXTURES.role_nurse)).toBe(true);
    expect(hasAnyRole(['role_org_admin', 'role_doctor'], ROLE_FIXTURES.role_doctor)).toBe(true);
  });

  it('contains zero theme demo links in NAVIGATION_REGISTRY', () => {
    const allPaths = flattenNavigationItems(NAVIGATION_REGISTRY).map((i) => i.path || '');
    for (const demo of [
      '/applications/',
      '/coming-soon',
      '/under-maintenance',
      '/gallery',
      '/pricing',
      '/voice-call',
      '/video-call',
      'illustration',
      '/pages',
      '/blogs',
      '/add-blog',
      '/blog-',
      '/faq',
      '/testimonials',
      '/patient-dashboard',
      '/patient-appointments',
      '/patient-doctors',
      '/patient-prescriptions',
      '/patient-invoices',
      '/patient-vitals-dashboard',
      '/patient-health-reports',
      '/patient-ai-assistant',
      '/patient-ai-suggestions',
    ]) {
      expect(allPaths.some((p) => p.includes(demo))).toBe(false);
    }
  });

  it('filters sidebar dynamically per role with only ONE unified Dashboard entry and zero role-dashboard leaks', () => {
    const adminPaths = collectVisiblePaths('role_superadmin');
    expect(adminPaths).toContain('/');
    expect(adminPaths).not.toContain('/doctor-dashboard');
    expect(adminPaths).not.toContain('/nurse-dashboard');
    expect(adminPaths).not.toContain('/receptionist-dashboard');
    expect(adminPaths).not.toContain('/pharmacist-dashboard');

    const orgAdminPaths = collectVisiblePaths('role_org_admin');
    expect(orgAdminPaths).toContain('/');
    expect(orgAdminPaths).not.toContain('/doctor-dashboard');
    expect(orgAdminPaths).not.toContain('/nurse-dashboard');
    expect(orgAdminPaths).not.toContain('/receptionist-dashboard');
    expect(orgAdminPaths).not.toContain('/pharmacist-dashboard');

    const docPaths = collectVisiblePaths('role_doctor');
    expect(docPaths).toContain('/');
    expect(docPaths).not.toContain('/doctor-dashboard');
    expect(docPaths).toContain('/clinic/patients');
    expect(docPaths).toContain('/clinical/assessments');
    expect(docPaths).toContain('/online-consultations');
    expect(docPaths).not.toContain('/pharmacy/medicines');
    expect(docPaths).not.toContain('/invoices');
    expect(docPaths).not.toContain('/roles-and-permissions');

    const nursePaths = collectVisiblePaths('role_nurse');
    expect(nursePaths).toContain('/');
    expect(nursePaths).not.toContain('/nurse-dashboard');
    expect(nursePaths).toContain('/nurse-queue-live');
    expect(nursePaths).toContain('/clinical/diabetes-care');
    expect(nursePaths).not.toContain('/doctors-prescriptions');
    expect(nursePaths).not.toContain('/pharmacy/medicines');
    expect(nursePaths).not.toContain('/roles-and-permissions');

    const recPaths = collectVisiblePaths('role_receptionist');
    expect(recPaths).toContain('/');
    expect(recPaths).not.toContain('/receptionist-dashboard');
    expect(recPaths).toContain('/clinic/patients');
    expect(recPaths).toContain('/clinic/packages');
    expect(recPaths).toContain('/clinic/services');
    expect(recPaths).toContain('/invoices');
    expect(recPaths).not.toContain('/clinical/assessments');
    expect(recPaths).not.toContain('/clinical/lab-tests');

    const pharmPaths = collectVisiblePaths('role_pharmacist');
    expect(pharmPaths).toContain('/');
    expect(pharmPaths).not.toContain('/pharmacist-dashboard');
    expect(pharmPaths).toContain('/pharmacy/medicines');
    expect(pharmPaths).toContain('/clinic/patients');
    expect(pharmPaths).not.toContain('/invoices');
    expect(pharmPaths).not.toContain('/clinic/doctors');

    const labPaths = collectVisiblePaths('role_lab_tech');
    expect(labPaths).toContain('/clinical/lab-tests');
    expect(labPaths).toContain('/clinical/imaging-radiology');
    expect(labPaths).toContain('/clinical/upload-reports');
    expect(labPaths).not.toContain('/pharmacy/medicines');
    expect(labPaths).not.toContain('/invoices');

    const patientPaths = collectVisiblePaths('role_patient');
    expect(patientPaths).toContain('/online-consultations');
    expect(patientPaths).toContain('/profile');
    expect(patientPaths).not.toContain('/patient-dashboard');
    expect(patientPaths).not.toContain('/patient-appointments');
    expect(patientPaths).not.toContain('/clinic/patients');
    expect(patientPaths).not.toContain('/roles-and-permissions');

    const memberPaths = collectVisiblePaths('role_member');
    expect(memberPaths).toContain('/');
    expect(memberPaths).toContain('/profile');
    expect(memberPaths).toContain('/security-settings');
    expect(memberPaths).not.toContain('/clinic/patients');
    expect(memberPaths).not.toContain('/roles-and-permissions');
  });

  it('resolves authoritative landing routes and enforces Default-Deny route policies', () => {
    for (const [roleId, subject] of Object.entries(ROLE_FIXTURES)) {
      const landing = resolveDefaultLandingRoute(subject);
      expect(landing).toBe(OFFICIAL_ROLE_LANDING_ROUTES[roleId]);
      expect(isRouteAuthorized(landing, subject)).toBe(true);
    }

    expect(isRouteAuthorized('/unmapped-secret-page', ROLE_FIXTURES.role_org_admin)).toBe(false);
    expect(isRouteAuthorized('/roles-and-permissions', ROLE_FIXTURES.role_doctor)).toBe(false);
    expect(isRouteAuthorized('/patient-dashboard', ROLE_FIXTURES.role_patient)).toBe(false);
    expect(isRouteAuthorized('/patient-appointments', ROLE_FIXTURES.role_patient)).toBe(false);
    expect(isRouteAuthorized('/patient-report', ROLE_FIXTURES.role_org_admin)).toBe(true);
    expect(isPublicStandalonePath('/error-403')).toBe(true);
    expect(isPublicStandalonePath('/error-404')).toBe(true);
    expect(isPublicStandalonePath('/error-500')).toBe(true);
    expect(isPublicStandalonePath('/kiosk')).toBe(true);
    expect(isPublicStandalonePath('/queue-display')).toBe(true);
  });

  it('covers every file under src/routes in ROUTE_POLICY_RULES or PUBLIC_ROUTE_PREFIXES', () => {
    const routesRoot = path.resolve(__dirname, '../../routes');
    const discovered: string[] = [];

    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full);
        } else if (entry.name.endsWith('.tsx')) {
          let rel = '/' + path.relative(routesRoot, full).replace(/\\/g, '/').replace(/\/index\.tsx$/, '').replace(/\.tsx$/, '');
          if (rel === '/index') rel = '/';
          discovered.push(rel);
        }
      }
    };
    walk(routesRoot);

    const uncovered = discovered.filter(
      (routePath) =>
        !isPublicStandalonePath(routePath) &&
        !isRouteAuthorized(routePath, ROLE_FIXTURES.role_org_admin) &&
        !isRouteAuthorized(routePath, ROLE_FIXTURES.role_member),
    );
    expect(uncovered).toEqual([]);
  });

  it('renders PermissionGate and ProtectedRoute 403 boundary accurately', () => {
    useAuthStore.setState({
      isAuthenticated: true,
      isLoading: false,
      user: {
        id: 'u_pat',
        email: 'patient@elovira.dev',
        fullName: 'Patient Demo',
        tenantId: 'system',
        roles: ['role_patient'],
        permissions: [...(ROLE_FIXTURES.role_patient.permissions ?? [])],
        isSuperAdmin: false,
      },
    });

    const allowedHtml = renderToStaticMarkup(
      <MemoryRouter>
        <PermissionGate permission="clinic:portal:read">
          <span>Portal Visible</span>
        </PermissionGate>
        <PermissionGate permission="clinic:patients:write" fallback={<span>Restricted</span>}>
          <button type="button">Create Patient</button>
        </PermissionGate>
      </MemoryRouter>,
    );
    expect(allowedHtml).toContain('Portal Visible');
    expect(allowedHtml).toContain('Restricted');
    expect(allowedHtml).not.toContain('Create Patient');

    const forbiddenRouteHtml = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/roles-and-permissions']}>
        <ProtectedRoute>
          <div>Admin Roles Secret</div>
        </ProtectedRoute>
      </MemoryRouter>,
    );
    expect(forbiddenRouteHtml).toContain('Access Denied');
    expect(forbiddenRouteHtml).toContain('Error 403');
    expect(forbiddenRouteHtml).not.toContain('/patient-dashboard');
    expect(forbiddenRouteHtml).not.toContain('Admin Roles Secret');
  });

  it('renders Quick Role Fill login options for all seeded staff and admin accounts', () => {
    expect(DEMO_ACCOUNT_PRESETS).toHaveLength(8);
    const html = renderToStaticMarkup(
      <DemoRoleQuickSelect
        selectedEmail="dr.smith@elovira.dev"
        onSelect={() => undefined}
      />,
    );
    expect(html).toContain('Quick Role Fill');
    for (const preset of DEMO_ACCOUNT_PRESETS) {
      expect(html).toContain(preset.label);
    }
    expect(html).toContain('aria-pressed="true"');
  });

  it('enforces /users route authorization and filters navigation cleanly for custom matrix roles', () => {
    expect(isRouteAuthorized('/users', ROLE_FIXTURES.role_superadmin)).toBe(true);
    expect(isRouteAuthorized('/users', ROLE_FIXTURES.role_org_admin)).toBe(true);
    expect(isRouteAuthorized('/users', ROLE_FIXTURES.role_doctor)).toBe(false);
    expect(isRouteAuthorized('/users', ROLE_FIXTURES.role_nurse)).toBe(false);
    expect(isRouteAuthorized('/users', ROLE_FIXTURES.role_patient)).toBe(false);

    const customLabBillingSubject: PermissionSubject = {
      id: 'u_custom_role',
      roles: ['role_custom_coordinator'],
      permissions: [
        'clinic:patients:read',
        'clinic:lab:read',
        'clinic:invoices:read',
      ],
      isSuperAdmin: false,
    };

    const customItems = flattenNavigationItems(
      filterNavigationSections(NAVIGATION_REGISTRY, customLabBillingSubject),
    );
    const customPaths = customItems.map((i) => i.path);
    expect(customPaths).toContain('/clinic/patients');
    expect(customPaths).toContain('/clinical/lab-tests');
    expect(customPaths).toContain('/invoices');
    expect(customPaths).not.toContain('/users');
    expect(customPaths).not.toContain('/roles-and-permissions');

    expect(isRouteAuthorized('/clinic/patients', customLabBillingSubject)).toBe(true);
    expect(isRouteAuthorized('/clinical/lab-tests', customLabBillingSubject)).toBe(true);
    expect(isRouteAuthorized('/invoices', customLabBillingSubject)).toBe(true);
    expect(isRouteAuthorized('/users', customLabBillingSubject)).toBe(false);
    expect(resolveDefaultLandingRoute(customLabBillingSubject)).toBe('/clinical/lab-tests');

    const customBillingOnlySubject: PermissionSubject = {
      id: 'u_billing_desk',
      roles: ['role_billing_clerk'],
      permissions: ['clinic:invoices:read', 'clinic:patients:read'],
      isSuperAdmin: false,
    };
    expect(resolveDefaultLandingRoute(customBillingOnlySubject)).toBe('/');
  });

  it('excludes consolidated Masters menus from Sidebar while preserving direct route access and operational workflows', () => {
    const adminPaths = collectVisiblePaths('role_superadmin');
    const orgAdminPaths = collectVisiblePaths('role_org_admin');

    const consolidatedMasterRoutes = [
      '/countries',
      '/states',
      '/cities',
      '/clinic/specializations',
      '/hrm/departments',
      '/hrm/designation',
      '/expense-category',
      '/payment-methods-settings',
      '/cancellation-reason-settings',
      '/tax-rates-settings',
      '/currencies-settings',
    ];

    for (const masterRoute of consolidatedMasterRoutes) {
      expect(adminPaths).not.toContain(masterRoute);
      expect(orgAdminPaths).not.toContain(masterRoute);
      expect(isRouteAuthorized(masterRoute, ROLE_FIXTURES.role_org_admin)).toBe(true);
    }

    // All canonical /masters/... routes are directly authorized for org admin and never placed inside main Sidebar
    for (const canonicalRoute of [
      '/masters/geographic/countries',
      '/masters/geographic/states',
      '/masters/geographic/cities',
      '/masters/healthcare/specialties',
      '/masters/healthcare/departments',
      '/masters/healthcare/designations',
      '/masters/financial/expense-categories',
      '/masters/financial/payment-methods',
      '/masters/services/cancellation-reasons',
      '/masters/financial/tax-categories',
      '/masters/financial/currencies',
    ]) {
      expect(adminPaths).not.toContain(canonicalRoute);
      expect(isRouteAuthorized(canonicalRoute, ROLE_FIXTURES.role_org_admin)).toBe(true);
    }

    // Core operational modules remain directly accessible from the main Sidebar
    for (const operationalRoute of [
      '/clinic/locations',
      '/clinic/doctors',
      '/clinic/services',
      '/clinic/packages',
      '/pharmacy/medicines',
      '/pharmacy/inventory/suppliers',
      '/expenses',
      '/bank-accounts-settings',
    ]) {
      expect(adminPaths).toContain(operationalRoute);
    }
  });
});
