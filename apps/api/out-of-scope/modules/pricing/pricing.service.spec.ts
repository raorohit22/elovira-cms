import { Test, TestingModule } from '@nestjs/testing';
import { PricingService } from './pricing.service';
import { CatalogService } from '../catalog/catalog.service';
import { ConflictException } from '@nestjs/common';

describe('PricingService (Wave 2.1 - Tax & Pricing Engine)', () => {
  let pricingService: PricingService;
  let catalogService: CatalogService;
  const tenantId = 'tenant_pricing_test';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PricingService, CatalogService],
    }).compile();

    pricingService = module.get<PricingService>(PricingService);
    catalogService = module.get<CatalogService>(CatalogService);
  });

  it('should be defined', () => {
    expect(pricingService).toBeDefined();
  });

  describe('Price Lists and Tax Calculations', () => {
    it('should create price list, set item price, and compute line tax with discounts', async () => {
      // 1. Create UOM & Item
      const uom = await catalogService.createUom(tenantId, { uomCode: 'PCS', uomName: 'Pieces' });
      const item = await catalogService.createItem(tenantId, {
        itemCode: 'LAPTOP-PRO',
        itemName: 'Developer Laptop Pro',
        defaultUomId: uom.id,
        standardRate: 1500.0,
      });

      // 2. Create Selling Price List (USD)
      const pl = await pricingService.createPriceList(tenantId, {
        priceListName: 'STANDARD-SELLING',
        currency: 'USD',
        isSelling: true,
      });

      // 3. Set Custom Price in Price List: $1600.00
      await pricingService.setItemPrice(tenantId, {
        priceListId: pl.id,
        itemId: item.id,
        uomId: uom.id,
        rate: 1600.0,
      });

      // 4. Create VAT 10% Tax Rule
      await pricingService.createTaxRule(tenantId, {
        taxCode: 'VAT-10',
        taxName: 'Standard VAT 10%',
        taxType: 'VAT',
        ratePercent: 10.0,
        isDefault: true,
      });

      // 5. Calculate Price for 2 units with 10% discount:
      // Gross: 2 * 1600 = $3200
      // Net after 10% discount: 3200 * 0.9 = $2880.00
      // Tax 10% on $2880 = $288.00
      // Grand Total = $2880 + $288 = $3168.00
      const calc = await pricingService.calculatePriceAndTax(tenantId, {
        priceListId: pl.id,
        itemId: item.id,
        uomId: uom.id,
        quantity: 2,
        discountPercent: 10,
      });

      expect(calc.unitPrice).toBe(1600.0);
      expect(calc.netTaxableAmount).toBe(2880.0);
      expect(calc.taxAmount).toBe(288.0);
      expect(calc.grandTotal).toBe(3168.0);
      expect(calc.taxBreakdown.length).toBe(1);
      expect(calc.taxBreakdown[0].taxCode).toBe('VAT-10');
    });

    it('should prevent duplicate price list names in the same tenant', async () => {
      await pricingService.createPriceList(tenantId, {
        priceListName: 'VIP-BUYING',
        currency: 'EUR',
      });

      await expect(
        pricingService.createPriceList(tenantId, {
          priceListName: 'VIP-BUYING',
          currency: 'EUR',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });
});
