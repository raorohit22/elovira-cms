import { Reflector } from '@nestjs/core';
import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { RbacGuard } from './rbac.guard';
import { AuthenticatedUser } from '../types/auth.types';

describe('RbacGuard (Default-Deny Authorization)', () => {
  let guard: RbacGuard;
  let reflector: Reflector;

  beforeEach(() => {
    reflector = new Reflector();
    guard = new RbacGuard(reflector);
  });

  const createMockContext = (
    user: AuthenticatedUser | null,
    isPublic = false,
  ): ExecutionContext => {
    return {
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({
        getRequest: () => ({ user }),
      }),
    } as unknown as ExecutionContext;
  };

  it('should allow public routes without authentication', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(true);
    const ctx = createMockContext(null, true);
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('should throw ForbiddenException if user is not authenticated on non-public route', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(false);
    const ctx = createMockContext(null);
    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });

  it('should FAIL CLOSED (Default-Deny) if route has no permissions declared and is not public', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockImplementation((key) => {
      if (key === 'isPublic') return false;
      if (key === 'permissions') return []; // No permissions mapped
      return undefined;
    });

    const user: AuthenticatedUser = {
      id: 'usr_1',
      email: 'member@test.com',
      tenantId: 'tenant_1',
      roles: ['role_member'],
      permissions: ['users:read'],
    };

    const ctx = createMockContext(user);
    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });

  it('should allow superadmin with wildcard permission', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockImplementation((key) => {
      if (key === 'isPublic') return false;
      if (key === 'permissions') return ['secret:admin:delete'];
      return undefined;
    });

    const adminUser: AuthenticatedUser = {
      id: 'usr_admin',
      email: 'admin@test.com',
      tenantId: 'system',
      roles: ['role_superadmin'],
      permissions: ['*'],
      isSuperAdmin: true,
    };

    const ctx = createMockContext(adminUser);
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('should match wildcard action permission (e.g. users:* matches users:write)', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockImplementation((key) => {
      if (key === 'isPublic') return false;
      if (key === 'permissions') return ['users:write'];
      return undefined;
    });

    const userWithWildcard: AuthenticatedUser = {
      id: 'usr_2',
      email: 'editor@test.com',
      tenantId: 'tenant_1',
      roles: ['role_editor'],
      permissions: ['users:*'],
    };

    const ctx = createMockContext(userWithWildcard);
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('should match 3-part hierarchical wildcards (clinic:* and clinic:patients:*)', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockImplementation((key) => {
      if (key === 'isPublic') return false;
      if (key === 'permissions') return ['clinic:patients:read'];
      return undefined;
    });

    const doctorUser: AuthenticatedUser = {
      id: 'usr_doc',
      email: 'dr@clinic.com',
      tenantId: 'tenant_1',
      roles: ['role_doctor'],
      permissions: ['clinic:patients:*'],
    };
    expect(guard.canActivate(createMockContext(doctorUser))).toBe(true);

    const orgAdminUser: AuthenticatedUser = {
      id: 'usr_org',
      email: 'org@clinic.com',
      tenantId: 'tenant_1',
      roles: ['role_org_admin'],
      permissions: ['clinic:*'],
    };
    expect(guard.canActivate(createMockContext(orgAdminUser))).toBe(true);
  });

  it('should reject user missing required permissions', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockImplementation((key) => {
      if (key === 'isPublic') return false;
      if (key === 'permissions') return ['finance:transfer'];
      return undefined;
    });

    const standardUser: AuthenticatedUser = {
      id: 'usr_3',
      email: 'viewer@test.com',
      tenantId: 'tenant_1',
      roles: ['role_viewer'],
      permissions: ['users:read'],
    };

    const ctx = createMockContext(standardUser);
    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });
});
