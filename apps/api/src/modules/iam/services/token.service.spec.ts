import { ConfigService } from '@nestjs/config';
import { TokenService, TokenPayload } from './token.service';

describe('TokenService (Cryptographic & Timing-Attack Safe Verification)', () => {
  let tokenService: TokenService;

  beforeEach(() => {
    const configService = {
      get: jest.fn().mockReturnValue('test-secret-key-12345678901234567890'),
    } as unknown as ConfigService;
    tokenService = new TokenService(configService);
  });

  it('should generate and verify a valid token with automatic JTI claim', () => {
    const payload: TokenPayload = {
      sub: 'usr_test1',
      email: 'test@example.com',
      tenantId: 'tenant_1',
      roles: ['role_admin'],
      permissions: ['users:read', 'users:write'],
    };

    const token = tokenService.generateToken(payload);
    expect(token).toBeDefined();
    expect(token.split('.').length).toBe(3);

    const verified = tokenService.verifyToken(token);
    expect(verified).toBeDefined();
    expect(verified?.sub).toBe(payload.sub);
    expect(verified?.email).toBe(payload.email);
    expect(verified?.tenantId).toBe(payload.tenantId);
    expect(verified?.jti).toBeDefined();
    expect(verified?.jti?.startsWith('jti_')).toBe(true);
  });

  it('should reject tampered token signatures', () => {
    const payload: TokenPayload = {
      sub: 'usr_test2',
      email: 'tampered@example.com',
      tenantId: 'tenant_1',
      roles: ['role_user'],
      permissions: ['users:read'],
    };

    const token = tokenService.generateToken(payload);
    const parts = token.split('.');
    // Tamper with payload
    const tamperedPayload = Buffer.from(JSON.stringify({ ...payload, isSuperAdmin: true })).toString('base64url');
    const tamperedToken = `${parts[0]}.${tamperedPayload}.${parts[2]}`;

    const result = tokenService.verifyToken(tamperedToken);
    expect(result).toBeNull();
  });

  it('should perform constant-time comparison correctly', () => {
    expect(tokenService.constantTimeCompare('secret123', 'secret123')).toBe(true);
    expect(tokenService.constantTimeCompare('secret123', 'secret456')).toBe(false);
    expect(tokenService.constantTimeCompare('secret123', 'short')).toBe(false);
  });
});
