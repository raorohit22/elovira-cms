/**
 * @fileoverview Envelope Encryption & Key Rotation Service (Module 45 Hardened)
 * @module modules/security-ops/services/encryption.service
 */

import { Injectable, InternalServerErrorException, Logger, Optional } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import { RequestContext } from '../../../common/context/request-context';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import {
  BINARY_MAGIC,
  BinaryEnvelopeHeader,
  DEFAULT_KEY_ALIAS,
  openBinaryEnvelope,
  openStringEnvelope,
  resolveMasterKek,
  sealBinaryEnvelope,
  sealStringEnvelope,
  STRING_PREFIX,
  StringEnvelopePayload,
  unwrapDekWithMaster,
  wrapDekWithMaster,
} from './encryption-crypto.helper';

export interface EncryptionAuditContext {
  resourceType: string;
  resourceId: string;
  reason?: string;
}

export interface TenantKeyMetadata {
  id: string;
  tenantId: string;
  keyAlias: string;
  keyVersion: number;
  kmsKeyId: string;
  status: string;
}

interface ActiveKeyMaterial extends TenantKeyMetadata {
  algorithm: string;
  dek: Buffer;
}

@Injectable()
export class EncryptionService {
  private readonly logger = new Logger(EncryptionService.name);
  private readonly keyByIdCache = new Map<string, ActiveKeyMaterial>();
  private readonly activeKeyByTenant = new Map<string, ActiveKeyMaterial>();
  private cachedMasterKey: { key: Buffer; kmsKeyId: string } | null = null;

  constructor(
    @Optional() private readonly dbService?: DatabaseService,
    @Optional() private readonly configService?: ConfigService,
  ) {}

  private getMasterKey(): { key: Buffer; kmsKeyId: string } {
    if (this.cachedMasterKey) return this.cachedMasterKey;
    const masterKeyHex = String(this.configService?.get<string>('MASTER_KEY_HEX') || process.env.MASTER_KEY_HEX || '').trim();
    const kmsKeyId = String(this.configService?.get<string>('AWS_KMS_KEY_ID') || process.env.AWS_KMS_KEY_ID || '').trim();
    this.cachedMasterKey = resolveMasterKek(masterKeyHex, kmsKeyId, () =>
      this.logger.warn('MASTER_KEY_HEX / AWS_KMS_KEY_ID not set; deriving ephemeral development KEK.'),
    );
    return this.cachedMasterKey;
  }

  private cacheMaterial(material: ActiveKeyMaterial): ActiveKeyMaterial {
    this.keyByIdCache.set(material.id, material);
    if (material.status === 'ACTIVE') this.activeKeyByTenant.set(material.tenantId, material);
    return material;
  }

  private hydrateKeyRow(row: Record<string, unknown>): ActiveKeyMaterial {
    const tenantId = String(row.tenant_id);
    const keyVersion = Number(row.key_version);
    const { key } = this.getMasterKey();
    const dek = unwrapDekWithMaster(key, String(row.wrapped_dek), tenantId, keyVersion);
    return this.cacheMaterial({
      id: String(row.id),
      tenantId,
      keyAlias: String(row.key_alias),
      algorithm: String(row.algorithm || 'AES-256-GCM'),
      keyVersion,
      kmsKeyId: String(row.kms_key_id || 'local-master-key'),
      status: String(row.status),
      dek,
    });
  }

  private async getOrCreateActiveKey(tenantId: string): Promise<ActiveKeyMaterial> {
    const cached = this.activeKeyByTenant.get(tenantId);
    if (cached) return cached;

    if (this.dbService?.getPool?.()) {
      const existing = await this.dbService.query<Record<string, unknown>>(
        `SELECT id, tenant_id, key_alias, algorithm, key_version, wrapped_dek, kms_key_id, status
         FROM his_encryption_keys
         WHERE tenant_id = $1 AND key_alias = $2 AND status = 'ACTIVE'
         ORDER BY key_version DESC LIMIT 1`,
        [tenantId, DEFAULT_KEY_ALIAS],
        tenantId,
      );
      if (existing.rows.length > 0) return this.hydrateKeyRow(existing.rows[0]);
    }
    return this.provisionNewDek(tenantId, 1);
  }

  private async provisionNewDek(tenantId: string, keyVersion: number): Promise<ActiveKeyMaterial> {
    const dek = crypto.randomBytes(32);
    const { key, kmsKeyId } = this.getMasterKey();
    const wrappedDek = wrapDekWithMaster(key, dek, tenantId, keyVersion);
    const keyId = `ekey_${crypto.randomBytes(8).toString('hex')}`;

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO his_encryption_keys (
             id, tenant_id, key_alias, algorithm, key_version, wrapped_dek, kms_key_id, encryption_context, status
           ) VALUES ($1, $2, $3, 'AES-256-GCM', $4, $5, $6, $7, 'ACTIVE')`,
          [keyId, tenantId, DEFAULT_KEY_ALIAS, keyVersion, wrappedDek, kmsKeyId, JSON.stringify({ tenantId })],
          tenantId,
        );
      } catch (err) {
        const retry = await this.dbService.query<Record<string, unknown>>(
          `SELECT id, tenant_id, key_alias, algorithm, key_version, wrapped_dek, kms_key_id, status
           FROM his_encryption_keys WHERE tenant_id = $1 AND key_alias = $2 AND status = 'ACTIVE'
           ORDER BY key_version DESC LIMIT 1`,
          [tenantId, DEFAULT_KEY_ALIAS],
          tenantId,
        );
        if (retry.rows.length > 0) return this.hydrateKeyRow(retry.rows[0]);
        throw err;
      }
    }

    return this.cacheMaterial({
      id: keyId,
      tenantId,
      keyAlias: DEFAULT_KEY_ALIAS,
      algorithm: 'AES-256-GCM',
      keyVersion,
      kmsKeyId,
      status: 'ACTIVE',
      dek,
    });
  }

  private async getKeyById(tenantId: string, keyId: string): Promise<ActiveKeyMaterial> {
    const cached = this.keyByIdCache.get(keyId);
    if (cached) return cached;

    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<Record<string, unknown>>(
        `SELECT id, tenant_id, key_alias, algorithm, key_version, wrapped_dek, kms_key_id, status
         FROM his_encryption_keys WHERE id = $1 LIMIT 1`,
        [keyId],
        tenantId,
      );
      if (res.rows.length > 0) return this.hydrateKeyRow(res.rows[0]);
    }
    throw new InternalServerErrorException(`Encryption key '${keyId}' could not be resolved`);
  }

  async rotateTenantKey(tenantId: string): Promise<TenantKeyMetadata> {
    const current = await this.getOrCreateActiveKey(tenantId);
    current.status = 'ROTATED';
    this.keyByIdCache.set(current.id, current);

    if (this.dbService?.getPool?.()) {
      await this.dbService.query(
        `UPDATE his_encryption_keys SET status = 'ROTATED', rotated_at = CURRENT_TIMESTAMP
         WHERE tenant_id = $1 AND key_alias = $2 AND status = 'ACTIVE'`,
        [tenantId, DEFAULT_KEY_ALIAS],
        tenantId,
      );
    }

    const rotated = await this.provisionNewDek(tenantId, current.keyVersion + 1);
    return {
      id: rotated.id,
      tenantId: rotated.tenantId,
      keyAlias: rotated.keyAlias,
      keyVersion: rotated.keyVersion,
      kmsKeyId: rotated.kmsKeyId,
      status: rotated.status,
    };
  }

  isEncryptedBuffer(payload: Buffer): boolean {
    return payload.length > 6 && payload.subarray(0, 4).equals(BINARY_MAGIC);
  }

  isEncryptedValue(value: unknown): boolean {
    return typeof value === 'string' && value.startsWith(STRING_PREFIX);
  }

  async encryptBuffer(tenantId: string, plaintext: Buffer, _context?: EncryptionAuditContext): Promise<Buffer> {
    const material = await this.getOrCreateActiveKey(tenantId);
    return sealBinaryEnvelope(material.dek, material.id, material.keyVersion, plaintext);
  }

  async decryptBuffer(
    tenantId: string,
    envelope: Buffer,
    context: EncryptionAuditContext = { resourceType: 'file', resourceId: 'unknown' },
  ): Promise<Buffer> {
    if (!this.isEncryptedBuffer(envelope)) return envelope;
    const headerLen = envelope.readUInt16BE(4);
    if (envelope.length < 6 + headerLen) throw new InternalServerErrorException('Corrupted encryption envelope header');
    const header = JSON.parse(envelope.subarray(6, 6 + headerLen).toString('utf8')) as BinaryEnvelopeHeader;
    const material = await this.getKeyById(tenantId, header.keyId);
    const plaintext = openBinaryEnvelope(material.dek, header, envelope.subarray(6 + headerLen));
    await this.recordDecryptionAudit(tenantId, material.id, context);
    return plaintext;
  }

  async encryptString(tenantId: string, plaintext: string, _context?: EncryptionAuditContext): Promise<string> {
    const material = await this.getOrCreateActiveKey(tenantId);
    return sealStringEnvelope(material.dek, material.id, material.keyVersion, plaintext);
  }

  async decryptString(
    tenantId: string,
    token: string,
    context: EncryptionAuditContext = { resourceType: 'setting', resourceId: 'unknown' },
  ): Promise<string> {
    if (!this.isEncryptedValue(token)) return token;
    const payload = JSON.parse(Buffer.from(token.slice(STRING_PREFIX.length), 'base64').toString('utf8')) as StringEnvelopePayload;
    const material = await this.getKeyById(tenantId, payload.keyId);
    const plaintext = openStringEnvelope(material.dek, payload);
    await this.recordDecryptionAudit(tenantId, material.id, context);
    return plaintext;
  }

  private async recordDecryptionAudit(tenantId: string, keyId: string, context: EncryptionAuditContext): Promise<void> {
    if (!this.dbService?.getPool?.()) return;
    const actor = RequestContext.getUser();
    const resolvedTenant = actor?.tenantId || tenantId;
    try {
      await this.dbService.query(
        `INSERT INTO his_decryption_audit_logs (
           id, tenant_id, data_id, entity_type, entity_id, accessed_by, user_role, access_reason
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          `decaud_${crypto.randomBytes(8).toString('hex')}`,
          resolvedTenant,
          keyId,
          context.resourceType,
          context.resourceId,
          actor?.id || 'system',
          actor?.roles?.[0] || 'system',
          context.reason || 'Authorized service decryption',
        ],
        resolvedTenant,
      );
    } catch (err) {
      this.logger.warn(`Failed to write decryption audit log: ${(err as Error).message}`);
    }
  }
}
