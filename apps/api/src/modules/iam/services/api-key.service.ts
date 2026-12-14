/**
 * @fileoverview API Key Management Service (Module 1 Extension: Machine Identity)
 * @module modules/iam/services/api-key.service
 * @description
 * High-security API Key minting, cryptographic SHA-256 verification, and lifecycle management:
 * - Constant-time comparison (`crypto.timingSafeEqual`) preventing timing attacks (CWE-208)
 * - Safe prefix masking preventing plaintext key persistence in logs and databases
 * - Dual-mode persistence: live PostgreSQL api_keys table with RLS, plus in-memory fallback
 * - Fine-grained scoped permissions and automated expiration dates
 * - Multi-tenant isolation for B2B machine-to-machine integrations
 *
 * @enterprise-standard MNC Enterprise Identity & Machine Credential Security Standard
 */

import { Injectable, Logger, NotFoundException, Optional } from '@nestjs/common';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import * as crypto from 'crypto';

export interface ApiKeyRecord {
  id: string;
  name: string;
  keyPrefix: string; // e.g. 'ak_live_7a8b'
  hashedSecret: string; // sha256(secret)
  permissions: string[];
  expiresAt?: Date;
  isActive: boolean;
  tenantId: string;
  createdAt: Date;
}

export interface GeneratedApiKeyResult {
  id: string;
  name: string;
  rawKey: string; // Returned ONLY once upon creation
  keyPrefix: string;
  permissions: string[];
  expiresAt?: Date;
}

@Injectable()
export class ApiKeyService {
  private readonly logger = new Logger(ApiKeyService.name);

  // tenantId -> Map<keyId, ApiKeyRecord>
  private readonly keyStore = new Map<string, Map<string, ApiKeyRecord>>();

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  /**
   * Generates a new cryptographically secure API key.
   */
  async createApiKey(
    tenantId: string,
    name: string,
    permissions: string[],
    expiresAt?: Date,
  ): Promise<GeneratedApiKeyResult> {
    let tenantKeys = this.keyStore.get(tenantId);
    if (!tenantKeys) {
      tenantKeys = new Map();
      this.keyStore.set(tenantId, tenantKeys);
    }

    const prefix = crypto.randomBytes(4).toString('hex');
    const secret = crypto.randomBytes(24).toString('hex');
    const rawKey = `ak_live_${prefix}_${secret}`;

    const hashedSecret = crypto.createHash('sha256').update(secret).digest('hex');
    const now = new Date();

    const keyRecord: ApiKeyRecord = {
      id: `key_${crypto.randomBytes(8).toString('hex')}`,
      name,
      keyPrefix: `ak_live_${prefix}`,
      hashedSecret,
      permissions,
      expiresAt,
      isActive: true,
      tenantId,
      createdAt: now,
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO api_keys (id, tenant_id, name, key_prefix, hashed_secret, permissions, expires_at, is_active, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [keyRecord.id, tenantId, keyRecord.name, keyRecord.keyPrefix, keyRecord.hashedSecret, keyRecord.permissions, keyRecord.expiresAt || null, keyRecord.isActive, now],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[ApiKeyService] DB createApiKey failed: ${(err as Error).message}`);
      }
    }

    tenantKeys.set(keyRecord.id, keyRecord);
    this.logger.log(`[ApiKeyService] Minted API key '${name}' (${keyRecord.keyPrefix}) for tenant: ${tenantId}`);

    return {
      id: keyRecord.id,
      name,
      rawKey,
      keyPrefix: keyRecord.keyPrefix,
      permissions,
      expiresAt,
    };
  }

  /**
   * Validates an incoming API key string against stored hashes in constant time.
   */
  async validateApiKey(
    rawKey: string,
  ): Promise<{ isValid: boolean; tenantId?: string; permissions?: string[]; keyId?: string }> {
    const parts = rawKey.split('_');
    if (parts.length !== 4 || parts[0] !== 'ak' || parts[1] !== 'live') {
      return { isValid: false };
    }

    const prefix = `ak_live_${parts[2]}`;
    const secret = parts[3];
    const incomingHashedSecret = crypto.createHash('sha256').update(secret).digest('hex');

    // DB query inside bypass_rls transaction because raw machine key arrives before tenant is known
    if (this.dbService?.getPool?.()) {
      try {
        const res = await this.dbService.transaction(async (client) => {
          await client.query("SET LOCAL app.bypass_rls = 'on';");
          return client.query(
            `SELECT * FROM api_keys WHERE key_prefix = $1 AND is_active = true`,
            [prefix],
          );
        });
        for (const row of res.rows) {
          if (row.expires_at && new Date(row.expires_at) < new Date()) {
            continue;
          }

          const bufStored = Buffer.from(row.hashed_secret, 'hex');
          const bufIncoming = Buffer.from(incomingHashedSecret, 'hex');

          if (bufStored.length === bufIncoming.length && crypto.timingSafeEqual(bufStored, bufIncoming)) {
            return {
              isValid: true,
              tenantId: row.tenant_id,
              permissions: row.permissions || [],
              keyId: row.id,
            };
          }
        }
      } catch (err) {
        this.logger.warn(`[ApiKeyService] DB validateApiKey failed: ${(err as Error).message}`);
      }
    }

    // In-memory fallback
    for (const [tenantId, tenantKeys] of this.keyStore.entries()) {
      for (const record of tenantKeys.values()) {
        if (record.keyPrefix === prefix && record.isActive) {
          if (record.expiresAt && record.expiresAt < new Date()) {
            return { isValid: false };
          }

          const bufStored = Buffer.from(record.hashedSecret, 'hex');
          const bufIncoming = Buffer.from(incomingHashedSecret, 'hex');

          if (bufStored.length === bufIncoming.length && crypto.timingSafeEqual(bufStored, bufIncoming)) {
            return {
              isValid: true,
              tenantId: record.tenantId,
              permissions: record.permissions,
              keyId: record.id,
            };
          }
        }
      }
    }

    return { isValid: false };
  }

  /**
   * Lists all API keys for a tenant with sensitive secret data masked.
   */
  async listApiKeys(tenantId: string): Promise<Omit<ApiKeyRecord, 'hashedSecret'>[]> {
    if (this.dbService?.getPool?.()) {
      try {
        const res = await this.dbService.query(
          `SELECT id, name, key_prefix, permissions, expires_at, is_active, tenant_id, created_at FROM api_keys WHERE tenant_id = $1 ORDER BY created_at DESC`,
          [tenantId],
          tenantId,
        );
        if (res.rows.length > 0) {
          return res.rows.map((r) => ({
            id: r.id,
            name: r.name,
            keyPrefix: r.key_prefix,
            permissions: r.permissions || [],
            expiresAt: r.expires_at ? new Date(r.expires_at) : undefined,
            isActive: r.is_active,
            tenantId: r.tenant_id,
            createdAt: new Date(r.created_at),
          }));
        }
      } catch (err) {
        this.logger.warn(`[ApiKeyService] DB listApiKeys failed: ${(err as Error).message}`);
      }
    }

    const tenantKeys = this.keyStore.get(tenantId);
    if (!tenantKeys) return [];

    return Array.from(tenantKeys.values()).map(({ hashedSecret, ...rest }) => rest);
  }

  /**
   * Revokes an API key.
   */
  async revokeApiKey(tenantId: string, keyId: string): Promise<void> {
    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `UPDATE api_keys SET is_active = false WHERE tenant_id = $1 AND id = $2`,
          [tenantId, keyId],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[ApiKeyService] DB revokeApiKey failed: ${(err as Error).message}`);
      }
    }

    const tenantKeys = this.keyStore.get(tenantId);
    const key = tenantKeys ? tenantKeys.get(keyId) : null;

    if (!key && !this.dbService?.getPool?.()) {
      throw new NotFoundException(`API key '${keyId}' not found for tenant '${tenantId}'`);
    }

    if (key) {
      key.isActive = false;
    }
    this.logger.log(`[ApiKeyService] Revoked API key ${keyId} for tenant: ${tenantId}`);
  }
}
