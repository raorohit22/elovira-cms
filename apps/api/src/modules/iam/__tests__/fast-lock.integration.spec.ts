/**
 * @fileoverview End-to-End HTTP Integration & Security Tests for Fast Lock
 * @description
 * Exercises the full NestJS HTTP request lifecycle (TokenAuthMiddleware,
 * ThrottlerGuard, DefaultDenyAuthGuard, FastLockGuard, RbacGuard, TenantConsistencyGuard,
 * GlobalExceptionFilter, and TransformResponseInterceptor) using Supertest.
 */

import { Controller, Get, INestApplication } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import * as request from 'supertest';
import { NextFunction, Request, Response } from 'express';
import { appConfig } from '../../../config/app.config';
import { RequestContextMiddleware } from '../../../common/context/request-context.middleware';
import { RequestContext } from '../../../common/context/request-context';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import { GlobalExceptionFilter } from '../../../common/exceptions/global-exception.filter';
import { DefaultDenyAuthGuard } from '../../../common/guards/default-deny-auth.guard';
import { FastLockGuard } from '../../../common/guards/fast-lock.guard';
import { RbacGuard } from '../../../common/guards/rbac.guard';
import { TenantConsistencyGuard } from '../../../common/guards/tenant-consistency.guard';
import { TransformResponseInterceptor } from '../../../common/interceptors/transform-response.interceptor';
import { RedisService } from '../../../infrastructure/redis/redis.service';
import { AuditService } from '../../audit/audit.service';
import { HashChainService } from '../../audit/services/hash-chain.service';
import { FastLockController } from '../controllers/fast-lock.controller';
import { IamController } from '../iam.controller';
import { IamService } from '../iam.service';
import { FastLockRepository } from '../repositories/fast-lock.repository';
import { IamRepository } from '../repositories/iam.repository';
import { ApiKeyService } from '../services/api-key.service';
import { FastLockService } from '../services/fast-lock.service';
import { IamSessionService } from '../services/iam-session.service';
import { PasswordService } from '../services/password.service';
import { TokenService } from '../services/token.service';
import { UserManagementService } from '../services/user-management.service';

@Controller('test-clinical')
class DummyClinicalController {
  @Get('patients')
  @RequirePermissions('clinic:patients:read')
  listPatients() {
    return { items: [{ id: 'pat_1', fullName: 'Jane Doe' }] };
  }
}

describe('Fast Lock HTTP Integration & Security Pipeline', () => {
  jest.setTimeout(30000);
  let app: INestApplication;
  let iamService: IamService;
  let fastLockRepo: FastLockRepository;
  let passwordService: PasswordService;

  beforeAll(async () => {
    process.env.JWT_SECRET = 'integration-test-jwt-secret-key-min-32-chars';

    const configMock = {
      get: (key: string, fallback?: unknown) => {
        if (key === 'app.jwt.secret') return 'integration-test-jwt-secret-key-min-32-chars';
        if (key === 'app.jwt.expiresIn') return '15m';
        if (key === 'app.jwt.refreshExpiresIn') return '7d';
        return fallback;
      },
    } as unknown as ConfigService;

    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ isGlobal: true, load: [appConfig] }),
        ThrottlerModule.forRoot([{ ttl: 60000, limit: 200 }]),
      ],
      controllers: [IamController, FastLockController, DummyClinicalController],
      providers: [
        { provide: ConfigService, useValue: configMock },
        {
          provide: RedisService,
          useFactory: () => {
            const rs = new RedisService(configMock);
            rs.onModuleInit = jest.fn();
            (rs as unknown as { useMemoryFallback: boolean }).useMemoryFallback = true;
            return rs;
          },
        },
        PasswordService,
        TokenService,
        IamSessionService,
        IamRepository,
        FastLockRepository,
        FastLockService,
        IamService,
        ApiKeyService,
        { provide: UserManagementService, useValue: {} },
        AuditService,
        HashChainService,
        { provide: APP_GUARD, useClass: ThrottlerGuard },
        { provide: APP_GUARD, useClass: DefaultDenyAuthGuard },
        { provide: APP_GUARD, useClass: FastLockGuard },
        { provide: APP_GUARD, useClass: RbacGuard },
        { provide: APP_GUARD, useClass: TenantConsistencyGuard },
        { provide: APP_FILTER, useClass: GlobalExceptionFilter },
        { provide: APP_INTERCEPTOR, useClass: TransformResponseInterceptor },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    iamService = moduleRef.get(IamService);
    fastLockRepo = moduleRef.get(FastLockRepository);
    passwordService = moduleRef.get(PasswordService);

    app.use((req: Request, res: Response, next: NextFunction) => {
      new RequestContextMiddleware().use(req, res, () => {
        const auth = req.headers.authorization;
        if (auth && auth.startsWith('Bearer ')) {
          void iamService.validateToken(auth.slice(7).trim()).then((user) => {
            if (user) {
              (req as Request & { user?: typeof user }).user = user;
              RequestContext.setUser(user);
            }
            next();
          });
        } else {
          next();
        }
      });
    });

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('enforces end-to-end lock, 423 API blocking, refresh preservation, recovery, and logout revocation', async () => {
    // 1. Register first user (gets role_superadmin + sid) & wire password summary for in-memory mode
    const regRes = await request(app.getHttpServer())
      .post('/iam/register')
      .send({
        email: 'doctor@elovira.dev',
        password: 'StrongPassword!123',
        fullName: 'Dr. Alice Patel',
        tenantId: 'tenant_clinic_int',
      })
      .expect(201);

    const tokenA: string = regRes.body.data.token;
    const cookies: string[] = regRes.headers['set-cookie'] as unknown as string[];
    const userIdA: string = regRes.body.data.user.id;
    const hashA = await passwordService.hashPassword('StrongPassword!123');

    jest.spyOn(fastLockRepo, 'loadUserAuthSummary').mockImplementation(async (uid) => {
      if (uid === userIdA) {
        return {
          id: userIdA,
          email: 'doctor@elovira.dev',
          fullName: 'Dr. Alice Patel',
          passwordHash: hashA,
          isActive: true,
          tenantId: 'tenant_clinic_int',
          tenantName: 'Clinic Int',
          roleLabel: 'SuperAdmin',
          avatarUrl: '',
        };
      }
      return null;
    });

    // 2. Protected route works before lock
    await request(app.getHttpServer())
      .get('/test-clinical/patients')
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(200);

    // 3. Unauthenticated lock/verify rejected with 401
    await request(app.getHttpServer()).get('/iam/fast-lock/status').expect(401);
    await request(app.getHttpServer()).post('/iam/fast-lock/verify').send({ pin: '123456' }).expect(401);

    // 4. Setup 6-digit PIN
    await request(app.getHttpServer())
      .post('/iam/fast-lock/setup')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ pin: '592841', confirmPin: '592841', currentPassword: 'WrongPassword' })
      .expect(401);

    await request(app.getHttpServer())
      .post('/iam/fast-lock/setup')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ pin: '592841', confirmPin: '592841', currentPassword: 'StrongPassword!123' })
      .expect(200);

    // 5. Activate Fast Lock
    const lockRes = await request(app.getHttpServer())
      .post('/iam/fast-lock/lock')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ reason: 'SHORTCUT' })
      .expect(200);
    expect(lockRes.body.data.isLocked).toBe(true);

    // 6. Protected clinical route & /iam/me fail with 423 Locked while session is locked
    const blockedClinical = await request(app.getHttpServer())
      .get('/test-clinical/patients')
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(423);
    expect(blockedClinical.body.code).toBe('SESSION_LOCKED');

    await request(app.getHttpServer())
      .get('/iam/me')
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(423);

    // 7. Refresh token rotation preserves lock state on regenerated JWT
    const refreshRes = await request(app.getHttpServer())
      .post('/iam/refresh')
      .set('Cookie', cookies)
      .expect(200);
    expect(refreshRes.body.data.isLocked).toBe(true);
    const refreshedToken: string = refreshRes.body.data.token;
    const refreshedCookies: string[] = refreshRes.headers['set-cookie'] as unknown as string[];

    await request(app.getHttpServer())
      .get('/test-clinical/patients')
      .set('Authorization', `Bearer ${refreshedToken}`)
      .expect(423);

    // 8. Unlock using valid PIN
    const verifyRes = await request(app.getHttpServer())
      .post('/iam/fast-lock/verify')
      .set('Authorization', `Bearer ${refreshedToken}`)
      .send({ pin: '592841' })
      .expect(200);
    expect(verifyRes.body.data.unlocked).toBe(true);

    // 9. Protected route immediately works again with existing session
    await request(app.getHttpServer())
      .get('/test-clinical/patients')
      .set('Authorization', `Bearer ${refreshedToken}`)
      .expect(200);

    // 10. Lock again and logout from locked screen -> session cannot be refreshed or unlocked anymore
    await request(app.getHttpServer())
      .post('/iam/fast-lock/lock')
      .set('Authorization', `Bearer ${refreshedToken}`)
      .send({ reason: 'MANUAL' })
      .expect(200);

    await request(app.getHttpServer())
      .post('/iam/logout')
      .set('Authorization', `Bearer ${refreshedToken}`)
      .set('Cookie', refreshedCookies)
      .expect(200);

    await request(app.getHttpServer())
      .post('/iam/fast-lock/verify')
      .set('Authorization', `Bearer ${refreshedToken}`)
      .send({ pin: '592841' })
      .expect(401);

    await request(app.getHttpServer())
      .post('/iam/refresh')
      .set('Cookie', refreshedCookies)
      .expect(401);
  });
});
