/**
 * @fileoverview History Service Unit Tests
 */

import { HistoryService } from './history.service';

describe('HistoryService (Module 35)', () => {
  let service: HistoryService;
  const tenantA = 'tenant_hist_a';

  beforeEach(() => {
    service = new HistoryService();
  });

  it('should record revisions, compute field diffs, and rollback accurately', async () => {
    // Rev 1
    const rev1 = await service.recordSnapshot(tenantA, 'usr_alice', {
      entityType: 'Contract',
      entityId: 'ctr_01',
      snapshot: { title: 'Master Agreement', value: 10000, status: 'Draft' },
      changeReason: 'Initial contract drafting',
    });
    expect(rev1.revisionNumber).toBe(1);

    // Rev 2
    const rev2 = await service.recordSnapshot(tenantA, 'usr_bob', {
      entityType: 'Contract',
      entityId: 'ctr_01',
      snapshot: { title: 'Master Agreement Rev A', value: 15000, status: 'Review' },
      changeReason: 'Updated pricing and title',
    });
    expect(rev2.revisionNumber).toBe(2);

    // Compare revisions
    const diffs = await service.compareRevisions(tenantA, 'Contract', 'ctr_01', 1, 2);
    expect(diffs.length).toBe(3);

    const valDiff = diffs.find((d) => d.field === 'value');
    expect(valDiff).toBeDefined();
    expect(valDiff!.oldValue).toBe(10000);
    expect(valDiff!.newValue).toBe(15000);

    // Rollback to Rev 1
    const rolledBack = await service.rollbackToRevision(tenantA, 'Contract', 'ctr_01', 1, 'usr_alice');
    expect(rolledBack.revisionNumber).toBe(3);
    expect(rolledBack.snapshot.value).toBe(10000);
    expect(rolledBack.snapshot.status).toBe('Draft');
  });
});
