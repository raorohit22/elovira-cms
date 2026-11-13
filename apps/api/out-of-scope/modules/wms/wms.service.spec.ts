import { Test, TestingModule } from '@nestjs/testing';
import { WmsService } from './wms.service';
import { CatalogService } from '../catalog/catalog.service';
import { BadRequestException } from '@nestjs/common';

describe('WmsService (Wave 3.1 - 3D Warehouse Fulfillment)', () => {
  let wmsService: WmsService;
  let catalogService: CatalogService;
  const tenantId = 'tenant_wms_test';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [WmsService, CatalogService],
    }).compile();

    wmsService = module.get<WmsService>(WmsService);
    catalogService = module.get<CatalogService>(CatalogService);
  });

  it('should be defined', () => {
    expect(wmsService).toBeDefined();
  });

  describe('3D Bins & Volumetric / Weight Capacity Guards', () => {
    it('should create bin, reserve inventory, and reject when weight limit is breached', async () => {
      // 1. Create SKU in Catalog
      const uom = await catalogService.createUom(tenantId, { uomCode: 'KG', uomName: 'Kilogram' });
      const item = await catalogService.createItem(tenantId, {
        itemCode: 'STEEL-PLATE',
        itemName: 'Industrial Steel Plate',
        defaultUomId: uom.id,
      });

      // 2. Create Facility & 3D Bin: Max 100kg, Max 1.0m³
      const bin = await wmsService.createBin(tenantId, {
        rackId: 'rack_01',
        binCode: 'A1-R1-B1',
        xCoord: 10.5,
        yCoord: 2.0,
        zCoord: 1.2,
        maxWeightKg: 100.0,
        maxVolumeM3: 1.0,
      });

      expect(bin.binCode).toBe('A1-R1-B1');
      expect(bin.maxWeightKg).toBe(100.0);

      // 3. Reserve 30kg (3 units * 10kg/unit, 0.05m³/unit) -> OK
      const res = await wmsService.reserveBinInventory(tenantId, {
        binId: bin.id,
        itemId: item.id,
        reservedQty: 3,
        unitWeightKg: 10.0,
        unitVolumeM3: 0.05,
        orderId: 'ORD-101',
      });

      expect(res.status).toBe('ACTIVE');

      const updatedBin = await wmsService.getBin(bin.id);
      expect(updatedBin.currentWeightKg).toBe(30.0);
      expect(updatedBin.currentVolumeM3).toBe(0.15);

      // 4. Test Invariant: Attempting to reserve 80kg more (total 110kg > 100kg max) must fail!
      await expect(
        wmsService.reserveBinInventory(tenantId, {
          binId: bin.id,
          itemId: item.id,
          reservedQty: 8,
          unitWeightKg: 10.0,
          unitVolumeM3: 0.05,
          orderId: 'ORD-102',
        }),
      ).rejects.toThrow(BadRequestException);

      // 5. Confirm Pick
      const picked = await wmsService.confirmPick(tenantId, res.id);
      expect(picked.status).toBe('PICKED');
    });
  });
});
