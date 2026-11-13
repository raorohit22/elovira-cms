import { Test, TestingModule } from '@nestjs/testing';
import { CatalogService } from './catalog.service';
import { ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';

describe('CatalogService (Wave 1.1)', () => {
  let service: CatalogService;
  const tenantId = 'tenant_catalog_test';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CatalogService],
    }).compile();

    service = module.get<CatalogService>(CatalogService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('UOM and Conversions', () => {
    it('should create UOM and prevent duplicate code within same tenant', async () => {
      const uom = await service.createUom(tenantId, { uomCode: 'PCS', uomName: 'Pieces' });
      expect(uom.id).toBeDefined();
      expect(uom.uomCode).toBe('PCS');

      await expect(
        service.createUom(tenantId, { uomCode: 'PCS', uomName: 'Duplicate Pieces' }),
      ).rejects.toThrow(ConflictException);
    });

    it('should calculate UOM conversion factor accurately', async () => {
      const box = await service.createUom(tenantId, { uomCode: 'BOX', uomName: 'Box of 12' });
      const unit = await service.createUom(tenantId, { uomCode: 'UNT', uomName: 'Single Unit' });

      await service.createUomConversion(tenantId, {
        fromUomId: box.id,
        toUomId: unit.id,
        conversionFactor: 12,
      });

      // 5 Boxes = 60 Units
      const convertedForward = await service.convertQuantity(tenantId, box.id, unit.id, 5);
      expect(convertedForward).toBe(60);

      // 24 Units = 2 Boxes
      const convertedReverse = await service.convertQuantity(tenantId, unit.id, box.id, 24);
      expect(convertedReverse).toBe(2);
    });

    it('should reject conversion if from and to UOMs are identical', async () => {
      const uom = await service.createUom(tenantId, { uomCode: 'KG', uomName: 'Kilogram' });
      await expect(
        service.createUomConversion(tenantId, {
          fromUomId: uom.id,
          toUomId: uom.id,
          conversionFactor: 1,
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('Categories and Items', () => {
    it('should create category hierarchy and items with SKU uniqueness', async () => {
      const uom = await service.createUom(tenantId, { uomCode: 'EACH', uomName: 'Each' });
      const parentCat = await service.createCategory(tenantId, {
        categoryCode: 'ELEC',
        categoryName: 'Electronics',
        isGroup: true,
      });

      const childCat = await service.createCategory(tenantId, {
        categoryCode: 'PHONES',
        categoryName: 'Smartphones',
        parentCategoryId: parentCat.id,
      });

      const item = await service.createItem(tenantId, {
        itemCode: 'IPHONE-15-PRO',
        itemName: 'iPhone 15 Pro 256GB',
        categoryId: childCat.id,
        defaultUomId: uom.id,
        standardRate: 1199.99,
        valuationMethod: 'MOVING_AVERAGE',
      });

      expect(item.id).toBeDefined();
      expect(item.itemCode).toBe('IPHONE-15-PRO');
      expect(item.standardRate).toBe(1199.99);

      // Enforce unique SKU
      await expect(
        service.createItem(tenantId, {
          itemCode: 'IPHONE-15-PRO',
          itemName: 'Duplicate SKU',
          defaultUomId: uom.id,
        }),
      ).rejects.toThrow(ConflictException);

      // Fetch by ID and SKU
      const byId = await service.getItem(tenantId, item.id);
      expect(byId.itemCode).toBe('IPHONE-15-PRO');

      const bySku = await service.getItem(tenantId, 'iphone-15-pro');
      expect(bySku.id).toBe(item.id);
    });
  });
});
