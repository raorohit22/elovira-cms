import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { IamService } from './iam.service';
import { PasswordService } from './services/password.service';
import { TokenService } from './services/token.service';
import { RedisService } from '../../infrastructure/redis/redis.service';

describe('Stateful JWT Revocation & Blacklist Verification (SEC-002)', () => {
  let iamService: IamService;
  let tokenService: TokenService;
  let redisService: RedisService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        IamService,
        PasswordService,
        TokenService,
        RedisService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string, defaultVal: any) => {
              if (key === 'app.jwt.secret') return 'jwt-super-secret-test-key-123456';
              if (key === 'app.redis.host') return 'localhost';
              if (key === 'app.redis.port') return 6379;
              return defaultVal;
            }),
          },
        },
      ],
    }).compile();

    iamService = module.get<IamService>(IamService);
    tokenService = module.get<TokenService>(TokenService);
    redisService = module.get<RedisService>(RedisService);
  });

  it('should issue a token with JTI and successfully authenticate before revocation', async () => {
    // Generate token
    const token = tokenService.generateToken({
      sub: 'usr_sec_002',
      email: 'sec002@enterprise.com',
      tenantId: 'tenant_sec',
      roles: ['role_user'],
      permissions: ['reports:view'],
    });

    const validated = await iamService.validateToken(token);
    expect(validated).not.toBeNull();
    expect(validated?.id).toBe('usr_sec_002');
  });

  it('should immediately reject authenticated requests once token is revoked', async () => {
    const token = tokenService.generateToken({
      sub: 'usr_revoked_target',
      email: 'revoked@enterprise.com',
      tenantId: 'tenant_sec',
      roles: ['role_user'],
      permissions: ['reports:view'],
    });

    // 1. Valid before revocation
    const beforeRevocation = await iamService.validateToken(token);
    expect(beforeRevocation).not.toBeNull();

    // 2. Revoke token
    const revoked = await iamService.revokeToken(token);
    expect(revoked).toBe(true);

    // 3. Validated should immediately return null (fail closed)
    const afterRevocation = await iamService.validateToken(token);
    expect(afterRevocation).toBeNull();
  });

  it('should return false when trying to revoke a corrupted or forged token', async () => {
    const falseResult = await iamService.revokeToken('corrupted.jwt.token');
    expect(falseResult).toBe(false);
  });
});
