import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RbacGuard } from '../../../common/guards/rbac.guard';
import {
  ANY_PERMISSIONS_KEY,
  IS_SELF_SERVICE_KEY,
  PERMISSIONS_KEY,
} from '../../../common/decorators/require-permissions.decorator';
import {
  hasAllPermissions,
  hasAnyPermission,
  matchesPermissionPattern,
} from '../../../common/utils/permission-matcher';
import { AuthenticatedUser } from '../../../common/types/auth.types';
import { OFFICIAL_ROLE_MAP, OFFICIAL_SYSTEM_ROLES } from '../constants/system-roles';
import { assertPatientOwnershipOrStaff } from '../../../apps/clinic/shared/patient-ownership.helper';

function buildUser(roleId: string, overrides: Partial<AuthenticatedUser> = {}): AuthenticatedUser {
  const roleDef = OFFICIAL_ROLE_MAP.get(roleId);
  if (!roleDef) {
    throw new Error(`Missing official role fixture for ${roleId}`);
  }
  return {
    id: `usr_${roleId}`,
    email: roleDef.seededAccounts[0] ?? `${roleId}@elovira.dev`,
    tenantId: 'system',
    roles: [roleId],
    permissions: [...roleDef.permissions],
    isSuperAdmin: roleId === 'role_superadmin',
    ...overrides,
  };
}

function createRbacContext(
  user: AuthenticatedUser | null,
  metadata: {
    isPublic?: boolean;
    isSelfService?: boolean;
    permissions?: string[];
    anyPermissions?: string[];
  },
): { guard: RbacGuard; ctx: ExecutionContext } {
  const reflector = new Reflector();
  jest.spyOn(reflector, 'getAllAndOverride').mockImplementation((key: string) => {
    if (key === 'isPublic') return Boolean(metadata.isPublic);
    if (key === IS_SELF_SERVICE_KEY) return Boolean(metadata.isSelfService);
    if (key === PERMISSIONS_KEY) return metadata.permissions;
    if (key === ANY_PERMISSIONS_KEY) return metadata.anyPermissions;
    return undefined;
  });

  const guard = new RbacGuard(reflector);
  const ctx = {
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({
      getRequest: () => ({ user }),
    }),
  } as unknown as ExecutionContext;

  return { guard, ctx };
}

describe('Enterprise RBAC & Official 9-Role Authorization Matrix', () => {
  describe('Official System Role Definitions', () => {
    it('defines exactly 9 stable roles with canonical landing routes and seeded emails', () => {
      expect(OFFICIAL_SYSTEM_ROLES).toHaveLength(9);

      const expected = new Map<string, { name: string; landingRoute: string; emails: string[] }>([
        ['role_superadmin', { name: 'SuperAdmin', landingRoute: '/', emails: ['admin@elovira.dev'] }],
        ['role_org_admin', { name: 'Admin', landingRoute: '/', emails: ['orgadmin@elovira.dev'] }],
        ['role_doctor', { name: 'Doctor', landingRoute: '/doctor-dashboard', emails: ['dr.smith@elovira.dev', 'dr.chen@elovira.dev'] }],
        ['role_nurse', { name: 'Nurse', landingRoute: '/nurse-dashboard', emails: ['nurse.sarah@elovira.dev'] }],
        ['role_receptionist', { name: 'Receptionist', landingRoute: '/receptionist-dashboard', emails: ['receptionist@elovira.dev'] }],
        ['role_pharmacist', { name: 'Pharmacist', landingRoute: '/pharmacist-dashboard', emails: ['pharmacist@elovira.dev'] }],
        ['role_lab_tech', { name: 'Lab Technician', landingRoute: '/clinical/lab-tests', emails: ['labtech@elovira.dev'] }],
        ['role_patient', { name: 'Patient', landingRoute: '/patient-dashboard', emails: ['patient@elovira.dev'] }],
        ['role_member', { name: 'Member', landingRoute: '/', emails: [] }],
      ]);

      for (const role of OFFICIAL_SYSTEM_ROLES) {
        const exp = expected.get(role.id);
        expect(exp).toBeDefined();
        expect(role.name).toBe(exp?.name);
        expect(role.landingRoute).toBe(exp?.landingRoute);
        expect(role.seededAccounts).toEqual(exp?.emails);
      }
    });

    it('enforces explicit namespace colon boundaries on wildcard resolution', () => {
      expect(matchesPermissionPattern(['clinic:patients:*'], 'clinic:patients:read')).toBe(true);
      expect(matchesPermissionPattern(['clinic:patients:*'], 'clinic:patients:delete')).toBe(true);
      // Segment boundary guard: must NEVER match sibling hyphenated prefixes
      expect(matchesPermissionPattern(['clinic:patients:*'], 'clinic:patients-archive:read')).toBe(false);
      expect(matchesPermissionPattern(['clinic:patients:*'], 'clinic:vitals:read')).toBe(false);
      // Tenant Admin wildcard (`clinic:*`) must NOT leak across top-level domains
      expect(matchesPermissionPattern(['clinic:*'], 'tenancy:create')).toBe(false);
      expect(matchesPermissionPattern(['clinic:*'], 'own:appointments:read')).toBe(false);
      expect(matchesPermissionPattern(['*'], 'tenancy:create')).toBe(true);
    });

    it('evaluates hasAllPermissions and hasAnyPermission cleanly', () => {
      expect(hasAllPermissions(['clinic:patients:*', 'clinic:vitals:read'], ['clinic:patients:write', 'clinic:vitals:read'])).toBe(true);
      expect(hasAllPermissions(['clinic:patients:read'], ['clinic:patients:read', 'clinic:patients:write'])).toBe(false);
      expect(hasAnyPermission(['own:appointments:read'], ['clinic:appointments:read', 'own:appointments:read'])).toBe(true);
      expect(hasAnyPermission(['users:read'], ['clinic:appointments:read', 'own:appointments:read'])).toBe(false);
    });
  });

  describe('RbacGuard Role-by-Role Endpoint Matrix & Default Deny', () => {
    const cases: Array<{
      label: string;
      permissions?: string[];
      anyPermissions?: string[];
      selfService?: boolean;
      allowedRoles: string[];
    }> = [
      {
        label: 'Admin Dashboard (clinic:dashboard:read)',
        permissions: ['clinic:dashboard:read'],
        allowedRoles: ['role_superadmin', 'role_org_admin'],
      },
      {
        label: 'Prescription Creation / Telehealth Rx (clinic:prescriptions:write)',
        permissions: ['clinic:prescriptions:write'],
        allowedRoles: ['role_superadmin', 'role_org_admin', 'role_doctor'],
      },
      {
        label: 'Medication Dispensing (clinic:pharmacy:write)',
        permissions: ['clinic:pharmacy:write'],
        allowedRoles: ['role_superadmin', 'role_org_admin', 'role_pharmacist'],
      },
      {
        label: 'Lab Specimen Upload / Verify (clinic:lab:write)',
        permissions: ['clinic:lab:write'],
        allowedRoles: ['role_superadmin', 'role_org_admin', 'role_lab_tech'],
      },
      {
        label: 'Radiology Study Upload (clinic:radiology:write)',
        permissions: ['clinic:radiology:write'],
        allowedRoles: ['role_superadmin', 'role_org_admin', 'role_lab_tech'],
      },
      {
        label: 'Vitals Entry (clinic:vitals:write)',
        permissions: ['clinic:vitals:write'],
        allowedRoles: ['role_superadmin', 'role_org_admin', 'role_doctor', 'role_nurse'],
      },
      {
        label: 'Invoice Issuing (clinic:invoices:write)',
        permissions: ['clinic:invoices:write'],
        allowedRoles: ['role_superadmin', 'role_org_admin', 'role_receptionist'],
      },
      {
        label: 'Organization IAM Write (iam:roles:write)',
        permissions: ['iam:roles:write'],
        allowedRoles: ['role_superadmin', 'role_org_admin'],
      },
      {
        label: 'Appointment Listing (clinic:appointments:read | own:appointments:read)',
        anyPermissions: ['clinic:appointments:read', 'own:appointments:read'],
        allowedRoles: ['role_superadmin', 'role_org_admin', 'role_doctor', 'role_nurse', 'role_receptionist', 'role_patient'],
      },
      {
        label: 'Self-Service Inbox / Profile (@SelfService)',
        selfService: true,
        allowedRoles: OFFICIAL_SYSTEM_ROLES.map((r) => r.id),
      },
    ];

    it.each(cases)('enforces $label accurately for all 9 roles', (testCase) => {
      for (const roleDef of OFFICIAL_SYSTEM_ROLES) {
        const user = buildUser(roleDef.id);
        const { guard, ctx } = createRbacContext(user, {
          permissions: testCase.permissions,
          anyPermissions: testCase.anyPermissions,
          isSelfService: testCase.selfService,
        });

        if (testCase.allowedRoles.includes(roleDef.id)) {
          expect(guard.canActivate(ctx)).toBe(true);
        } else {
          expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
        }
      }
    });

    it('rejects @SelfService and @RequireAnyPermission when unauthenticated', () => {
      const selfCtx = createRbacContext(null, { isSelfService: true });
      expect(() => selfCtx.guard.canActivate(selfCtx.ctx)).toThrow(ForbiddenException);

      const anyCtx = createRbacContext(null, { anyPermissions: ['clinic:portal:read'] });
      expect(() => anyCtx.guard.canActivate(anyCtx.ctx)).toThrow(ForbiddenException);
    });
  });

  describe('Patient Ownership & IDOR Isolation', () => {
    it('prevents a patient from reading or modifying another patient record by ID', async () => {
      const patientUser = buildUser('role_patient', { patientId: 'pat_self' });

      // Own record is allowed
      await expect(
        assertPatientOwnershipOrStaff(patientUser, 'system', 'pat_self', ['clinic:consents:read']),
      ).resolves.toBe('pat_self');

      // Another patient ID must fail with 403 ForbiddenException
      await expect(
        assertPatientOwnershipOrStaff(patientUser, 'system', 'pat_other', ['clinic:consents:read']),
      ).rejects.toThrow(ForbiddenException);
    });

    it('allows clinic staff with authorized clinic permissions to access patient records', async () => {
      const doctorUser = buildUser('role_doctor');
      await expect(
        assertPatientOwnershipOrStaff(doctorUser, 'system', 'pat_other', ['clinic:consents:read']),
      ).resolves.toBe('pat_other');

      const receptionistUser = buildUser('role_receptionist');
      await expect(
        assertPatientOwnershipOrStaff(receptionistUser, 'system', 'pat_other', ['clinic:consents:read']),
      ).resolves.toBe('pat_other');
    });
  });
});
