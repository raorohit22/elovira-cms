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
  issuedAt: number;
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

  /** Issues and stores a rotated opaque refresh token in Redis with family tracking. */
  async issueRefreshToken(
    userId: string,
    tenantId: string,
    existingFamilyId?: string,
  ): Promise<string> {
    const rawToken = this.tokenService.generateOpaqueRefreshToken();
    const tokenHash = this.tokenService.hashToken(rawToken);
    const familyId = existingFamilyId || `fam_${uuidv4().replace(/-/g, '').slice(0, 16)}`;
    const ttl = this.tokenService.getRefreshTtlSeconds();

    const record: StoredRefreshSession = {
      userId,
      tenantId,
      familyId,
      issuedAt: Date.now(),
    };

    await this.redisService.set(`auth:refresh:${tokenHash}`, JSON.stringify(record), ttl);
    return rawToken;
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

    const ttl = this.tokenService.getRefreshTtlSeconds();
    await this.redisService.del(activeKey);
    await this.redisService.set(usedKey, session.familyId, ttl);

    const nextRefreshToken = await this.issueRefreshToken(
      session.userId,
      session.tenantId,
      session.familyId,
    );
    return { ...session, nextRefreshToken };
  }

  /** Invalidates a refresh token upon explicit user logout. */
  async revokeRefreshToken(rawToken?: string): Promise<void> {
    if (!rawToken) return;
    const tokenHash = this.tokenService.hashToken(rawToken);
    await this.redisService.del(`auth:refresh:${tokenHash}`);
  }

  /** Records an access token JTI on the Redis revocation blacklist until its expiration. */
  async revokeAccessToken(token: string): Promise<boolean> {
    const payload = this.tokenService.verifyToken(token);
    if (!payload || !payload.jti) return false;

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
