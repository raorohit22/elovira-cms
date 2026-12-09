import { InternalServerErrorException } from '@nestjs/common';
import * as crypto from 'crypto';
import { EncryptionService } from './encryption.service';

describe('EncryptionService (Module 45 Envelope Encryption)', () => {
  const validHexKey = crypto.randomBytes(32).toString('hex');
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv, NODE_ENV: 'test', MASTER_KEY_HEX: validHexKey };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('encrypts buffers with ciphertext differing from plaintext and decrypts accurately', async () => {
    const service = new EncryptionService();
    const plaintext = Buffer.from('%PDF-1.7 Patient Confidential Lab Report Payload');

    const encrypted = await service.encryptBuffer('tenant_alpha', plaintext);
    expect(service.isEncryptedBuffer(encrypted)).toBe(true);
    expect(encrypted.includes(plaintext)).toBe(false);

    const decrypted = await service.decryptBuffer('tenant_alpha', encrypted, {
      resourceType: 'file',
      resourceId: 'file_001',
    });
    expect(decrypted.equals(plaintext)).toBe(true);
  });

  it('rejects tampered ciphertext via GCM authentication tag validation', async () => {
    const service = new EncryptionService();
    const encrypted = await service.encryptBuffer('tenant_alpha', Buffer.from('Sensitive PHI'));
    const tampered = Buffer.from(encrypted);
    tampered[tampered.length - 1] ^= 0xff;

    await expect(service.decryptBuffer('tenant_alpha', tampered)).rejects.toThrow();
  });

  it('supports key rotation while retaining decryption capability for older ciphertexts', async () => {
    const service = new EncryptionService();
    const v1Cipher = await service.encryptString('tenant_rot', 'secret-api-key-v1');

    const rotatedMeta = await service.rotateTenantKey('tenant_rot');
    expect(rotatedMeta.keyVersion).toBe(2);

    const v2Cipher = await service.encryptString('tenant_rot', 'secret-api-key-v2');
    expect(await service.decryptString('tenant_rot', v1Cipher)).toBe('secret-api-key-v1');
    expect(await service.decryptString('tenant_rot', v2Cipher)).toBe('secret-api-key-v2');
  });

  it('fails closed in production without MASTER_KEY_HEX or AWS_KMS_KEY_ID', async () => {
    process.env = { ...originalEnv, NODE_ENV: 'production' };
    delete process.env.MASTER_KEY_HEX;
    delete process.env.AWS_KMS_KEY_ID;

    const service = new EncryptionService();
    await expect(service.encryptString('tenant_prod', 'secret')).rejects.toThrow(
      InternalServerErrorException,
    );
  });

  it('persists wrapped DEK and records decryption events in his_decryption_audit_logs', async () => {
    const queries: Array<{ sql: string; params: unknown[] }> = [];
    const mockDb: any = {
      getPool: jest.fn().mockReturnValue({}),
      query: jest.fn(async (sql: string, params: unknown[]) => {
        queries.push({ sql, params });
        return { rows: [] };
      }),
    };

    const service = new EncryptionService(mockDb);
    const cipher = await service.encryptString('tenant_audit', 'twilio-auth-token');
    expect(cipher.startsWith('__ELV_ENC_V1__:')).toBe(true);

    const plain = await service.decryptString('tenant_audit', cipher, {
      resourceType: 'setting',
      resourceId: 'twilio.auth_token',
      reason: 'Outbound SMS dispatch',
    });
    expect(plain).toBe('twilio-auth-token');

    const keyInsert = queries.find((q) => q.sql.includes('INSERT INTO his_encryption_keys'));
    const auditInsert = queries.find((q) => q.sql.includes('INSERT INTO his_decryption_audit_logs'));
    expect(keyInsert).toBeDefined();
    expect(auditInsert).toBeDefined();
  });
});
