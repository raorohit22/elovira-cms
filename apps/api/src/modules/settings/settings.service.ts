/**
 * @fileoverview System Configuration & Distributed Settings Service (Module 18)
 * @module modules/settings/settings.service
 * @description
 * Enterprise tenant-scoped configuration engine with transparent envelope encryption
 * for secrets, redaction on external reads, and PostgreSQL RLS + memory persistence.
 */

import { Injectable, Logger, NotFoundException, Optional } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { RedisService } from '../../infrastructure/redis/redis.service';
import { EncryptionService } from '../security-ops/services/encryption.service';
import { UpdateSettingDto } from './dtos/update-setting.dto';

export interface SettingRecord {
  id: string;
  key: string;
  value: unknown;
  isEncrypted: boolean;
  description?: string;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
}

const REDACTED_SECRET_MASK = '••••••••';

@Injectable()
export class SettingsService {
  private readonly logger = new Logger(SettingsService.name);
  private readonly localStore = new Map<string, SettingRecord>();

  constructor(
    @Optional() private readonly dbService?: DatabaseService,
    @Optional() private readonly encryptionService?: EncryptionService,
    @Optional() private readonly redisService?: RedisService,
  ) {}

  /** Persists or updates a configuration setting, encrypting secrets when `isEncrypted` is set. */
  async setSetting(
    dtoOrTenantId: UpdateSettingDto | string,
    tenantIdOrKey = 'system',
    value?: unknown,
    isEncrypted = false,
    description?: string,
  ): Promise<SettingRecord> {
    const isDto = typeof dtoOrTenantId === 'object';
    const tenantId = isDto ? tenantIdOrKey || 'system' : dtoOrTenantId;
    const key = isDto ? dtoOrTenantId.key : tenantIdOrKey;
    const rawVal = isDto ? dtoOrTenantId.value : value;
    const desc = isDto ? dtoOrTenantId.description : description;
    const shouldEncrypt = isDto ? Boolean(dtoOrTenantId.isEncrypted ?? isEncrypted) : isEncrypted;

    const storeKey = `${tenantId}:${key}`;
    const existingRaw = await this.fetchRawRecord(key, tenantId);
    const id = existingRaw?.id || uuidv4();
    const now = new Date();

    // Preserve prior encrypted secret if client submits back the UI mask unchanged.
    let persistedValue = rawVal;
    if (shouldEncrypt && rawVal === REDACTED_SECRET_MASK && existingRaw?.isEncrypted) {
      persistedValue = existingRaw.value;
    } else if (shouldEncrypt && this.encryptionService) {
      const serialized = typeof rawVal === 'string' ? rawVal : JSON.stringify(rawVal);
      persistedValue = await this.encryptionService.encryptString(tenantId, serialized, {
        resourceType: 'system_setting',
        resourceId: key,
      });
    }

    const storedRecord: SettingRecord = {
      id,
      key,
      value: persistedValue,
      isEncrypted: shouldEncrypt,
      description: desc,
      tenantId,
      createdAt: existingRaw ? existingRaw.createdAt : now,
      updatedAt: now,
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO system_settings (id, tenant_id, key, value, is_encrypted, description, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           ON CONFLICT (tenant_id, key) DO UPDATE
           SET value = EXCLUDED.value, is_encrypted = EXCLUDED.is_encrypted,
               description = EXCLUDED.description, updated_at = EXCLUDED.updated_at`,
          [id, tenantId, key, JSON.stringify(persistedValue), shouldEncrypt, desc || null, now],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[SettingsService] DB write failed, using local cache: ${(err as Error).message}`);
      }
    }

    this.localStore.set(storeKey, storedRecord);
    this.logger.log(`[SettingsService] Persisted setting '${key}' for tenant: ${tenantId}`);
    return this.redactIfEncrypted(storedRecord);
  }

  /** Retrieves a single configuration setting by key, redacting encrypted values. */
  async getSetting(key: string, tenantId = 'system'): Promise<unknown> {
    const record = await this.getSettingRecord(key, tenantId);
    return record ? record.value : null;
  }

  /** Decrypts an encrypted setting strictly for internal backend service usage. */
  async getDecryptedSetting(key: string, tenantId = 'system'): Promise<unknown> {
    const raw = await this.fetchRawRecord(key, tenantId);
    if (!raw) {
      return null;
    }

    if (!raw.isEncrypted) {
      return raw.value;
    }

    if (
      this.encryptionService &&
      typeof raw.value === 'string' &&
      this.encryptionService.isEncryptedValue(raw.value)
    ) {
      const plaintext = await this.encryptionService.decryptString(tenantId, raw.value, {
        resourceType: 'system_setting',
        resourceId: key,
        reason: 'Internal setting consumption',
      });
      try {
        return JSON.parse(plaintext);
      } catch {
        return plaintext;
      }
    }

    return raw.value;
  }

  async getSettingRecord(key: string, tenantId = 'system'): Promise<SettingRecord | null> {
    const raw = await this.fetchRawRecord(key, tenantId);
    return raw ? this.redactIfEncrypted(raw) : null;
  }

  /** Lists all configuration settings for a tenant with encrypted values masked. */
  async listSettings(tenantId = 'system'): Promise<SettingRecord[]> {
    return this.getAllSettings(tenantId);
  }

  /** Lists all configuration settings for a tenant with encrypted values masked. */
  async getAllSettings(tenantId = 'system'): Promise<SettingRecord[]> {
    if (this.dbService?.getPool?.()) {
      try {
        const res = await this.dbService.query<Record<string, unknown>>(
          `SELECT * FROM system_settings WHERE tenant_id = $1`,
          [tenantId],
          tenantId,
        );
        if (res.rows.length > 0) {
          return res.rows.map((row) => this.redactIfEncrypted(this.mapDbRow(row)));
        }
      } catch (err) {
        this.logger.warn(`[SettingsService] DB list failed, falling back to local: ${(err as Error).message}`);
      }
    }

    return Array.from(this.localStore.values())
      .filter((s) => s.tenantId === tenantId)
      .map((s) => this.redactIfEncrypted(s));
  }

  /** Deletes a configuration setting. */
  async deleteSetting(key: string, tenantId = 'system'): Promise<void> {
    const storeKey = `${tenantId}:${key}`;
    let foundInDb = false;

    if (this.dbService?.getPool?.()) {
      try {
        const res = await this.dbService.query(
          `DELETE FROM system_settings WHERE tenant_id = $1 AND key = $2`,
          [tenantId, key],
          tenantId,
        );
        foundInDb = (res.rowCount ?? 0) > 0;
      } catch (err) {
        this.logger.warn(`[SettingsService] DB delete failed: ${(err as Error).message}`);
      }
    }

    const deletedFromLocal = this.localStore.delete(storeKey);
    if (!deletedFromLocal && !foundInDb) {
      throw new NotFoundException(`Setting '${key}' not found for tenant '${tenantId}'`);
    }
    this.logger.log(`[SettingsService] Deleted setting '${key}' for tenant: ${tenantId}`);
  }

  private async fetchRawRecord(key: string, tenantId: string): Promise<SettingRecord | null> {
    if (this.dbService?.getPool?.()) {
      try {
        const res = await this.dbService.query<Record<string, unknown>>(
          `SELECT * FROM system_settings WHERE tenant_id = $1 AND key = $2`,
          [tenantId, key],
          tenantId,
        );
        if (res.rows.length > 0) {
          const record = this.mapDbRow(res.rows[0]);
          this.localStore.set(`${tenantId}:${key}`, record);
          return record;
        }
      } catch (err) {
        this.logger.warn(`[SettingsService] DB read failed, falling back to local: ${(err as Error).message}`);
      }
    }

    return this.localStore.get(`${tenantId}:${key}`) || null;
  }

  private mapDbRow(row: Record<string, unknown>): SettingRecord {
    const rawVal = row.value;
    const parsed = typeof rawVal === 'string' ? JSON.parse(rawVal) : rawVal;
    const updated = row.updated_at ? new Date(String(row.updated_at)) : new Date();
    return {
      id: String(row.id),
      key: String(row.key),
      value: parsed,
      isEncrypted: Boolean(row.is_encrypted),
      description: row.description ? String(row.description) : undefined,
      tenantId: String(row.tenant_id),
      createdAt: updated,
      updatedAt: updated,
    };
  }

  private redactIfEncrypted(record: SettingRecord): SettingRecord {
    if (!record.isEncrypted) {
      return record;
    }
    return {
      ...record,
      value: REDACTED_SECRET_MASK,
    };
  }

  /** Returns live cache and process memory metrics for administrator cache settings. */
  async getCacheStats(tenantId = 'system') {
    const cacheInfo = this.redisService
      ? await this.redisService.getStats()
      : { mode: 'memory' as const, cachedKeys: this.localStore.size };
    const mem = process.memoryUsage();
    return {
      tenantId,
      cacheMode: cacheInfo.mode,
      cachedKeys: cacheInfo.cachedKeys,
      settingsCached: this.localStore.size,
      heapUsedMb: Number((mem.heapUsed / (1024 * 1024)).toFixed(2)),
      rssMb: Number((mem.rss / (1024 * 1024)).toFixed(2)),
      checkedAt: new Date().toISOString(),
    };
  }

  /** Flushes in-memory settings cache and transient Redis keys. */
  async clearCache(tenantId = 'system') {
    let settingsCleared = 0;
    for (const k of this.localStore.keys()) {
      if (k.startsWith(`${tenantId}:`)) {
        this.localStore.delete(k);
        settingsCleared++;
      }
    }
    const redisResult = this.redisService
      ? await this.redisService.clearTransientCache()
      : { clearedEntries: 0, mode: 'memory' as const };
    return {
      clearedSettings: settingsCleared,
      clearedCacheKeys: redisResult.clearedEntries,
      cacheMode: redisResult.mode,
      clearedAt: new Date().toISOString(),
    };
  }
}
