/**
 * @fileoverview Cryptographic Token Service
 * @module modules/iam/services/token.service
 * @description
 * High-security token issuance and verification service implementing the JSON Web Signature (JWS)
 * specification with HMAC-SHA256 (`HS256`).
 *
 * Security Controls Enforced:
 * 1. Constant-Time Signature Comparison: Prevents side-channel timing attacks (CWE-208) using
 *    \`crypto.timingSafeEqual\` (inspired by Frappe Framework \`hmac.compare_digest\`).
 * 2. Expiration Verification: Asserts token validity timestamp against current epoch.
 * 3. Compact Base64URL Encoding: Conforms to RFC 7515 URL-safe token formatting.
 *
 * @enterprise-standard OWASP Top 10 A02:2021-Cryptographic Failures & Timing Attack Mitigation
 */

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

/** Converts duration expressions like '15m', '24h', '7d', or raw seconds into integer seconds. */
export function parseDurationToSeconds(raw: string | undefined, fallbackSeconds: number): number {
  if (!raw) return fallbackSeconds;
  const match = /^(\d+)\s*([smhd])?$/i.exec(raw.trim());
  if (!match) return fallbackSeconds;
  const value = parseInt(match[1], 10);
  const unit = (match[2] || 's').toLowerCase();
  const multipliers: Record<string, number> = { s: 1, m: 60, h: 3600, d: 86400 };
  return value * (multipliers[unit] || 1);
}

/**
 * Payload claims encoded within the cryptographic access token.
 */
export interface TokenPayload {
  /**
   * Subject claim: Unique user identifier (e.g. 'usr_1001').
   */
  sub: string;

  /**
   * User's verified email address.
   */
  email: string;

  /**
   * Organization partition identifier.
   */
  tenantId: string;

  /**
   * Array of assigned role IDs.
   */
  roles: string[];

  /**
   * Granular permissions collection.
   */
  permissions: string[];

  /**
   * Flag indicating superadministrator status.
   */
  isSuperAdmin?: boolean;

  /**
   * Linked patient profile identifier for patient self-service ownership enforcement.
   */
  patientId?: string;

  /**
   * Optional active clinic branch scope bound to this session token.
   */
  branchId?: string;

  /**
   * Real administrator subject identifier when acting under an audited impersonation token.
   */
  realSub?: string;

  /**
   * Unique JWT ID for stateful token revocation tracking (RFC 7519).
   */
  jti?: string;

  /**
   * Stateful server session identifier bound to refresh rotations and Fast Lock state.
   */
  sid?: string;

  /**
   * Issued At timestamp (epoch seconds).
   */
  iat?: number;

  /**
   * Expiration timestamp (epoch seconds).
   */
  exp?: number;
}

@Injectable()
export class TokenService {
  private readonly secret: string;
  private readonly defaultTtlSeconds: number;
  private readonly refreshTtlSeconds: number;

  constructor(private readonly configService: ConfigService) {
    // SECURITY (SEC-2): No hardcoded fallback. If JWT_SECRET is absent the
    // app must have already failed fast at startup (see config.validation.ts).
    // Throwing here as a second line of defense ensures we can NEVER sign or
    // verify tokens with an empty/unknown key in any environment.
    const configured = this.configService.get<string>('app.jwt.secret');
    if (!configured || configured.length === 0) {
      throw new Error(
        'TokenService: JWT_SECRET is not configured. Refusing to start without a signing secret.',
      );
    }
    this.secret = configured;
    this.defaultTtlSeconds = parseDurationToSeconds(
      this.configService.get<string>('app.jwt.expiresIn'),
      900, // 15-minute short-lived access token default
    );
    this.refreshTtlSeconds = parseDurationToSeconds(
      this.configService.get<string>('app.jwt.refreshExpiresIn'),
      604800, // 7-day refresh token default
    );
  }

  /** Returns default access token TTL in milliseconds. */
  getDefaultTtlMs(): number {
    return this.defaultTtlSeconds * 1000;
  }

  /** Returns refresh token TTL in seconds. */
  getRefreshTtlSeconds(): number {
    return this.refreshTtlSeconds;
  }

  /** Generates a high-entropy opaque refresh token. */
  generateOpaqueRefreshToken(): string {
    return crypto.randomBytes(48).toString('base64url');
  }

  /** Hashes a refresh token via SHA-256 before storing in Redis. */
  hashToken(rawToken: string): string {
    return crypto.createHash('sha256').update(rawToken).digest('hex');
  }

  /**
   * Generates a signed, URL-safe JSON Web Token containing caller identity claims.
   *
   * @param payload - User identity and authorization claims.
   * @returns URL-safe signed JWT string (header.payload.signature).
   */
  generateToken(payload: TokenPayload): string {
    const now = Math.floor(Date.now() / 1000);
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const body = Buffer.from(
      JSON.stringify({
        ...payload,
        jti: payload.jti || `jti_${crypto.randomBytes(16).toString('hex')}`,
        iat: now,
        exp: payload.exp || now + this.defaultTtlSeconds,
      }),
    ).toString('base64url');

    const signature = crypto
      .createHmac('sha256', this.secret)
      .update(`${header}.${body}`)
      .digest('base64url');

    return `${header}.${body}.${signature}`;
  }

  /**
   * Cryptographically verifies a token's integrity and expiration.
   *
   * @param token - Compact JWT string.
   * @returns Verified TokenPayload claims, or null if corrupted, forged, or expired.
   */
  verifyToken(token: string): TokenPayload | null {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        return null;
      }

      const [header, body, signature] = parts;
      const expectedSignature = crypto
        .createHmac('sha256', this.secret)
        .update(`${header}.${body}`)
        .digest('base64url');

      // Constant-time signature comparison to eliminate side-channel timing leaks
      const isSignatureValid = this.constantTimeCompare(signature, expectedSignature);
      if (!isSignatureValid) {
        return null;
      }

      const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
      // Verify token expiration claim
      if (payload.exp && Date.now() / 1000 > payload.exp) {
        return null; // Expired
      }

      return payload as TokenPayload;
    } catch {
      return null;
    }
  }

  /**
   * Compares two strings in constant time using crypto.timingSafeEqual.
   * Protects against byte-by-byte timing attack probes.
   *
   * @param a - First string (provided signature).
   * @param b - Second string (expected signature).
   * @returns True if identical in length and bytes.
   */
  constantTimeCompare(a: string, b: string): boolean {
    const bufA = Buffer.from(a);
    const bufB = Buffer.from(b);
    if (bufA.length !== bufB.length) {
      return false;
    }
    return crypto.timingSafeEqual(bufA, bufB);
  }
}
