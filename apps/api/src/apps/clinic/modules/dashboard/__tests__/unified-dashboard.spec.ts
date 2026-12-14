import { ForbiddenException } from '@nestjs/common';
import { AuthenticatedUser } from '../../../../../common/types/auth.types';
import {
  buildDefaultWidgetLayout,
  resolveAuthorizedSections,
  resolveAvailableViews,
  sanitizeWidgetLayout,
  validateRequestedBranchScope,
} from '../dashboard-authorization.helper';
import { DashboardService } from '../dashboard.service';

const makeUser = (overrides: Partial<AuthenticatedUser>): AuthenticatedUser => ({
  id: 'usr_test',
  email: 'user@elovira.dev',
  tenantId: 'tenant_clinic_1',
  roles: ['role_member'],
  permissions: [],
  isSuperAdmin: false,
  ...overrides,
});

describe('Unified Dashboard Authorization & Section Resolution', () => {
  it('grants all 10 sections to SuperAdmin and Organization Admin except restricted audit if denied', () => {
    const superAdmin = makeUser({ id: 'usr_sa', roles: ['role_superadmin'], permissions: ['*'], isSuperAdmin: true });
    expect(resolveAuthorizedSections(superAdmin)).toHaveLength(10);

    const orgAdmin = makeUser({
      id: 'usr_oa',
      roles: ['role_org_admin'],
      permissions: ['clinic:*', 'users:*', 'iam:*', 'settings:*', 'audit:read'],
    });
    expect(resolveAuthorizedSections(orgAdmin)).toEqual([
      'executive',
      'clinical',
      'front_desk',
      'workforce',
      'financial',
      'pharmacy',
      'diagnostics',
      'patients',
      'administration',
      'reports',
    ]);
  });

  it('denies operational sections to read-only role_member while permitting self-service fallback', () => {
    const member = makeUser({
      roles: ['role_member'],
      permissions: ['users:read', 'tenancy:read', 'iam:me:read', 'iam:self:*'],
    });
    expect(resolveAuthorizedSections(member)).toEqual([]);
    expect(resolveAvailableViews([])).toEqual([]);
  });

  it('supports multi-role union and custom role combinations without hardcoding job titles', () => {
    const customAnalyst = makeUser({
      roles: ['role_custom_rev'],
      permissions: ['clinic:finance:read', 'clinic:reports:read'],
    });
    expect(resolveAuthorizedSections(customAnalyst)).toEqual(['financial', 'reports']);
    expect(resolveAvailableViews(['financial', 'reports'])).toEqual(['overview', 'financial', 'reports']);

    const doctorPlusFrontDesk = makeUser({
      roles: ['role_doctor', 'role_receptionist'],
      permissions: ['clinic:doctor-portal:*', 'clinic:appointments:*', 'clinic:queue:*', 'clinic:patients:*'],
    });
    expect(resolveAuthorizedSections(doctorPlusFrontDesk)).toEqual(['clinical', 'front_desk', 'patients']);
  });

  it('respects explicit DENY overrides and branch ABAC boundaries', () => {
    const deniedFinance = makeUser({
      roles: ['role_org_admin'],
      permissions: ['clinic:*', 'audit:read'],
      deniedPermissions: ['clinic:finance:*', 'clinic:invoices:*'],
      allowedBranches: ['br_main'],
    });
    expect(resolveAuthorizedSections(deniedFinance)).not.toContain('financial');
    expect(validateRequestedBranchScope(deniedFinance, 'br_main')).toBe('br_main');
    expect(() => validateRequestedBranchScope(deniedFinance, 'br_other')).toThrow(ForbiddenException);
  });

  it('filters unauthorized widgets during layout sanitization so personalization cannot escalate privilege', () => {
    const nurse = makeUser({
      roles: ['role_nurse'],
      permissions: ['clinic:vitals:*', 'clinic:patients:*', 'clinic:queue:*'],
    });
    const sections = resolveAuthorizedSections(nurse);
    const defaultLayout = buildDefaultWidgetLayout(nurse, sections);
    expect(defaultLayout.some((w) => w.widgetId === 'fin_overview')).toBe(false);
    expect(defaultLayout.some((w) => w.widgetId === 'clin_nurse_triage')).toBe(true);

    const injected = sanitizeWidgetLayout(
      [
        { widgetId: 'fin_overview', order: 0, visible: true, size: 'full' },
        { widgetId: 'clin_nurse_triage', order: 1, visible: true, size: 'lg' },
      ],
      sections,
    );
    expect(injected).toEqual([{ widgetId: 'clin_nurse_triage', order: 0, visible: true, size: 'lg' }]);
  });

  it('executes DashboardService unified and preferences helpers cleanly', async () => {
    const service = new DashboardService();
    const doc = makeUser({
      roles: ['role_doctor'],
      permissions: ['clinic:doctor-portal:*', 'clinic:patients:*'],
    });
    const unified = await service.getUnifiedTelemetry(doc, { branchId: 'all' });
    expect(unified.authorizedSections).toEqual(['clinical', 'patients']);
    expect(unified.availableViews).toEqual(['overview', 'clinical', 'patients']);
    const prefs = await service.getPreferences(doc, 'overview');
    expect(prefs.isCustom).toBe(false);
    expect(prefs.layout.length).toBeGreaterThan(0);
  });
});
