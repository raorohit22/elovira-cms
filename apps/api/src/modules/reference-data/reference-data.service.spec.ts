/**
 * @fileoverview Reference Data Service Unit Tests
 */

import { ReferenceDataService } from './reference-data.service';

describe('ReferenceDataService (Module 22)', () => {
  let service: ReferenceDataService;
  const tenantA = 'tenant_mdm_a';
  const tenantB = 'tenant_mdm_b';

  beforeEach(() => {
    service = new ReferenceDataService();
  });

  it('should create reference tables and lookup items with sorting', async () => {
    const table = await service.createTable(tenantA, {
      code: 'ORDER_STATUS',
      name: 'Order Lifecycle Statuses',
    });
    expect(table.code).toBe('ORDER_STATUS');

    await service.upsertItem(tenantA, 'ORDER_STATUS', {
      code: 'DRAFT',
      label: 'Draft',
      sortOrder: 1,
    });

    await service.upsertItem(tenantA, 'ORDER_STATUS', {
      code: 'SHIPPED',
      label: 'Shipped',
      sortOrder: 3,
    });

    await service.upsertItem(tenantA, 'ORDER_STATUS', {
      code: 'PROCESSING',
      label: 'Processing',
      sortOrder: 2,
    });

    const items = await service.getItems(tenantA, 'ORDER_STATUS');
    expect(items.length).toBe(3);
    expect(items[0].code).toBe('DRAFT');
    expect(items[1].code).toBe('PROCESSING');
    expect(items[2].code).toBe('SHIPPED');
  });

  it('should enforce tenant isolation across reference tables', async () => {
    await service.createTable(tenantA, {
      code: 'PAYMENT_TERMS',
      name: 'Payment Terms A',
    });

    const listA = await service.listTables(tenantA);
    const listB = await service.listTables(tenantB);

    expect(listA.length).toBe(1);
    expect(listB.length).toBe(0);
  });

  it('prevents duplicate item labels within the same table and shares system global defaults', async () => {
    await service.createTable('system', {
      code: 'BLOOD_GROUPS',
      name: 'Blood Groups',
      isGlobalShared: true,
    });
    await service.upsertItem('system', 'BLOOD_GROUPS', {
      code: 'O_POS',
      label: 'O+',
      isGlobalShared: true,
    });

    const tenantView = await service.getItems(tenantA, 'BLOOD_GROUPS');
    expect(tenantView).toHaveLength(1);
    expect(tenantView[0].code).toBe('O_POS');

    await expect(
      service.upsertItem(tenantA, 'BLOOD_GROUPS', {
        code: 'O_PLUS_DUP',
        label: 'o+',
      }),
    ).rejects.toThrow();

    await expect(service.deleteItem(tenantA, 'BLOOD_GROUPS', 'O_POS')).rejects.toThrow();
  });

  it('supports lifecycle status transitions on tenant-owned items', async () => {
    await service.upsertItem(tenantA, 'CUSTOM_CODES', { code: 'ALPHA', label: 'Alpha Value' });
    const archived = await service.setItemStatus(tenantA, 'CUSTOM_CODES', 'ALPHA', 'Archived');
    expect(archived.status).toBe('Archived');
    expect(archived.isActive).toBe(false);
    const deleted = await service.deleteItem(tenantA, 'CUSTOM_CODES', 'ALPHA');
    expect(deleted.deleted).toBe(true);
  });
});
