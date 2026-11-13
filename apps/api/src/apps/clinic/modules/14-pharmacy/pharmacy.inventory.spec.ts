/**
 * @fileoverview Pharmacy Dispensary & Perpetual Stock Ledger Integration Test
 * @module apps/clinic/modules/14-pharmacy/pharmacy.inventory.spec
 * @description
 * Verifies pharmaceutical stock receipts, weighted moving average valuation,
 * and prescription dispensing with non-negative stock invariant protection.
 */

import { Test, TestingModule } from '@nestjs/testing';
import { InventoryService } from '../../../../modules/inventory/inventory.service';
import { CatalogService } from '../../../../modules/catalog/catalog.service';
import { PharmacyService } from './pharmacy.service';
import { BadRequestException } from '@nestjs/common';

describe('Clinic Pharmacy & Core Inventory Integration', () => {
  let inventoryService: InventoryService;
  let catalogService: CatalogService;
  let pharmacyService: PharmacyService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CatalogService, InventoryService, PharmacyService],
    }).compile();

    catalogService = module.get<CatalogService>(CatalogService);
    inventoryService = module.get<InventoryService>(InventoryService);
    pharmacyService = module.get<PharmacyService>(PharmacyService);
  });

  it('should track inward medication receipt and update perpetual stock balance', async () => {
    const tenantId = 'tenant_clinic_pharm_1';

    // 1. Create UOM & medication item in catalog master
    const uom = await catalogService.createUom(tenantId, {
      uomCode: 'BOX',
      uomName: 'Box',
    });

    const medItem = await catalogService.createItem(tenantId, {
      itemCode: 'MED-AMOX-500',
      itemName: 'Amoxicillin 500mg Capsules',
      isStockItem: true,
      defaultUomId: uom.id,
      standardRate: 15.0,
    });

    // 2. Create dispensary warehouse
    const wh = await inventoryService.createWarehouse(tenantId, {
      warehouseCode: 'DISPENSARY-MAIN',
      warehouseName: 'Main Clinic Pharmacy Dispensary',
    });

    // 3. Receive medication batch (100 units @ $10.00 each)
    const receipt = await pharmacyService.receiveMedicationStock(
      tenantId,
      wh.id,
      medItem.id,
      100,
      10.0,
      'BATCH-AMX-2026-A',
    );

    expect(receipt).toBeDefined();
    expect(receipt?.actualQty).toBe(100);

    const balance = await pharmacyService.getMedicationStock(tenantId, wh.id, medItem.id);
    expect(balance?.currentQty).toBe(100);
    expect(balance?.currentValuationRate).toBe(10.0);
    expect(balance?.totalStockValue).toBe(1000.0);
  });

  it('should decrement stock on prescription dispense and reject when stock is insufficient', async () => {
    const tenantId = 'tenant_clinic_pharm_2';

    const uom = await catalogService.createUom(tenantId, {
      uomCode: 'TAB',
      uomName: 'Tablet',
    });

    const medItem = await catalogService.createItem(tenantId, {
      itemCode: 'MED-PARA-650',
      itemName: 'Paracetamol 650mg Tablets',
      isStockItem: true,
      defaultUomId: uom.id,
    });

    const wh = await inventoryService.createWarehouse(tenantId, {
      warehouseCode: 'DISPENSARY-OPD',
      warehouseName: 'OPD Dispensary',
    });

    // Inward 20 units
    await pharmacyService.receiveMedicationStock(tenantId, wh.id, medItem.id, 20, 2.5);

    // Dispense 5 units
    const dispense = await pharmacyService.dispense(tenantId, medItem.id, 5, wh.id, 'RX-00123');
    expect(dispense?.actualQty).toBe(-5);

    const balance = await pharmacyService.getMedicationStock(tenantId, wh.id, medItem.id);
    expect(balance?.currentQty).toBe(15);

    // Try dispensing 25 units (exceeds 15 remaining) -> expect BadRequestException
    await expect(
      pharmacyService.dispense(tenantId, medItem.id, 25, wh.id, 'RX-00124'),
    ).rejects.toThrow(BadRequestException);
  });
});
