/**
 * @fileoverview Comprehensive Unit & Security Tests for Enterprise Fast Lock & 6-Digit PIN
 */

import * as crypto from 'crypto';
import { BadRequestException, ForbiddenException, HttpException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { ExecutionContext } from '@nestjs/common';
import { RedisService } from '../../../infrastructure/redis/redis.service';
import { AuditService } from '../../audit/audit.service';
import { FastLockGuard } from '../../../common/guards/fast-lock.guard';
import { AuthenticatedUser } from '../../../common/types/auth.types';
import { FastLockRepository } from '../repositories/fast-lock.repository';
import { FastLockService } from '../services/fast-lock.service';
import { IamSessionService } from '../services/iam-session.service';
import { PasswordService } from '../services/password.service';
import { hashPinArgon2id, verifyPinArgon2id } from '../services/pin-crypto.helper';
import { TokenService } from '../services/token.service';

describe('Enterprise Fast Lock & 6-Digit PIN Security Suite', () => {
  jest.setTimeout(30000);
  let redisService: RedisService;
  let tokenService: TokenService;
  let sessionService: IamSessionService;
  let passwordService: PasswordService;
  let repo: FastLockRepository;
  let auditService: AuditService;
  let fastLockService: FastLockService;
  let reflector: Reflector;
  let guard: FastLockGuard;
  let userPasswordHash: string;

  const baseUser: AuthenticatedUser = {
    id: 'usr_doctor_1',
    email: 'dr.smith@elovira.dev',
    tenantId: 'tenant_clinic_1',
    roles: ['role_doctor'],
    permissions: ['clinic:patients:*', 'settings:write'],
    isSuperAdmin: false,
    sid: 'sid_active_001',
  };

  beforeEach(async () => {
    const configService = {
      get: jest.fn((key: string, fallback?: unknown) => {
        if (key === 'app.jwt.secret') return 'test-secret-key-minimum-32-characters-long';
        if (key === 'app.jwt.expiresIn') return '15m';
        if (key === 'app.jwt.refreshExpiresIn') return '7d';
        return fallback;
      }),
    } as unknown as ConfigService;

    redisService = new RedisService(configService);
    (redisService as unknown as { useMemoryFallback: boolean }).useMemoryFallback = true;
    tokenService = new TokenService(configService);
    sessionService = new IamSessionService(redisService, tokenService);
    passwordService = new PasswordService();
    userPasswordHash = await passwordService.hashPassword('PrimaryPass!2026');
    repo = new FastLockRepository(undefined);
    jest.spyOn(repo, 'loadUserAuthSummary').mockResolvedValue({
      id: baseUser.id,
      email: baseUser.email,
      fullName: 'Dr. Jordan Smith',
      passwordHash: userPasswordHash,
      isActive: true,
      tenantId: baseUser.tenantId,
      tenantName: 'Metro Health Clinic',
      roleLabel: 'Doctor',
      avatarUrl: '',
    });
    auditService = new AuditService();
    fastLockService = new FastLockService(repo, sessionService, passwordService, undefined, auditService);
    reflector = new Reflector();
    guard = new FastLockGuard(reflector, fastLockService);

    await sessionService.ensureSessionState(baseUser.sid!, baseUser.id, baseUser.tenantId);
  });

  it('hashes 6-digit PINs with Argon2id and unique salts', async () => {
    const hashA = await hashPinArgon2id('482910');
    const hashB = await hashPinArgon2id('482910');
    expect(hashA).toMatch(/^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);
    expect(hashA).not.toBe(hashB);
    expect(await verifyPinArgon2id('482910', hashA)).toBe(true);
    expect(await verifyPinArgon2id('000000', hashA)).toBe(false);
    await expect(hashPinArgon2id('12ab56')).rejects.toThrow();
  });

  it('verifies scrypt PHC fallback hashes when running on Node <24 runtimes', async () => {
    const salt = crypto.randomBytes(16);
    const digest = crypto.scryptSync('654321', salt, 32, { N: 16384, r: 8, p: 1 });
    const scryptPhc = `$scrypt$ln=14,r=8,p=1$${salt.toString('base64url')}$${digest.toString('base64url')}`;
    expect(await verifyPinArgon2id('654321', scryptPhc)).toBe(true);
    expect(await verifyPinArgon2id('123456', scryptPhc)).toBe(false);
    expect(await verifyPinArgon2id('654321', '$scrypt$bad$format')).toBe(false);
  });

  it('sets up a 6-digit PIN after password verification and locks/unlocks session while preserving sid', async () => {
    await expect(
      fastLockService.setupPin(baseUser, {
        pin: '482910',
        confirmPin: '482910',
        currentPassword: 'WrongPassword',
      }),
    ).rejects.toThrow(UnauthorizedException);

    const statusAfterSetup = await fastLockService.setupPin(baseUser, {
      pin: '482910',
      confirmPin: '482910',
      currentPassword: 'PrimaryPass!2026',
    });
    expect(statusAfterSetup.isEnabled).toBe(true);
    expect(statusAfterSetup.hasPin).toBe(true);

    const lockedStatus = await fastLockService.lockSession(baseUser, { reason: 'SHORTCUT' });
    expect(lockedStatus.isLocked).toBe(true);
    expect(lockedStatus.lockReason).toBe('SHORTCUT');

    const denied = await fastLockService.evaluateSessionAccess(baseUser);
    expect(denied).toEqual({ allowed: false, reason: 'LOCKED', lockReason: 'SHORTCUT' });

    const unlockRes = await fastLockService.verifyAndUnlock(baseUser, { pin: '482910' });
    expect(unlockRes.unlocked).toBe(true);
    expect(unlockRes.status.isLocked).toBe(false);
    expect(await fastLockService.evaluateSessionAccess(baseUser)).toEqual({ allowed: true });
  });

  it('prevents PIN reuse across recent PIN history', async () => {
    await fastLockService.setupPin(baseUser, {
      pin: '112233',
      confirmPin: '112233',
      currentPassword: 'PrimaryPass!2026',
    });
    await expect(
      fastLockService.changePin(baseUser, {
        currentPin: '112233',
        newPin: '112233',
        confirmPin: '112233',
      }),
    ).rejects.toThrow(BadRequestException);

    await fastLockService.changePin(baseUser, {
      currentPin: '112233',
      newPin: '445566',
      confirmPin: '445566',
    });

    await expect(
      fastLockService.changePin(baseUser, {
        currentPin: '445566',
        newPin: '112233',
        confirmPin: '112233',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('enforces progressive delays, brute-force lockout, and allows password recovery', async () => {
    await fastLockService.setupPin(baseUser, {
      pin: '908070',
      confirmPin: '908070',
      currentPassword: 'PrimaryPass!2026',
    });
    await fastLockService.lockSession(baseUser, { reason: 'MANUAL' });

    // Attempts 1 and 2 -> immediate 401
    await expect(fastLockService.verifyAndUnlock(baseUser, { pin: '111111' })).rejects.toThrow(
      UnauthorizedException,
    );
    await expect(fastLockService.verifyAndUnlock(baseUser, { pin: '222222' })).rejects.toThrow(
      UnauthorizedException,
    );

    // Attempt 3 -> triggers 5s progressive cooldown; next immediate retry gets 429
    await expect(fastLockService.verifyAndUnlock(baseUser, { pin: '333333' })).rejects.toThrow(
      UnauthorizedException,
    );
    await expect(fastLockService.verifyAndUnlock(baseUser, { pin: '908070' })).rejects.toThrow(
      HttpException,
    );

    // Fast-forward past cooldown & simulate attempts 4 and 5 -> lockout
    const cred = await repo.getCredential(baseUser.id);
    await repo.upsertCredential({ ...cred!, cooldownUntil: new Date(Date.now() - 1000) });
    await expect(fastLockService.verifyAndUnlock(baseUser, { pin: '444444' })).rejects.toThrow(
      UnauthorizedException,
    );
    const cred4 = await repo.getCredential(baseUser.id);
    await repo.upsertCredential({ ...cred4!, cooldownUntil: new Date(Date.now() - 1000) });

    try {
      await fastLockService.verifyAndUnlock(baseUser, { pin: '555555' });
      fail('Expected 429 lockout error');
    } catch (err) {
      expect(err).toBeInstanceOf(HttpException);
      expect((err as HttpException).getStatus()).toBe(429);
    }

    // Recovery using primary password unlocks session and resets PIN cleanly
    const recovered = await fastLockService.recoverWithPassword(baseUser, {
      password: 'PrimaryPass!2026',
      newPin: '246810',
      confirmPin: '246810',
    });
    expect(recovered.unlocked).toBe(true);
    expect(recovered.status.isLocked).toBe(false);
    expect(recovered.status.isPinLockedOut).toBe(false);

    // Audit trail never contains plaintext PIN or hash
    const audits = await fastLockService.listAuditHistory(baseUser, 20);
    const serialized = JSON.stringify(audits);
    expect(serialized).not.toContain('908070');
    expect(serialized).not.toContain('246810');
    expect(serialized).not.toContain('$argon2id$');
  });

  it('blocks direct API routes with HTTP 423 while locked and rejects revoked or cross-user sessions', async () => {
    await fastLockService.setupPin(baseUser, {
      pin: '135790',
      confirmPin: '135790',
      currentPassword: 'PrimaryPass!2026',
    });
    await fastLockService.lockSession(baseUser, { reason: 'MANUAL' });

    const mockContext = (user: AuthenticatedUser | undefined, allowWhenLocked = false): ExecutionContext =>
      ({
        getHandler: () => function handler() {},
        getClass: () => class Controller {},
        switchToHttp: () => ({
          getRequest: () => ({ user }),
        }),
      }) as unknown as ExecutionContext;

    jest.spyOn(reflector, 'getAllAndOverride').mockImplementation((key: unknown) => {
      if (key === 'isPublic') return false;
      if (key === 'allowWhenLocked') return false;
      return undefined;
    });

    await expect(guard.canActivate(mockContext(baseUser))).rejects.toMatchObject({
      status: 423,
    });

    // @AllowWhenLocked() permits unlock/status
    jest.spyOn(reflector, 'getAllAndOverride').mockImplementation((key: unknown) => {
      if (key === 'isPublic') return false;
      if (key === 'allowWhenLocked') return true;
      return undefined;
    });
    await expect(guard.canActivate(mockContext(baseUser, true))).resolves.toBe(true);

    // Cross-user unlock attempt rejected
    const otherUser: AuthenticatedUser = {
      ...baseUser,
      id: 'usr_attacker_2',
      email: 'attacker@elovira.dev',
    };
    await expect(fastLockService.verifyAndUnlock(otherUser, { pin: '135790' })).rejects.toThrow(
      UnauthorizedException,
    );

    // Revoked session rejected
    await sessionService.markSessionRevoked(baseUser.sid);
    await expect(fastLockService.verifyAndUnlock(baseUser, { pin: '135790' })).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('preserves locked state across refresh token rotations and enforces org policy caps', async () => {
    const issued = await sessionService.issueRefreshToken(baseUser.id, baseUser.tenantId);
    const lockedUser: AuthenticatedUser = { ...baseUser, sid: issued.sid };

    await fastLockService.setupPin(lockedUser, {
      pin: '654321',
      confirmPin: '654321',
      currentPassword: 'PrimaryPass!2026',
    });
    await fastLockService.lockSession(lockedUser, { reason: 'INACTIVITY' });

    const rotated = await sessionService.rotateRefreshToken(issued.rawToken);
    expect(rotated.sid).toBe(issued.sid);
    const postRefreshState = await sessionService.getSessionState(rotated.sid!);
    expect(postRefreshState?.isLocked).toBe(true);

    // Admin disables user overrides & sets max 5m
    await fastLockService.updatePolicy(lockedUser, {
      defaultInactivityMinutes: 2,
      maxInactivityMinutes: 5,
      allowUserOverride: false,
      allowDisableAutoLock: false,
    });

    await expect(
      fastLockService.updatePreferences(lockedUser, { inactivityTimeoutMinutes: 15 }),
    ).rejects.toThrow(ForbiddenException);

    const status = await fastLockService.getStatus(lockedUser);
    expect(status.effectiveInactivityMinutes).toBe(2);
  });

  it('automatically locks session server-side when idle period exceeds effective timeout', async () => {
    await fastLockService.setupPin(baseUser, {
      pin: '314159',
      confirmPin: '314159',
      currentPassword: 'PrimaryPass!2026',
      inactivityTimeoutMinutes: 1,
    });

    const state = await sessionService.getSessionState(baseUser.sid!);
    await redisService.set(
      `iam:session:${baseUser.sid}`,
      JSON.stringify({ ...state!, lastActivityAt: Date.now() - 90_000 }),
      3600,
    );

    const check = await fastLockService.evaluateSessionAccess(baseUser);
    expect(check).toEqual({ allowed: false, reason: 'LOCKED', lockReason: 'INACTIVITY' });
  });
});
