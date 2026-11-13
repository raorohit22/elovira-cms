/**
 * @fileoverview Backup Service Unit & Security Tests (Gate 6 Hardened)
 * @module modules/backup/backup.service.spec
 */

import * as fs from 'fs';
import { BadRequestException } from '@nestjs/common';
import { BackupService } from './backup.service';

describe('BackupService (Module 30 & Gate 6 Disaster Recovery)', () => {
  let service: BackupService;
  const tenantA = 'tenant_backup_a';

  beforeEach(() => {
    service = new BackupService();
  });

  it('should create snapshots, verify integrity checksums, and rehearse restore', async () => {
    const snap = await service.createSnapshot(tenantA, {
      name: 'Nightly Core DB',
      type: 'full',
    });

    expect(snap.id).toBeDefined();
    expect(snap.status).toBe('completed');
    expect(snap.checksumSha256).toBeDefined();
    expect(snap.checksumSha256.length).toBe(64);
    expect(snap.sizeBytes).toBeGreaterThan(0);
    expect(snap.destinationUrl).toBeDefined();

    const verified = await service.verifySnapshot(tenantA, snap.id);
    expect(verified.status).toBe('verified');
    expect(verified.verifiedAt).toBeDefined();

    const rehearsal = await service.simulateRestore(tenantA, snap.id);
    expect(rehearsal.verified).toBe(true);
    expect(rehearsal.logs.length).toBeGreaterThan(0);
    expect(rehearsal.tablesRestored).toBeGreaterThan(0);
  });

  it('should detect tampered physical snapshot file and reject with integrity error', async () => {
    const snap = await service.createSnapshot(tenantA, {
      name: 'Integrity Check Target',
      type: 'full',
    });

    // Tamper with physical file by modifying content
    const localPath = (snap.metadata as any)?.localPath || snap.destinationUrl.replace('file://', '');
    expect(fs.existsSync(localPath)).toBe(true);

    fs.appendFileSync(localPath, '\n-- MALICIOUS_INJECTED_SQL_INJECTION;\n');

    // Attempting to verify or restore tampered file must fail immediately
    await expect(service.verifySnapshot(tenantA, snap.id)).rejects.toThrow(BadRequestException);
    await expect(service.verifySnapshot(tenantA, snap.id)).rejects.toThrow(/Checksum mismatch/);
  });

  it('should prune old backup snapshots exceeding retention threshold', async () => {
    // Create 12 snapshots for tenant
    for (let i = 0; i < 12; i++) {
      await service.createSnapshot(tenantA, {
        name: `Snapshot #${i + 1}`,
        type: 'full',
      });
    }

    const beforePrune = await service.listSnapshots(tenantA);
    expect(beforePrune.length).toBe(12);

    // Prune with maxKeep = 10
    const pruneResult = await service.pruneOldSnapshots(tenantA, 30, 10);
    expect(pruneResult.prunedCount).toBe(2);

    const afterPrune = await service.listSnapshots(tenantA);
    expect(afterPrune.length).toBe(10);
  });

  it('should persist snapshots and status updates to PostgreSQL when DatabaseService is injected', async () => {
    const mockQuery = jest.fn().mockResolvedValue({ rows: [] });
    const mockDbService: any = {
      getPool: jest.fn().mockReturnValue({}),
      query: mockQuery,
    };

    const dbService = new BackupService(mockDbService);
    const snap = await dbService.createSnapshot('tenant_enterprise', {
      name: 'PostgreSQL Snapshot Test',
      type: 'full',
    });

    expect(snap.id).toBeDefined();
    expect(mockQuery).toHaveBeenCalledTimes(1);
    expect(mockQuery.mock.calls[0][0]).toContain('INSERT INTO backup_snapshots');

    await dbService.verifySnapshot('tenant_enterprise', snap.id);
    expect(mockQuery).toHaveBeenCalledTimes(2);
    expect(mockQuery.mock.calls[1][0]).toContain('UPDATE backup_snapshots SET status');
  });
});
