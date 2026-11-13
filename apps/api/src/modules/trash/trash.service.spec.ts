/**
 * @fileoverview Trash Service Unit Tests
 */

import { TrashService } from './trash.service';

describe('TrashService (Module 32)', () => {
  let service: TrashService;
  const tenantA = 'tenant_trash_a';

  beforeEach(() => {
    service = new TrashService();
  });

  it('should preserve entity in trash, list it, and restore atomically', async () => {
    const item = await service.moveToTrash(tenantA, 'usr_admin', {
      entityType: 'Customer',
      entityId: 'cust_001',
      entityName: 'Mega Corp',
      payload: { name: 'Mega Corp', revenue: 500000 },
    });

    expect(item.id).toBeDefined();
    expect(item.purgeAt).toBeDefined();

    const trashList = await service.listTrash(tenantA, 'Customer');
    expect(trashList.length).toBe(1);
    expect(trashList[0].entityName).toBe('Mega Corp');

    // Restore
    const restored = await service.restoreFromTrash(tenantA, item.id);
    expect(restored.name).toBe('Mega Corp');
    expect(restored.revenue).toBe(500000);

    const afterRestore = await service.listTrash(tenantA);
    expect(afterRestore.length).toBe(0);
  });
});
