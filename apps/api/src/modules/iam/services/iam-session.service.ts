/**
 * @fileoverview IAM Session Lifecycle, Refresh Token Rotation & Lockout Service
 * @module modules/iam/services/iam-session.service
 * @description
 * Encapsulates Redis-backed session controls:
 * - Access token JTI blacklisting (`blacklist:token:<jti>`)
 * - 7-day rotated refresh token storage (`auth:refresh:<hash>`) with replay detection
 * - Brute-force login attempt counter and account lockout windows
 */

import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { RedisService } from '../../../infrastructure/redis/redis.service';
import { TokenService } from './token.service';

export interface StoredRefreshSession {
  userId: string;
  tenantId: string;
  familyId: string;
  sid?: string;
  issuedAt: number;
}

export interface SessionLockStateRecord {
  sid: string;
  userId: string;
  tenantId: string;
  isLocked: boolean;
  lockedAt: string | null;
  lockReason: string | null;
  lastActivityAt: number;
  isRevoked: boolean;
  createdAt: number;
}

@Injectable()
export class IamSessionService {
  private readonly logger = new Logger(IamSessionService.name);
  private readonly maxFailedLogins = 5;
  private readonly lockoutSeconds = 300;

  constructor(
    private readonly redisService: RedisService,
    private readonly tokenService: TokenService,
  ) {}

  /** Asserts that an email account is not currently locked due to failed attempts. */
  async assertNotLocked(email: string): Promise<string | null> {
    return this.redisService.get(`lockout:${email}`);
  }

  /** Clears failed-login tracker after valid credential verification. */
  async clearFailedAttempts(email: string): Promise<void> {
    await this.redisService.del(`failed_logins:${email}`);
  }

  /** Records a failed login attempt and activates lockout threshold at 5 failures. */
  async recordFailedAttempt(email: string): Promise<void> {
    const failedKey = `failed_logins:${email}`;
    const lockoutKey = `lockout:${email}`;
    const raw = await this.redisService.get(failedKey);
    const attempts = (raw ? parseInt(raw, 10) : 0) + 1;

    if (attempts >= this.maxFailedLogins) {
      await this.redisService.set(lockoutKey, 'locked', this.lockoutSeconds);
      await this.redisService.del(failedKey);
    } else {
      await this.redisService.set(failedKey, String(attempts), this.lockoutSeconds);
    }
  }

  /** Ensures a stateful session metadata entry exists in Redis with refresh TTL. */
  async ensureSessionState(sid: string, userId: string, tenantId: string): Promise<SessionLockStateRecord> {
    const existing = await this.getSessionState(sid);
    if (existing) return existing;

    const record: SessionLockStateRecord = {
      sid,
      userId,
      tenantId,
      isLocked: false,
      lockedAt: null,
      lockReason: null,
      lastActivityAt: Date.now(),
      isRevoked: false,
      createdAt: Date.now(),
    };
    const ttl = this.tokenService.getRefreshTtlSeconds();
    await this.redisService.set(`iam:session:${sid}`, JSON.stringify(record), ttl);
    await this.registerUserSessionId(userId, sid, ttl);
    return record;
  }

  private async registerUserSessionId(userId: string, sid: string, ttl: number): Promise<void> {
    const key = `iam:user_sessions:${userId}`;
    const raw = await this.redisService.get(key);
    let ids: string[] = [];
    if (raw) {
      try {
        ids = JSON.parse(raw) as string[];
      } catch {
        ids = [];
      }
    }
    if (!ids.includes(sid)) {
      ids = [sid, ...ids].slice(0, 25);
      await this.redisService.set(key, JSON.stringify(ids), ttl);
    }
  }

  /** Retrieves session lock/revocation state from Redis when present. */
  async getSessionState(sid: string): Promise<SessionLockStateRecord | null> {
    if (!sid) return null;
    const raw = await this.redisService.get(`iam:session:${sid}`);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as SessionLockStateRecord;
    } catch {
      return null;
    }
  }

  /** Updates session lock/unlock flags cleanly while preserving session TTL. */
  async setSessionLockState(
    sid: string,
    userId: string,
    tenantId: string,
    params: { isLocked: boolean; lockReason?: string | null },
  ): Promise<SessionLockStateRecord> {
    const existing = await this.ensureSessionState(sid, userId, tenantId);
    const updated: SessionLockStateRecord = {
      ...existing,
      tenantId,
      isLocked: params.isLocked,
      lockedAt: params.isLocked ? new Date().toISOString() : null,
      lockReason: params.isLocked ? params.lockReason || 'MANUAL' : null,
      lastActivityAt: params.isLocked ? existing.lastActivityAt : Date.now(),
    };
    const ttl = this.tokenService.getRefreshTtlSeconds();
    await this.redisService.set(`iam:session:${sid}`, JSON.stringify(updated), ttl);
    return updated;
  }

  /** Updates last server-observed activity timestamp without disturbing lock flags. */
  async touchSessionActivity(sid: string, state?: SessionLockStateRecord): Promise<void> {
    const current = state || (await this.getSessionState(sid));
    if (!current || current.isRevoked || current.isLocked) return;
    const updated: SessionLockStateRecord = {
      ...current,
      lastActivityAt: Date.now(),
    };
    const ttl = this.tokenService.getRefreshTtlSeconds();
    await this.redisService.set(`iam:session:${sid}`, JSON.stringify(updated), ttl);
  }

  /** Marks a session identifier revoked so neither refresh nor unlock can reactivate it. */
  async markSessionRevoked(sid?: string): Promise<void> {
    if (!sid) return;
    const existing = await this.getSessionState(sid);
    const ttl = this.tokenService.getRefreshTtlSeconds();
    const updated: SessionLockStateRecord = existing
      ? { ...existing, isRevoked: true, isLocked: false }
      : {
          sid,
          userId: '',
          tenantId: '',
          isLocked: false,
          lockedAt: null,
          lockReason: null,
          lastActivityAt: Date.now(),
          isRevoked: true,
          createdAt: Date.now(),
        };
    await this.redisService.set(`iam:session:${sid}`, JSON.stringify(updated), ttl);
  }

  /** Revokes all Redis-tracked sessions belonging to a user (used by logout-all / password reset). */
  async revokeAllUserSessions(userId: string): Promise<void> {
    const raw = await this.redisService.get(`iam:user_sessions:${userId}`);
    if (!raw) return;
    try {
      const ids = JSON.parse(raw) as string[];
      await Promise.all(ids.map((sid) => this.markSessionRevoked(sid)));
    } catch {
      // Ignore malformed cache entries
    }
  }

  /** Issues and stores a rotated opaque refresh token in Redis with family and session tracking. */
  async issueRefreshToken(
    userId: string,
    tenantId: string,
    existingFamilyId?: string,
    existingSid?: string,
  ): Promise<{ rawToken: string; sid: string }> {
    const rawToken = this.tokenService.generateOpaqueRefreshToken();
    const tokenHash = this.tokenService.hashToken(rawToken);
    const familyId = existingFamilyId || `fam_${uuidv4().replace(/-/g, '').slice(0, 16)}`;
    const sid = existingSid || `sid_${uuidv4().replace(/-/g, '').slice(0, 16)}`;
    const ttl = this.tokenService.getRefreshTtlSeconds();

    const record: StoredRefreshSession = {
      userId,
      tenantId,
      familyId,
      sid,
      issuedAt: Date.now(),
    };

    await this.ensureSessionState(sid, userId, tenantId);
    await this.redisService.set(`auth:refresh:${tokenHash}`, JSON.stringify(record), ttl);
    return { rawToken, sid };
  }

  /** Consumes an active refresh token with replay detection and issues a rotated successor. */
  async rotateRefreshToken(rawToken: string): Promise<StoredRefreshSession & { nextRefreshToken: string }> {
    const tokenHash = this.tokenService.hashToken(rawToken);
    const activeKey = `auth:refresh:${tokenHash}`;
    const usedKey = `auth:refresh_used:${tokenHash}`;
    const rawEntry = await this.redisService.get(activeKey);

    if (!rawEntry) {
      const usedFamily = await this.redisService.get(usedKey);
      if (usedFamily) {
        await this.redisService.set(
          `auth:refresh_family_revoked:${usedFamily}`,
          'revoked',
          this.tokenService.getRefreshTtlSeconds(),
        );
        this.logger.warn(`Refresh token reuse detected for family '${usedFamily}'; session family revoked.`);
      }
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const session = JSON.parse(rawEntry) as StoredRefreshSession;
    const familyRevoked = await this.redisService.get(`auth:refresh_family_revoked:${session.familyId}`);
    if (familyRevoked) {
      await this.redisService.del(activeKey);
      throw new UnauthorizedException('Session family revoked due to suspicious reuse');
    }

    if (session.sid) {
      const state = await this.getSessionState(session.sid);
      if (state?.isRevoked) {
        await this.redisService.del(activeKey);
        throw new UnauthorizedException('Session has been revoked');
      }
    }

    const ttl = this.tokenService.getRefreshTtlSeconds();
    await this.redisService.del(activeKey);
    await this.redisService.set(usedKey, session.familyId, ttl);

    const issued = await this.issueRefreshToken(
      session.userId,
      session.tenantId,
      session.familyId,
      session.sid,
    );
    return { ...session, sid: issued.sid, nextRefreshToken: issued.rawToken };
  }

  /** Invalidates a refresh token upon explicit user logout and revokes its bound session. */
  async revokeRefreshToken(rawToken?: string): Promise<void> {
    if (!rawToken) return;
    const tokenHash = this.tokenService.hashToken(rawToken);
    const activeKey = `auth:refresh:${tokenHash}`;
    const rawEntry = await this.redisService.get(activeKey);
    if (rawEntry) {
      try {
        const parsed = JSON.parse(rawEntry) as StoredRefreshSession;
        await this.markSessionRevoked(parsed.sid);
      } catch {
        // Ignore parse failure
      }
    }
    await this.redisService.del(activeKey);
  }

  /** Records an access token JTI on the Redis revocation blacklist until its expiration. */
  async revokeAccessToken(token: string): Promise<boolean> {
    const payload = this.tokenService.verifyToken(token);
    if (!payload) return false;

    if (payload.sid) {
      await this.markSessionRevoked(payload.sid);
    }

    if (!payload.jti) return Boolean(payload.sid);

    const now = Math.floor(Date.now() / 1000);
    const remainingTtl = payload.exp ? Math.max(1, payload.exp - now) : 900;
    await this.redisService.set(`blacklist:token:${payload.jti}`, 'revoked', remainingTtl);
    this.logger.log(`[IAM] Revoked token JTI '${payload.jti}' for user ${payload.sub} (TTL: ${remainingTtl}s)`);
    return true;
  }

  /** Returns true when an access token JTI has been explicitly revoked. */
  async isAccessTokenRevoked(jti: string): Promise<boolean> {
    return (await this.redisService.get(`blacklist:token:${jti}`)) !== null;
  }
}
