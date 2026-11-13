import { Test, TestingModule } from '@nestjs/testing';
import { InventoryService } from './inventory.service';
import { CatalogService } from '../catalog/catalog.service';
import { BadRequestException } from '@nestjs/common';

describe('InventoryService (Wave 1.2 - Stock Valuation & Ledger)', () => {
  let inventoryService: InventoryService;
  let catalogService: CatalogService;
  const tenantId = 'tenant_inv_test';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [InventoryService, CatalogService],
    }).compile();

    inventoryService = module.get<InventoryService>(InventoryService);
    catalogService = module.get<CatalogService>(CatalogService);
  });

  it('should be defined', () => {
    expect(inventoryService).toBeDefined();
  });

  describe('Moving Average Valuation Math & Non-Negative Invariant', () => {
    it('should correctly recalculate Weighted Moving Average rate across receipts and issues', async () => {
      // 1. Setup UOM, Item, and Warehouse
      const uom = await catalogService.createUom(tenantId, { uomCode: 'PCS', uomName: 'Pieces' });
      const item = await catalogService.createItem(tenantId, {
        itemCode: 'WIDGET-X',
        itemName: 'Precision Widget X',
        defaultUomId: uom.id,
        isStockItem: true,
      });

      const wh = await inventoryService.createWarehouse(tenantId, {
        warehouseCode: 'MAIN-WH',
        warehouseName: 'Central Fulfillment Facility',
      });

      // 2. Receipt 1: Receive 100 units @ $10.00
      const sle1 = await inventoryService.postStockEntry(tenantId, {
        itemId: item.id,
        warehouseId: wh.id,
        voucherType: 'RECEIPT',
        voucherNo: 'REC-001',
        actualQty: 100,
        incomingRate: 10.0,
      });

      expect(sle1.qtyAfterTransaction).toBe(100);
      expect(sle1.valuationRate).toBe(10.0);
      expect(sle1.stockValueDifference).toBe(1000.0);

      // 3. Receipt 2: Receive 100 units @ $20.00
      // Expected Moving Average: (100 * 10 + 100 * 20) / 200 = 3000 / 200 = $15.00
      const sle2 = await inventoryService.postStockEntry(tenantId, {
        itemId: item.id,
        warehouseId: wh.id,
        voucherType: 'RECEIPT',
        voucherNo: 'REC-002',
        actualQty: 100,
        incomingRate: 20.0,
      });

      expect(sle2.qtyAfterTransaction).toBe(200);
      expect(sle2.valuationRate).toBe(15.0);
      expect(sle2.stockValueDifference).toBe(2000.0);

      // 4. Issue: Issue 50 units (should preserve $15.00 valuation rate)
      // Value diff: -50 * 15 = -$750.00
      const sle3 = await inventoryService.postStockEntry(tenantId, {
        itemId: item.id,
        warehouseId: wh.id,
        voucherType: 'ISSUE',
        voucherNo: 'ISS-001',
        actualQty: -50,
      });

      expect(sle3.qtyAfterTransaction).toBe(150);
      expect(sle3.valuationRate).toBe(15.0);
      expect(sle3.stockValueDifference).toBe(-750.0);

      // 5. Query Stock Balance
      const balance = await inventoryService.getStockBalance(tenantId, wh.id, item.id);
      expect(balance.currentQty).toBe(150);
      expect(balance.currentValuationRate).toBe(15.0);
      expect(balance.totalStockValue).toBe(2250.0);

      // 6. Test Non-Negative Stock Invariant (Attempting to issue 200 when only 150 available)
      await expect(
        inventoryService.postStockEntry(tenantId, {
          itemId: item.id,
          warehouseId: wh.id,
          voucherType: 'ISSUE',
          voucherNo: 'ISS-002',
          actualQty: -200,
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should reject stock posting for non-stock items', async () => {
      const uom = await catalogService.createUom(tenantId, { uomCode: 'HRS', uomName: 'Hours' });
      const serviceItem = await catalogService.createItem(tenantId, {
        itemCode: 'CONSULTING',
        itemName: 'Consulting Labor',
        defaultUomId: uom.id,
        isStockItem: false,
      });

      const wh = await inventoryService.createWarehouse(tenantId, {
        warehouseCode: 'SERVICE-WH',
        warehouseName: 'Service Virtual Warehouse',
      });

      await expect(
        inventoryService.postStockEntry(tenantId, {
          itemId: serviceItem.id,
          warehouseId: wh.id,
          voucherType: 'RECEIPT',
          voucherNo: 'REC-SVC',
          actualQty: 10,
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
