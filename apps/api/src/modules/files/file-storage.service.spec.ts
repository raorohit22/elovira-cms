/**
 * @fileoverview File Storage Service Unit & Security Tests (Gate 5 Hardened)
 * @module modules/files/file-storage.service.spec
 */

import { ForbiddenException, NotFoundException, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { FileStorageService } from './file-storage.service';
import { AuthenticatedUser } from '../../common/types/auth.types';
import { LocalStorageAdapter } from './storage-drivers/local-storage.adapter';
import { S3StorageAdapter } from './storage-drivers/s3-storage.adapter';
import { validateFileContent } from './utils/content-validator';

describe('FileStorageService (Gate 5 - Asset Storage, Magic Bytes & Multi-Pod Reliability)', () => {
  let service: FileStorageService;

  beforeEach(() => {
    service = new FileStorageService();
  });

  const tenantAUser: AuthenticatedUser = {
    id: 'usr_a',
    email: 'a@tenant-a.com',
    tenantId: 'tenant_A',
    roles: ['role_member'],
    permissions: ['files:read'],
  };

  const tenantBUser: AuthenticatedUser = {
    id: 'usr_b',
    email: 'b@tenant-b.com',
    tenantId: 'tenant_B',
    roles: ['role_member'],
    permissions: ['files:read'],
  };

  describe('Core File Persistence & Checksum Calculation', () => {
    it('should store and compute SHA-256 hash for uploaded file', async () => {
      const buffer = Buffer.from('%PDF-1.5 Confidential Report Data');
      const record = await service.storeFile('report.pdf', 'application/pdf', buffer, true);

      expect(record.id).toBeDefined();
      expect(record.sha256Checksum).toBeDefined();
      expect(record.sha256Checksum.length).toBe(64); // SHA-256 hex is 64 chars
      expect(record.storageProvider).toBeDefined();
      expect(record.storagePath?.replace(/\\/g, '/')).toContain('tenants/system/files/');
    });

    it('should prevent cross-tenant access to private files', async () => {
      const buffer = Buffer.from('Tenant A Highly Confidential Data');
      const fileA = await service.storeFile('payroll.csv', 'text/csv', buffer, true);
      (fileA as any).tenantId = 'tenant_A';

      // Tenant A user should successfully access
      const accessedByA = await service.getFileForDownload(fileA.id, tenantAUser);
      expect(accessedByA.id).toBe(fileA.id);

      // Tenant B user trying to access Tenant A private file -> throws ForbiddenException!
      await expect(service.getFileForDownload(fileA.id, tenantBUser)).rejects.toThrow(ForbiddenException);
    });

    it('should retrieve binary file content and verify SHA-256 checksum integrity', async () => {
      const payload = Buffer.from('Binary invoice spreadsheet content');
      const file = await service.storeFile('sheet.csv', 'text/csv', payload, true);
      (file as any).tenantId = 'tenant_A';

      const result = await service.downloadFileContent(file.id, tenantAUser);
      expect(result.metadata.id).toBe(file.id);
      expect(result.buffer).toBeDefined();
      expect(result.buffer.toString('utf8')).toBe('Binary invoice spreadsheet content');
    });
  });

  describe('Gate 5: Binary Magic Byte Validation & Anti-Malware Defense', () => {
    it('should reject disguised Windows PE executable with .pdf MIME type', async () => {
      // Starts with 'MZ' (0x4D, 0x5A)
      const fakePdfBuffer = Buffer.from([0x4d, 0x5a, 0x90, 0x00, 0x03, 0x00, 0x00, 0x00]);
      await expect(
        service.storeFile('malicious.pdf', 'application/pdf', fakePdfBuffer, true),
      ).rejects.toThrow(/Windows PE\/Executable binary detected/);
    });

    it('should reject disguised Linux ELF binary with .png MIME type', async () => {
      // Starts with '\x7fELF' (0x7F, 0x45, 0x4C, 0x46)
      const fakePngBuffer = Buffer.from([0x7f, 0x45, 0x4c, 0x46, 0x02, 0x01, 0x01, 0x00]);
      await expect(
        service.storeFile('exploit.png', 'image/png', fakePngBuffer, true),
      ).rejects.toThrow(/Linux ELF binary detected/);
    });

    it('should reject disguised Java bytecode / Mach-O binary', async () => {
      // Starts with 0xCA, 0xFE, 0xBA, 0xBE
      const fakeBuffer = Buffer.from([0xca, 0xfe, 0xba, 0xbe, 0x00, 0x00, 0x00, 0x34]);
      await expect(
        service.storeFile('payload.pdf', 'application/pdf', fakeBuffer, true),
      ).rejects.toThrow(/Compiled binary \/ Java bytecode detected/);
    });

    it('should reject text files containing binary null bytes', async () => {
      const taintedCsv = Buffer.from('col1,col2\nval1,\x00val2');
      await expect(
        service.storeFile('data.csv', 'text/csv', taintedCsv, true),
      ).rejects.toThrow(/Binary data found in text\/csv upload/);
    });

    it('should accept genuine PDF files with %PDF- header', () => {
      const validPdf = Buffer.from('%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj');
      expect(() => validateFileContent('application/pdf', validPdf, { strict: true })).not.toThrow();
    });

    it('should accept genuine PNG files with PNG magic bytes', () => {
      const validPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
      expect(() => validateFileContent('image/png', validPng, { strict: true })).not.toThrow();
    });
  });

  describe('Gate 5: Structured Tenant Path Scoping & Traversal Defense', () => {
    it('should generate properly structured tenant storage keys', () => {
      const key = service.generateStorageKey('tenant_alpha', 'file_123', 'quarterly_report.pdf');
      expect(key).toBe('tenants/tenant_alpha/files/file_123/quarterly_report.pdf');
    });

    it('should sanitize unsafe characters and prevent path traversal', () => {
      const key = service.generateStorageKey('tenant_alpha', 'file_456', '../../../etc/passwd.pdf');
      expect(key).toBe('tenants/tenant_alpha/files/file_456/passwd.pdf');
      expect(key.startsWith('tenants/tenant_alpha/files/')).toBe(true);
      expect(key).not.toContain('..');
    });
  });

  describe('Gate 5: Authoritative S3 Storage Driver & Split-Brain Elimination', () => {
    it('should fail fast in authoritative mode when S3 is unconfigured', async () => {
      const authoritativeS3 = new S3StorageAdapter({
        authoritative: true,
        endpoint: '', // unconfigured
      });

      await expect(
        authoritativeS3.putObject('test/key', Buffer.from('data'), 'text/plain'),
      ).rejects.toThrow(InternalServerErrorException);
    });

    it('should permit local cache fallback in non-authoritative development mode', async () => {
      const devS3 = new S3StorageAdapter({
        authoritative: false,
        allowFallback: true,
        bucket: 'dev-bucket',
      });

      const res = await devS3.putObject('test/dev-key', Buffer.from('dev data'), 'text/plain');
      expect(res).toBe('s3://dev-bucket/test/dev-key');

      const exists = await devS3.exists('test/dev-key');
      expect(exists).toBe(true);

      const data = await devS3.getObject('test/dev-key');
      expect(data.toString('utf8')).toBe('dev data');
    });

    it('should persist file metadata to PostgreSQL under tenant RLS when DatabaseService is injected', async () => {
      const mockQuery = jest.fn().mockResolvedValue({ rows: [] });
      const mockDbService: any = {
        getPool: jest.fn().mockReturnValue({}),
        query: mockQuery,
      };

      const dbService = new FileStorageService(undefined, mockDbService);
      const validPdf = Buffer.from('%PDF-1.4 sample content');
      const file = await dbService.storeFile('invoice.pdf', 'application/pdf', validPdf, true);

      expect(file.id).toBeDefined();
      expect(mockQuery).toHaveBeenCalledTimes(1);
      expect(mockQuery.mock.calls[0][0]).toContain('INSERT INTO file_records');
    });
  });
});
