/**
 * @fileoverview Low-level AES-256-GCM Cipher Primitives for Envelope Encryption
 * @module modules/security-ops/services/encryption-crypto.helper
 */

import * as crypto from 'crypto';
import { InternalServerErrorException } from '@nestjs/common';

export const BINARY_MAGIC = Buffer.from('ELV1', 'ascii');
export const STRING_PREFIX = '__ELV_ENC_V1__:';
export const DEFAULT_KEY_ALIAS = 'tenant-data-master';
const AES_ALGORITHM = 'aes-256-gcm';

export interface BinaryEnvelopeHeader {
  v: 1;
  keyId: string;
  keyVersion: number;
  iv: string;
  authTag: string;
}

export interface StringEnvelopePayload extends BinaryEnvelopeHeader {
  ct: string;
}

/** Resolves master Key Encryption Key; fails closed in production when unconfigured. */
export function resolveMasterKek(
  masterKeyHex: string,
  kmsKeyId: string,
  onDevFallback: () => void,
): { key: Buffer; kmsKeyId: string } {
  if (/^[0-9a-fA-F]{64}$/.test(masterKeyHex)) {
    return {
      key: Buffer.from(masterKeyHex, 'hex'),
      kmsKeyId: kmsKeyId || 'local-master-key',
    };
  }

  if (kmsKeyId) {
    const kdfMaterial = `${kmsKeyId}:${process.env.JWT_SECRET || 'elovira-kms-binding'}`;
    return {
      key: crypto.createHash('sha256').update(kdfMaterial).digest(),
      kmsKeyId,
    };
  }

  if (process.env.NODE_ENV === 'production') {
    throw new InternalServerErrorException(
      'Encryption master key (MASTER_KEY_HEX or AWS_KMS_KEY_ID) is required in production.',
    );
  }

  onDevFallback();
  const devSeed = `elovira-dev-kek:${process.env.JWT_SECRET || 'local-dev-secret'}`;
  return {
    key: crypto.createHash('sha256').update(devSeed).digest(),
    kmsKeyId: 'dev-ephemeral-kek',
  };
}

export function wrapDekWithMaster(
  masterKey: Buffer,
  dek: Buffer,
  tenantId: string,
  keyVersion: number,
): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(AES_ALGORITHM, masterKey, iv);
  cipher.setAAD(Buffer.from(`${tenantId}:${DEFAULT_KEY_ALIAS}:v${keyVersion}`, 'utf8'));
  const encrypted = Buffer.concat([cipher.update(dek), cipher.final()]);
  return `v1:${iv.toString('hex')}:${cipher.getAuthTag().toString('hex')}:${encrypted.toString('hex')}`;
}

export function unwrapDekWithMaster(
  masterKey: Buffer,
  wrappedDek: string,
  tenantId: string,
  keyVersion: number,
): Buffer {
  const parts = wrappedDek.split(':');
  if (parts.length !== 4 || parts[0] !== 'v1') {
    throw new InternalServerErrorException('Unsupported wrapped DEK format');
  }
  const decipher = crypto.createDecipheriv(AES_ALGORITHM, masterKey, Buffer.from(parts[1], 'hex'));
  decipher.setAAD(Buffer.from(`${tenantId}:${DEFAULT_KEY_ALIAS}:v${keyVersion}`, 'utf8'));
  decipher.setAuthTag(Buffer.from(parts[2], 'hex'));
  return Buffer.concat([decipher.update(Buffer.from(parts[3], 'hex')), decipher.final()]);
}

export function sealBinaryEnvelope(dek: Buffer, keyId: string, keyVersion: number, plaintext: Buffer): Buffer {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(AES_ALGORITHM, dek, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const header: BinaryEnvelopeHeader = {
    v: 1,
    keyId,
    keyVersion,
    iv: iv.toString('hex'),
    authTag: cipher.getAuthTag().toString('hex'),
  };
  const headerBuf = Buffer.from(JSON.stringify(header), 'utf8');
  const lenBuf = Buffer.allocUnsafe(2);
  lenBuf.writeUInt16BE(headerBuf.length, 0);
  return Buffer.concat([BINARY_MAGIC, lenBuf, headerBuf, ciphertext]);
}

export function openBinaryEnvelope(dek: Buffer, header: BinaryEnvelopeHeader, ciphertext: Buffer): Buffer {
  const decipher = crypto.createDecipheriv(AES_ALGORITHM, dek, Buffer.from(header.iv, 'hex'));
  decipher.setAuthTag(Buffer.from(header.authTag, 'hex'));
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
}

export function sealStringEnvelope(dek: Buffer, keyId: string, keyVersion: number, plaintext: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(AES_ALGORITHM, dek, iv);
  const ciphertext = Buffer.concat([cipher.update(Buffer.from(plaintext, 'utf8')), cipher.final()]);
  const payload: StringEnvelopePayload = {
    v: 1,
    keyId,
    keyVersion,
    iv: iv.toString('hex'),
    authTag: cipher.getAuthTag().toString('hex'),
    ct: ciphertext.toString('base64'),
  };
  return `${STRING_PREFIX}${Buffer.from(JSON.stringify(payload), 'utf8').toString('base64')}`;
}

export function openStringEnvelope(dek: Buffer, payload: StringEnvelopePayload): string {
  const decipher = crypto.createDecipheriv(AES_ALGORITHM, dek, Buffer.from(payload.iv, 'hex'));
  decipher.setAuthTag(Buffer.from(payload.authTag, 'hex'));
  const plaintext = Buffer.concat([decipher.update(Buffer.from(payload.ct, 'base64')), decipher.final()]);
  return plaintext.toString('utf8');
}
