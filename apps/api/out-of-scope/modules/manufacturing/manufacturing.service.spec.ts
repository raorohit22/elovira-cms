import { Test, TestingModule } from '@nestjs/testing';
import { ManufacturingService } from './manufacturing.service';
import { CatalogService } from '../catalog/catalog.service';
import { InventoryService } from '../inventory/inventory.service';
import { BadRequestException } from '@nestjs/common';

describe('ManufacturingService (Wave 4.1 - Production MRP & BOM)', () => {
  let mfgService: ManufacturingService;
  let catalogService: CatalogService;
  let inventoryService: InventoryService;
  const tenantId = 'tenant_mfg_test';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ManufacturingService, CatalogService, InventoryService],
    }).compile();

    mfgService = module.get<ManufacturingService>(ManufacturingService);
    catalogService = module.get<CatalogService>(CatalogService);
    inventoryService = module.get<InventoryService>(InventoryService);
  });

  it('should be defined', () => {
    expect(mfgService).toBeDefined();
  });

  describe('BOM Validation, Scrap Calculation & Work Order Execution', () => {
    it('should calculate gross scrap requirements and execute full work order cycle', async () => {
      // 1. Setup Master Items: Raw Material (Aluminum Bar) & Finished Product (Bicycle Frame)
      const uom = await catalogService.createUom(tenantId, { uomCode: 'PCS', uomName: 'Pieces' });

      const rawMaterial = await catalogService.createItem(tenantId, {
        itemCode: 'ALUM-BAR',
        itemName: 'Aluminum Extrusion Bar',
        defaultUomId: uom.id,
        isStockItem: true,
        standardRate: 25.0,
      });

      const finishedProduct = await catalogService.createItem(tenantId, {
        itemCode: 'BIKE-FRAME',
        itemName: 'Lightweight Bicycle Frame',
        defaultUomId: uom.id,
        isStockItem: true,
        standardRate: 150.0,
      });

      // 2. Setup Warehouses
      const rawWh = await inventoryService.createWarehouse(tenantId, {
        warehouseCode: 'RAW-STORES',
        warehouseName: 'Raw Materials Stores',
      });
      const fgWh = await inventoryService.createWarehouse(tenantId, {
        warehouseCode: 'FINISHED-STORES',
        warehouseName: 'Finished Goods Stores',
      });

      // Seed 50 units of aluminum in raw warehouse
      await inventoryService.postStockEntry(tenantId, {
        itemId: rawMaterial.id,
        warehouseId: rawWh.id,
        voucherType: 'RECEIPT',
        voucherNo: 'SEED-RAW',
        actualQty: 50,
        incomingRate: 25.0,
      });

      // 3. Test Invariant: BOM cannot contain parent assembly as a component
      await expect(
        mfgService.createBom(tenantId, {
          bomNumber: 'BOM-CYCLE-FAIL',
          itemId: finishedProduct.id,
          items: [{ itemId: finishedProduct.id, qtyPerUnit: 1 }],
        }),
      ).rejects.toThrow(BadRequestException);

      // 4. Create Valid BOM: 2 Aluminum Bars per Frame + 10% Scrap Factor
      // Gross per unit = 2 * (1 + 0.10) = 2.2 units
      // Unit cost = 2.2 * $25 = $55.00
      const bom = await mfgService.createBom(tenantId, {
        bomNumber: 'BOM-FRAME-V1',
        itemId: finishedProduct.id,
        items: [{ itemId: rawMaterial.id, qtyPerUnit: 2, scrapPercentage: 10, costRate: 25.0 }],
      });

      expect(bom.totalCost).toBe(55.0);

      // 5. Create Work Order for 10 Bike Frames (Requires 10 * 2.2 = 22 aluminum bars)
      const wo = await mfgService.createWorkOrder(tenantId, {
        workOrderNumber: 'WO-2026-001',
        bomId: bom.id,
        qtyToProduce: 10,
        sourceWarehouseId: rawWh.id,
        targetWarehouseId: fgWh.id,
      });

      expect(wo.status).toBe('SUBMITTED');

      // 6. Complete Work Order
      const completed = await mfgService.completeWorkOrder(tenantId, wo.id);
      expect(completed.status).toBe('COMPLETED');
      expect(completed.producedQty).toBe(10);

      // Verify raw materials deducted: 50 - 22 = 28 remaining in RAW-STORES
      const rawBalance = await inventoryService.getStockBalance(tenantId, rawWh.id, rawMaterial.id);
      expect(rawBalance.currentQty).toBe(28);

      // Verify finished goods deposited: 10 in FINISHED-STORES @ $55.00 valuation
      const fgBalance = await inventoryService.getStockBalance(tenantId, fgWh.id, finishedProduct.id);
      expect(fgBalance.currentQty).toBe(10);
      expect(fgBalance.currentValuationRate).toBe(55.0);
    });
  });
});
