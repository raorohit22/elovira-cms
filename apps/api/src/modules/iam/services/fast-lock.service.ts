/**
 * @fileoverview Fast Lock Service — PIN Lifecycle, Session Locking & Org Security Policies
 * @module modules/iam/services/fast-lock.service
 */

import {
  BadRequestException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  Optional,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthenticatedUser } from '../../../common/types/auth.types';
import { AuditService } from '../../audit/audit.service';
import { HashChainService } from '../../audit/services/hash-chain.service';
import { RequestContext } from '../../../common/context/request-context';
import { SecurityActivityRepository } from '../../security-ops/repositories/security-activity.repository';
import {
  ChangeFastLockPinDto,
  DisableFastLockDto,
  LockSessionDto,
  RecoverFastLockDto,
  SetupFastLockDto,
  UpdateFastLockPolicyDto,
  UpdateFastLockPreferencesDto,
  VerifyFastLockPinDto,
} from '../dtos/fast-lock.dto';
import {
  DbSessionLockRecord,
  FastLockCredentialRecord,
  FastLockPolicyRecord,
  FastLockRepository,
} from '../repositories/fast-lock.repository';
import { IamRepository } from '../repositories/iam.repository';
import { IamSessionService, SessionLockStateRecord } from './iam-session.service';
import { PasswordService } from './password.service';
import { hashPinArgon2id, isValidSixDigitPin, verifyPinArgon2id } from './pin-crypto.helper';

const PIN_HISTORY_LIMIT = 3;
const ACTIVITY_DB_SYNC_MS = 60_000;
const ACTIVITY_REDIS_SYNC_MS = 15_000;

export interface FastLockPublicStatus {
  hasPin: boolean;
  isEnabled: boolean;
  isLocked: boolean;
  lockedAt: string | null;
  lockReason: string | null;
  inactivityTimeoutMinutes: number | null;
  effectiveInactivityMinutes: number;
  lockOnTabHidden: boolean;
  effectiveLockOnTabHidden: boolean;
  failedAttempts: number;
  remainingAttempts: number;
  retryAfterSeconds: number;
  isPinLockedOut: boolean;
  pinUpdatedAt: string | null;
  policy: Omit<FastLockPolicyRecord, 'updatedBy' | 'updatedAt'>;
  displayUser: {
    id: string;
    fullName: string;
    email: string;
    roleLabel: string;
    tenantId: string;
    tenantName: string;
    avatarUrl: string;
  };
}

export type SessionAccessCheck =
  | { allowed: true; reason?: undefined; lockReason?: undefined }
  | { allowed: false; reason: 'REVOKED' | 'LOCKED'; lockReason?: string };

@Injectable()
export class FastLockService {
  constructor(
    private readonly repo: FastLockRepository,
    private readonly sessionService: IamSessionService,
    private readonly passwordService: PasswordService,
    @Optional() private readonly iamRepo?: IamRepository,
    @Optional() private readonly auditService?: AuditService,
    @Optional() private readonly hashChainService?: HashChainService,
    @Optional() private readonly activityRepo?: SecurityActivityRepository,
  ) {}

  /** Evaluates active session validity, lock state, and server-side inactivity timeout. */
  async evaluateSessionAccess(user: AuthenticatedUser): Promise<SessionAccessCheck> {
    if (!user.sid) return { allowed: true };

    const session = await this.resolveAuthoritativeSession(user.sid, user.id, user.tenantId);
    if (!session || session.isRevoked) {
      return { allowed: false, reason: 'REVOKED' };
    }
    if (session.userId && session.userId !== user.id) {
      return { allowed: false, reason: 'REVOKED' };
    }
    if (session.isLocked) {
      return { allowed: false, reason: 'LOCKED', lockReason: session.lockReason || 'MANUAL' };
    }

    const cred = await this.repo.getCredential(user.id);
    const policy = await this.repo.getPolicy(user.tenantId);
    const { effectiveMinutes } = this.computeEffectivePreferences(cred, policy);

    if (cred?.isEnabled && cred.pinHash && effectiveMinutes > 0) {
      const idleMs = Date.now() - session.lastActivityAt;
      if (idleMs > effectiveMinutes * 60_000) {
        await this.persistSessionLock(user.sid, user.id, user.tenantId, {
          isLocked: true,
          lockReason: 'INACTIVITY',
        });
        await this.emitAudit(user.tenantId, user.id, user.sid, 'fast_lock:auto_lock', {
          reason: 'INACTIVITY',
          timeoutMinutes: effectiveMinutes,
        });
        return { allowed: false, reason: 'LOCKED', lockReason: 'INACTIVITY' };
      }
    }

    if (Date.now() - session.lastActivityAt >= ACTIVITY_REDIS_SYNC_MS) {
      await this.sessionService.touchSessionActivity(user.sid, session);
      if (Date.now() - session.lastActivityAt >= ACTIVITY_DB_SYNC_MS) {
        await this.repo.touchSessionActivityDb(user.sid);
      }
    }

    return { allowed: true };
  }

  /** Returns sanitized session lock status, policy limits, and lock screen profile display. */
  async getStatus(user: AuthenticatedUser): Promise<FastLockPublicStatus> {
    const cred = await this.repo.getCredential(user.id);
    const policy = await this.repo.getPolicy(user.tenantId);
    let session = user.sid
      ? await this.resolveAuthoritativeSession(user.sid, user.id, user.tenantId)
      : null;

    const { effectiveMinutes, effectiveTabHidden } = this.computeEffectivePreferences(cred, policy);

    if (session && !session.isRevoked && !session.isLocked && cred?.isEnabled && cred.pinHash && effectiveMinutes > 0) {
      if (Date.now() - session.lastActivityAt > effectiveMinutes * 60_000) {
        session = await this.persistSessionLock(session.sid, user.id, user.tenantId, {
          isLocked: true,
          lockReason: 'INACTIVITY',
        });
        await this.emitAudit(user.tenantId, user.id, session.sid, 'fast_lock:auto_lock', {
          reason: 'INACTIVITY',
          timeoutMinutes: effectiveMinutes,
        });
      }
    }

    if (session?.isRevoked) {
      throw new UnauthorizedException('Session has been revoked or expired');
    }

    const lockWindow = this.computeLockoutWindow(cred, policy);
    const summary = await this.repo.loadUserAuthSummary(user.id, user.tenantId);

    return {
      hasPin: Boolean(cred?.pinHash),
      isEnabled: Boolean(cred?.isEnabled && cred?.pinHash),
      isLocked: Boolean(session?.isLocked),
      lockedAt: session?.lockedAt ?? null,
      lockReason: session?.lockReason ?? null,
      inactivityTimeoutMinutes: cred?.inactivityTimeoutMinutes ?? null,
      effectiveInactivityMinutes: effectiveMinutes,
      lockOnTabHidden: Boolean(cred?.lockOnTabHidden),
      effectiveLockOnTabHidden: effectiveTabHidden,
      failedAttempts: cred?.failedAttempts ?? 0,
      remainingAttempts: Math.max(0, policy.maxPinAttempts - (cred?.failedAttempts ?? 0)),
      retryAfterSeconds: lockWindow.retryAfterSeconds,
      isPinLockedOut: lockWindow.isPinLockedOut,
      pinUpdatedAt: cred?.pinUpdatedAt ? cred.pinUpdatedAt.toISOString() : null,
      policy: {
        tenantId: policy.tenantId,
        enforceFastLock: policy.enforceFastLock,
        defaultInactivityMinutes: policy.defaultInactivityMinutes,
        maxInactivityMinutes: policy.maxInactivityMinutes,
        allowUserOverride: policy.allowUserOverride,
        allowDisableAutoLock: policy.allowDisableAutoLock,
        requireLockOnTabHidden: policy.requireLockOnTabHidden,
        maxPinAttempts: policy.maxPinAttempts,
        pinLockoutMinutes: policy.pinLockoutMinutes,
      },
      displayUser: {
        id: user.id,
        fullName: summary?.fullName || user.email,
        email: summary?.email || user.email,
        roleLabel: summary?.roleLabel || user.roleDetails?.map((r) => r.name).join(', ') || 'Staff',
        tenantId: user.tenantId,
        tenantName: summary?.tenantName || user.tenantId,
        avatarUrl: summary?.avatarUrl || '',
      },
    };
  }

  /** Transitions the current authenticated session into LOCKED state without destroying it. */
  async lockSession(user: AuthenticatedUser, dto: LockSessionDto): Promise<FastLockPublicStatus> {
    if (!user.sid) {
      throw new UnauthorizedException('Stateful session identifier required to lock session');
    }
    const session = await this.resolveAuthoritativeSession(user.sid, user.id, user.tenantId);
    if (!session || session.isRevoked) {
      throw new UnauthorizedException('Cannot lock an expired or revoked session');
    }

    const cred = await this.repo.getCredential(user.id);
    if (!cred?.isEnabled || !cred.pinHash) {
      throw new BadRequestException(
        'Configure a 6-digit Fast Lock PIN in Security Settings before locking your screen',
      );
    }

    const reason = dto.reason || 'MANUAL';
    if (!session.isLocked) {
      await this.persistSessionLock(user.sid, user.id, user.tenantId, {
        isLocked: true,
        lockReason: reason,
      });
      const isAuto = reason === 'INACTIVITY' || reason === 'TAB_HIDDEN' || reason === 'WORKSTATION_SLEEP';
      await this.emitAudit(
        user.tenantId,
        user.id,
        user.sid,
        isAuto ? 'fast_lock:auto_lock' : 'fast_lock:manual_lock',
        { reason },
      );
    }

    return this.getStatus(user);
  }

  /** Verifies 6-digit PIN against Argon2id hash with rate limiting and unlocks active session. */
  async verifyAndUnlock(user: AuthenticatedUser, dto: VerifyFastLockPinDto) {
    if (!user.sid) {
      throw new UnauthorizedException('Stateful session identifier missing');
    }
    const session = await this.resolveAuthoritativeSession(user.sid, user.id, user.tenantId);
    if (!session || session.isRevoked || session.userId !== user.id) {
      throw new UnauthorizedException('Session has expired or been revoked');
    }

    const cred = await this.repo.getCredential(user.id);
    if (!cred?.isEnabled || !cred.pinHash) {
      throw new BadRequestException('Fast Lock PIN is not configured; use password recovery');
    }

    const policy = await this.repo.getPolicy(user.tenantId);
    this.assertWithinRateLimit(cred, policy);

    const matched = await verifyPinArgon2id(dto.pin, cred.pinHash);
    if (!matched) {
      await this.handleFailedPinAttempt(user, cred, policy, 'verify');
    }

    if (cred.failedAttempts > 0 || cred.cooldownUntil || cred.lockedUntil) {
      await this.repo.upsertCredential({
        ...cred,
        failedAttempts: 0,
        cooldownUntil: null,
        lockedUntil: null,
      });
    }

    await this.persistSessionLock(user.sid, user.id, user.tenantId, {
      isLocked: false,
      lockReason: null,
    });
    await this.emitAudit(user.tenantId, user.id, user.sid, 'fast_lock:unlock_success', {});
    return { unlocked: true, status: await this.getStatus(user) };
  }

  /** Creates or re-enables a user's 6-digit Fast Lock PIN after password verification. */
  async setupPin(user: AuthenticatedUser, dto: SetupFastLockDto): Promise<FastLockPublicStatus> {
    if (dto.pin !== dto.confirmPin) {
      throw new BadRequestException('PIN and confirmation PIN do not match');
    }
    await this.verifyUserPrimaryPassword(user, dto.currentPassword);

    const existing = await this.repo.getCredential(user.id);
    if (existing?.pinHash) {
      const reused = await this.isPinReused(dto.pin, existing.pinHash, existing.previousPinHashes);
      if (reused) {
        throw new BadRequestException('New PIN cannot match your previously used PIN');
      }
    }

    const policy = await this.repo.getPolicy(user.tenantId);
    const boundedTimeout = this.clampTimeoutPreference(dto.inactivityTimeoutMinutes, policy);
    const pinHash = await hashPinArgon2id(dto.pin);
    const now = new Date();

    await this.repo.upsertCredential({
      userId: user.id,
      tenantId: user.tenantId,
      pinHash,
      previousPinHashes: existing?.pinHash
        ? [existing.pinHash, ...(existing.previousPinHashes || [])].slice(0, PIN_HISTORY_LIMIT)
        : existing?.previousPinHashes || [],
      isEnabled: true,
      inactivityTimeoutMinutes: boundedTimeout ?? existing?.inactivityTimeoutMinutes ?? null,
      lockOnTabHidden:
        dto.lockOnTabHidden !== undefined
          ? dto.lockOnTabHidden
          : existing?.lockOnTabHidden ?? false,
      failedAttempts: 0,
      cooldownUntil: null,
      lockedUntil: null,
      pinUpdatedAt: now,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    });

    await this.emitAudit(user.tenantId, user.id, user.sid, 'fast_lock:enabled', {
      event: existing?.pinHash ? 'pin_reset_enabled' : 'pin_created',
    });
    return this.getStatus(user);
  }

  /** Rotates an existing Fast Lock PIN with current PIN or account password check and reuse defense. */
  async changePin(user: AuthenticatedUser, dto: ChangeFastLockPinDto): Promise<FastLockPublicStatus> {
    if (dto.newPin !== dto.confirmPin) {
      throw new BadRequestException('New PIN and confirmation PIN do not match');
    }
    const cred = await this.repo.getCredential(user.id);
    if (!cred?.isEnabled || !cred.pinHash) {
      throw new BadRequestException('Fast Lock PIN is not currently enabled');
    }

    const policy = await this.repo.getPolicy(user.tenantId);
    if (dto.currentPassword) {
      await this.verifyUserPrimaryPassword(user, dto.currentPassword);
    } else if (dto.currentPin && isValidSixDigitPin(dto.currentPin)) {
      this.assertWithinRateLimit(cred, policy);
      const validCurrent = await verifyPinArgon2id(dto.currentPin, cred.pinHash);
      if (!validCurrent) {
        await this.handleFailedPinAttempt(user, cred, policy, 'change_pin');
      }
    } else {
      throw new BadRequestException('Provide your current 6-digit PIN or account password');
    }

    const isReused = await this.isPinReused(dto.newPin, cred.pinHash, cred.previousPinHashes);
    if (isReused) {
      throw new BadRequestException('Cannot reuse your current or recent Fast Lock PINs');
    }

    const nextHash = await hashPinArgon2id(dto.newPin);
    const nextHistory = [cred.pinHash, ...(cred.previousPinHashes || [])].slice(0, PIN_HISTORY_LIMIT);

    await this.repo.upsertCredential({
      ...cred,
      pinHash: nextHash,
      previousPinHashes: nextHistory,
      failedAttempts: 0,
      cooldownUntil: null,
      lockedUntil: null,
      pinUpdatedAt: new Date(),
    });

    await this.emitAudit(user.tenantId, user.id, user.sid, 'fast_lock:pin_changed', {});
    return this.getStatus(user);
  }

  /** Disables Fast Lock after primary account password verification (when not mandated or authorized). */
  async disablePin(user: AuthenticatedUser, dto: DisableFastLockDto): Promise<FastLockPublicStatus> {
    await this.verifyUserPrimaryPassword(user, dto.currentPassword);
    const existing = await this.repo.getCredential(user.id);
    if (!existing) {
      return this.getStatus(user);
    }

    const history = existing.pinHash
      ? [existing.pinHash, ...(existing.previousPinHashes || [])].slice(0, PIN_HISTORY_LIMIT)
      : existing.previousPinHashes;

    await this.repo.upsertCredential({
      ...existing,
      pinHash: null,
      previousPinHashes: history,
      isEnabled: false,
      failedAttempts: 0,
      cooldownUntil: null,
      lockedUntil: null,
    });

    if (user.sid) {
      await this.persistSessionLock(user.sid, user.id, user.tenantId, {
        isLocked: false,
        lockReason: null,
      });
    }

    await this.emitAudit(user.tenantId, user.id, user.sid, 'fast_lock:disabled', {});
    return this.getStatus(user);
  }

  /** Unlocks a locked session using primary password (and optionally resets PIN). */
  async recoverWithPassword(user: AuthenticatedUser, dto: RecoverFastLockDto) {
    if (!user.sid) {
      throw new UnauthorizedException('Stateful session identifier missing');
    }
    const session = await this.resolveAuthoritativeSession(user.sid, user.id, user.tenantId);
    if (!session || session.isRevoked || session.userId !== user.id) {
      throw new UnauthorizedException('Session has expired or been revoked');
    }

    await this.verifyUserPrimaryPassword(user, dto.password);

    const existing = await this.repo.getCredential(user.id);
    if (dto.newPin) {
      if (dto.newPin !== dto.confirmPin) {
        throw new BadRequestException('New PIN and confirmation PIN do not match');
      }
      if (existing && (await this.isPinReused(dto.newPin, existing.pinHash, existing.previousPinHashes))) {
        throw new BadRequestException('Cannot reuse your current or recent Fast Lock PINs');
      }
      const nextHash = await hashPinArgon2id(dto.newPin);
      const history = existing?.pinHash
        ? [existing.pinHash, ...(existing.previousPinHashes || [])].slice(0, PIN_HISTORY_LIMIT)
        : existing?.previousPinHashes || [];
      const now = new Date();
      await this.repo.upsertCredential({
        userId: user.id,
        tenantId: user.tenantId,
        pinHash: nextHash,
        previousPinHashes: history,
        isEnabled: true,
        inactivityTimeoutMinutes: existing?.inactivityTimeoutMinutes ?? null,
        lockOnTabHidden: existing?.lockOnTabHidden ?? false,
        failedAttempts: 0,
        cooldownUntil: null,
        lockedUntil: null,
        pinUpdatedAt: now,
        createdAt: existing?.createdAt || now,
        updatedAt: now,
      });
    } else if (existing) {
      const disable = Boolean(dto.disablePinAfterUnlock);
      await this.repo.upsertCredential({
        ...existing,
        pinHash: disable ? null : existing.pinHash,
        previousPinHashes:
          disable && existing.pinHash
            ? [existing.pinHash, ...(existing.previousPinHashes || [])].slice(0, PIN_HISTORY_LIMIT)
            : existing.previousPinHashes,
        isEnabled: disable ? false : existing.isEnabled,
        failedAttempts: 0,
        cooldownUntil: null,
        lockedUntil: null,
      });
    }

    await this.persistSessionLock(user.sid, user.id, user.tenantId, {
      isLocked: false,
      lockReason: null,
    });
    await this.emitAudit(user.tenantId, user.id, user.sid, 'fast_lock:recovery_unlocked', {
      pinReset: Boolean(dto.newPin),
      pinDisabled: Boolean(dto.disablePinAfterUnlock),
    });

    return { unlocked: true, status: await this.getStatus(user) };
  }

  /** Updates user auto-lock inactivity and tab-hide preferences within organization policy caps. */
  async updatePreferences(
    user: AuthenticatedUser,
    dto: UpdateFastLockPreferencesDto,
  ): Promise<FastLockPublicStatus> {
    const policy = await this.repo.getPolicy(user.tenantId);
    const existing = await this.repo.getCredential(user.id);
    if (!policy.allowUserOverride && dto.inactivityTimeoutMinutes !== undefined) {
      throw new ForbiddenException(
        'Organization security policy prohibits overriding the default inactivity lock timeout',
      );
    }

    const boundedTimeout = this.clampTimeoutPreference(dto.inactivityTimeoutMinutes, policy);
    const now = new Date();
    await this.repo.upsertCredential({
      userId: user.id,
      tenantId: user.tenantId,
      pinHash: existing?.pinHash ?? null,
      previousPinHashes: existing?.previousPinHashes ?? [],
      isEnabled: existing?.isEnabled ?? false,
      inactivityTimeoutMinutes:
        boundedTimeout !== undefined
          ? boundedTimeout
          : existing?.inactivityTimeoutMinutes ?? null,
      lockOnTabHidden:
        dto.lockOnTabHidden !== undefined
          ? dto.lockOnTabHidden
          : existing?.lockOnTabHidden ?? false,
      failedAttempts: existing?.failedAttempts ?? 0,
      cooldownUntil: existing?.cooldownUntil ?? null,
      lockedUntil: existing?.lockedUntil ?? null,
      pinUpdatedAt: existing?.pinUpdatedAt ?? null,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    });

    await this.emitAudit(user.tenantId, user.id, user.sid, 'fast_lock:preferences_updated', {
      inactivityTimeoutMinutes: boundedTimeout ?? existing?.inactivityTimeoutMinutes ?? null,
      lockOnTabHidden: dto.lockOnTabHidden,
    });
    return this.getStatus(user);
  }

  async getPolicy(tenantId: string): Promise<FastLockPolicyRecord> {
    return this.repo.getPolicy(tenantId);
  }

  async updatePolicy(
    user: AuthenticatedUser,
    dto: UpdateFastLockPolicyDto,
  ): Promise<FastLockPolicyRecord> {
    const current = await this.repo.getPolicy(user.tenantId);
    const maxInactivityMinutes = dto.maxInactivityMinutes ?? current.maxInactivityMinutes;
    let defaultInactivityMinutes = dto.defaultInactivityMinutes ?? current.defaultInactivityMinutes;
    const allowDisableAutoLock = dto.allowDisableAutoLock ?? current.allowDisableAutoLock;

    if (!allowDisableAutoLock && defaultInactivityMinutes === 0) {
      defaultInactivityMinutes = Math.min(5, maxInactivityMinutes);
    }
    if (defaultInactivityMinutes > maxInactivityMinutes) {
      defaultInactivityMinutes = maxInactivityMinutes;
    }

    const updated = await this.repo.upsertPolicy({
      tenantId: user.tenantId,
      enforceFastLock: dto.enforceFastLock ?? current.enforceFastLock,
      defaultInactivityMinutes,
      maxInactivityMinutes,
      allowUserOverride: dto.allowUserOverride ?? current.allowUserOverride,
      allowDisableAutoLock,
      requireLockOnTabHidden: dto.requireLockOnTabHidden ?? current.requireLockOnTabHidden,
      maxPinAttempts: dto.maxPinAttempts ?? current.maxPinAttempts,
      pinLockoutMinutes: dto.pinLockoutMinutes ?? current.pinLockoutMinutes,
      updatedBy: user.id,
      updatedAt: new Date(),
    });

    await this.emitAudit(user.tenantId, user.id, user.sid, 'fast_lock:policy_updated', {
      enforceFastLock: updated.enforceFastLock,
      defaultInactivityMinutes: updated.defaultInactivityMinutes,
      maxInactivityMinutes: updated.maxInactivityMinutes,
      maxPinAttempts: updated.maxPinAttempts,
    });
    return updated;
  }

  async listAuditHistory(user: AuthenticatedUser, limit = 25) {
    const canViewAll = Boolean(
      user.isSuperAdmin ||
        (user.permissions || []).some((p) => p === '*' || p === 'audit:read' || p === 'audit:*'),
    );
    return this.repo.listAudit(user.tenantId, canViewAll ? undefined : user.id, limit);
  }

  private async resolveAuthoritativeSession(
    sid: string,
    userId: string,
    tenantId: string,
  ): Promise<SessionLockStateRecord | null> {
    const cached = await this.sessionService.getSessionState(sid);
    if (cached) {
      if (cached.isRevoked) return cached;
      if (this.repo.isAvailable()) {
        const dbRow = await this.repo.getSessionRecord(sid);
        if (dbRow && (dbRow.isRevoked || dbRow.expiresAt.getTime() < Date.now())) {
          if (dbRow.isLocked) {
            await this.emitAudit(tenantId, userId, sid, 'fast_lock:session_expired_while_locked', {});
          }
          await this.sessionService.markSessionRevoked(sid);
          return { ...cached, isRevoked: true, isLocked: false };
        }
      }
      return cached;
    }

    if (!this.repo.isAvailable()) return null;
    const dbRow: DbSessionLockRecord | null = await this.repo.getSessionRecord(sid);
    if (!dbRow) return null;

    if (dbRow.isRevoked || dbRow.expiresAt.getTime() < Date.now()) {
      if (dbRow.isLocked) {
        await this.emitAudit(tenantId, userId, sid, 'fast_lock:session_expired_while_locked', {});
      }
      return {
        sid: dbRow.sid,
        userId: dbRow.userId,
        tenantId: dbRow.tenantId,
        isLocked: false,
        lockedAt: null,
        lockReason: null,
        lastActivityAt: dbRow.lastActivityAt.getTime(),
        isRevoked: true,
        createdAt: dbRow.lastActivityAt.getTime(),
      };
    }

    // Rehydrate Redis session cache cleanly from authoritative PostgreSQL session row
    if (dbRow.isLocked) {
      return this.sessionService.setSessionLockState(sid, dbRow.userId, dbRow.tenantId, {
        isLocked: true,
        lockReason: dbRow.lockReason || 'MANUAL',
      });
    }
    return this.sessionService.ensureSessionState(sid, dbRow.userId, dbRow.tenantId);
  }

  private async persistSessionLock(
    sid: string,
    userId: string,
    tenantId: string,
    params: { isLocked: boolean; lockReason?: string | null },
  ): Promise<SessionLockStateRecord> {
    const state = await this.sessionService.setSessionLockState(sid, userId, tenantId, params);
    await this.repo.updateSessionLock(sid, userId, params);
    return state;
  }

  private computeEffectivePreferences(
    cred: FastLockCredentialRecord | null,
    policy: FastLockPolicyRecord,
  ): { effectiveMinutes: number; effectiveTabHidden: boolean } {
    const effectiveTabHidden = Boolean(policy.requireLockOnTabHidden || cred?.lockOnTabHidden);
    if (!policy.allowUserOverride || cred?.inactivityTimeoutMinutes === null || cred?.inactivityTimeoutMinutes === undefined) {
      return { effectiveMinutes: policy.defaultInactivityMinutes, effectiveTabHidden };
    }
    let minutes = cred.inactivityTimeoutMinutes;
    if (!policy.allowDisableAutoLock && minutes === 0) {
      minutes = policy.defaultInactivityMinutes > 0 ? policy.defaultInactivityMinutes : policy.maxInactivityMinutes;
    }
    if (minutes > policy.maxInactivityMinutes) {
      minutes = policy.maxInactivityMinutes;
    }
    return { effectiveMinutes: minutes, effectiveTabHidden };
  }

  private clampTimeoutPreference(minutes: number | undefined, policy: FastLockPolicyRecord): number | undefined {
    if (minutes === undefined) return undefined;
    if (!policy.allowDisableAutoLock && minutes === 0) {
      throw new ForbiddenException('Organization policy does not permit disabling auto-lock');
    }
    if (minutes > policy.maxInactivityMinutes) {
      return policy.maxInactivityMinutes;
    }
    return minutes;
  }

  private computeLockoutWindow(cred: FastLockCredentialRecord | null, policy: FastLockPolicyRecord) {
    const now = Date.now();
    const lockedUntilMs = cred?.lockedUntil?.getTime() ?? 0;
    const cooldownUntilMs = cred?.cooldownUntil?.getTime() ?? 0;
    const maxUntilMs = Math.max(lockedUntilMs, cooldownUntilMs);
    const retryAfterSeconds = maxUntilMs > now ? Math.ceil((maxUntilMs - now) / 1000) : 0;
    const isPinLockedOut = lockedUntilMs > now && (cred?.failedAttempts ?? 0) >= policy.maxPinAttempts;
    return { retryAfterSeconds, isPinLockedOut };
  }

  private assertWithinRateLimit(cred: FastLockCredentialRecord, policy: FastLockPolicyRecord): void {
    const { retryAfterSeconds, isPinLockedOut } = this.computeLockoutWindow(cred, policy);
    if (retryAfterSeconds > 0) {
      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          error: 'Too Many Requests',
          code: 'FAST_LOCK_RATE_LIMITED',
          message: isPinLockedOut
            ? `PIN verification locked due to repeated failures. Use password recovery or wait ${retryAfterSeconds}s.`
            : `Please wait ${retryAfterSeconds}s before retrying your PIN.`,
          retryAfterSeconds,
          isPinLockedOut,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }

  private async handleFailedPinAttempt(
    user: AuthenticatedUser,
    cred: FastLockCredentialRecord,
    policy: FastLockPolicyRecord,
    context: 'verify' | 'change_pin',
  ): Promise<never> {
    const nextAttempts = cred.failedAttempts + 1;
    const now = Date.now();
    let cooldownUntil: Date | null = null;
    let lockedUntil: Date | null = null;
    let delaySeconds = 0;

    if (nextAttempts >= policy.maxPinAttempts) {
      delaySeconds = policy.pinLockoutMinutes * 60;
      lockedUntil = new Date(now + delaySeconds * 1000);
    } else if (nextAttempts === 4) {
      delaySeconds = 15;
      cooldownUntil = new Date(now + delaySeconds * 1000);
    } else if (nextAttempts === 3) {
      delaySeconds = 5;
      cooldownUntil = new Date(now + delaySeconds * 1000);
    }

    await this.repo.upsertCredential({
      ...cred,
      failedAttempts: nextAttempts,
      cooldownUntil,
      lockedUntil,
    });

    await this.emitAudit(user.tenantId, user.id, user.sid, 'fast_lock:unlock_failed', {
      context,
      failedAttempts: nextAttempts,
      lockedOut: Boolean(lockedUntil),
    });

    const remainingAttempts = Math.max(0, policy.maxPinAttempts - nextAttempts);
    if (lockedUntil) {
      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          error: 'Too Many Requests',
          code: 'FAST_LOCK_LOCKED_OUT',
          message: `Maximum PIN attempts reached. Session locked for ${policy.pinLockoutMinutes} minutes or unlock with password recovery.`,
          retryAfterSeconds: delaySeconds,
          remainingAttempts: 0,
          isPinLockedOut: true,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    throw new UnauthorizedException({
      statusCode: HttpStatus.UNAUTHORIZED,
      error: 'Unauthorized',
      code: 'INVALID_PIN',
      message:
        delaySeconds > 0
          ? `Incorrect 6-digit PIN (${remainingAttempts} attempts left). Wait ${delaySeconds}s before retrying.`
          : `Incorrect 6-digit PIN (${remainingAttempts} attempts remaining).`,
      retryAfterSeconds: delaySeconds,
      remainingAttempts,
      isPinLockedOut: false,
    });
  }

  private async verifyUserPrimaryPassword(user: AuthenticatedUser, rawPassword: string): Promise<void> {
    if (await this.sessionService.assertNotLocked(user.email)) {
      throw new ForbiddenException(
        'Account is temporarily locked due to failed credential verifications. Try again later.',
      );
    }

    let passwordHash = (await this.repo.loadUserAuthSummary(user.id, user.tenantId))?.passwordHash;
    if (!passwordHash && this.iamRepo?.isAvailable()) {
      const dbUser = await this.iamRepo.loadUserByLookup({ userId: user.id }, user.tenantId);
      passwordHash = dbUser?.passwordHash;
    }

    if (!passwordHash) {
      throw new BadRequestException('Primary password verification is unavailable for this account');
    }

    const ok = await this.passwordService.verifyPassword(rawPassword, passwordHash);
    if (!ok) {
      await this.sessionService.recordFailedAttempt(user.email);
      throw new UnauthorizedException('Incorrect account password');
    }
    await this.sessionService.clearFailedAttempts(user.email);
  }

  private async isPinReused(
    candidatePin: string,
    currentHash: string | null,
    previousHashes: string[],
  ): Promise<boolean> {
    const hashes = [currentHash, ...(previousHashes || [])].filter((h): h is string => Boolean(h));
    for (const h of hashes) {
      if (await verifyPinArgon2id(candidatePin, h)) return true;
    }
    return false;
  }

  private async emitAudit(
    tenantId: string,
    userId: string,
    sid: string | undefined,
    action: string,
    metadata: Record<string, unknown>,
  ): Promise<void> {
    await this.repo.recordAudit({ tenantId, userId, sid, action, metadata });
    await this.auditService
      ?.log({
        actorId: userId,
        action,
        resource: 'fast_lock',
        resourceId: sid || userId,
        explicitTenantId: tenantId,
        details: metadata,
      })
      .catch(() => undefined);
    await this.hashChainService
      ?.appendBlock(tenantId, { actorId: userId, action, sid: sid || null, ...metadata }, { module: 'fast_lock' })
      .catch(() => undefined);
    if (this.activityRepo) {
      await this.activityRepo
        .recordLoginEvent({
          tenantId,
          userId,
          sessionId: sid || null,
          ipAddress: RequestContext.getClientIp() || '127.0.0.1',
          ipVersion: (RequestContext.getIpVersion() || 4) as 4 | 6,
          eventType: 'fast_lock',
          status: action.includes('failed') ? 'failure' : 'success',
          failureReason: action.includes('failed') ? action : null,
          userAgent: RequestContext.getUserAgent() || null,
          isSuspicious: action.includes('failed'),
          riskScore: action.includes('failed') ? 45 : 0,
          metadata: { action, ...metadata },
        })
        .catch(() => undefined);
    }
  }
}
