import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { TenantConsistencyGuard } from './tenant-consistency.guard';
import { RequestContext } from '../context/request-context';
import { AuthenticatedUser } from '../types/auth.types';

describe('TenantConsistencyGuard (SEC-1 Zero-Trust Tenant Isolation)', () => {
  let guard: TenantConsistencyGuard;
  let reflector: Reflector;

  beforeEach(() => {
    reflector = new Reflector();
    guard = new TenantConsistencyGuard(reflector);
  });

  const makeContext = (
    user: AuthenticatedUser | null,
    headers: Record<string, string | undefined> = {},
  ): ExecutionContext =>
    ({
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({
        getRequest: () => ({ user, headers }),
      }),
    }) as unknown as ExecutionContext;

  const sampleUser = (tenantId = 'tenant_a'): AuthenticatedUser => ({
    id: 'usr_1',
    email: 'doctor@clinica.com',
    tenantId,
    roles: ['role_doctor'],
    permissions: ['clinic:patients:read'],
  });

  it('allows authenticated request without x-tenant-id header and pins JWT tenantId', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(false);
    let capturedTenant: string | undefined;

    RequestContext.run(
      { requestId: 'req_1', correlationId: 'corr_1', timestamp: Date.now() },
      () => {
        expect(guard.canActivate(makeContext(sampleUser('tenant_a'), {}))).toBe(true);
        capturedTenant = RequestContext.getTenantId();
      },
    );

    expect(capturedTenant).toBe('tenant_a');
  });

  it('allows authenticated request when x-tenant-id matches JWT tenantId', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(false);
    expect(
      guard.canActivate(makeContext(sampleUser('tenant_a'), { 'x-tenant-id': 'tenant_a' })),
    ).toBe(true);
  });

  it('rejects authenticated request with mismatched x-tenant-id header (403 Forbidden)', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(false);
    expect(() =>
      guard.canActivate(makeContext(sampleUser('tenant_a'), { 'x-tenant-id': 'tenant_b' })),
    ).toThrow(ForbiddenException);
  });

  it('rejects public routes carrying an x-tenant-id header (403 Forbidden)', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(true);
    expect(() =>
      guard.canActivate(makeContext(null, { 'x-tenant-id': 'tenant_b' })),
    ).toThrow(ForbiddenException);
  });

  it('allows public routes without x-tenant-id header', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(true);
    expect(guard.canActivate(makeContext(null, {}))).toBe(true);
  });
});
