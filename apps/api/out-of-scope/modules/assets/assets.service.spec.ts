/**
 * @fileoverview Unit Test Suite for AssetsService
 * @module modules/assets/assets.service.spec
 */

import { AssetsService } from './assets.service';
import { MaintenanceService } from '../maintenance/maintenance.service';

describe('AssetsService (ERPNext Asset Lifecycle)', () => {
  let service: AssetsService;
  let maintenanceService: MaintenanceService;
  const tenantId = 'tenant_test_assets';

  beforeEach(() => {
    maintenanceService = new MaintenanceService();
    service = new AssetsService(undefined, undefined, maintenanceService);
  });

  it('should create an asset category with useful life and depreciation method', async () => {
    const cat = await service.createCategory(tenantId, {
      categoryName: 'Heavy CNC Machinery',
      depreciationMethod: 'STRAIGHT_LINE',
      usefulLifeMonths: 60,
    });
    expect(cat.id).toBeDefined();
    expect(cat.categoryName).toBe('Heavy CNC Machinery');

    const retrieved = await service.getCategory(tenantId, cat.id);
    expect(retrieved.usefulLifeMonths).toBe(60);
  });

  it('should capitalize asset and generate multi-period depreciation schedule', async () => {
    // 1. Create asset in maintenance service
    const asset = await maintenanceService.createAsset(tenantId, {
      assetCode: 'CNC-5AXIS-01',
      assetName: '5-Axis Machining Center',
      category: 'MACHINERY',
      purchaseDate: '2026-01-01',
      purchaseCost: 120000,
      salvageValue: 12000,
      usefulLifeMonths: 12,
    });

    // 2. Capitalize asset
    const capResult = await service.capitalizeAsset(tenantId, asset.id, {});
    expect(capResult.status).toBe('ACTIVE');
    expect(capResult.schedulePeriods).toBe(12);

    // 3. Inspect schedule
    const schedules = await service.listDepreciationSchedule(tenantId, asset.id);
    expect(schedules.length).toBe(12);
    expect(schedules[0].depreciationAmount).toBe(9000); // (120k - 12k)/12 = 9k/mo
  });

  it('should adjust asset value upward and update book value', async () => {
    const asset = await maintenanceService.createAsset(tenantId, {
      assetCode: 'LAND-PARCEL-09',
      assetName: 'Industrial Facility Lot',
      category: 'FACILITY',
      purchaseDate: '2026-01-01',
      purchaseCost: 500000,
      salvageValue: 500000,
      usefulLifeMonths: 120,
    });

    const adjustment = await service.adjustValue(tenantId, {
      assetId: asset.id,
      adjustmentDate: '2026-06-01',
      adjustedValue: 650000,
      reason: 'Mid-Year Appraised Market Revaluation',
    });

    expect(adjustment.differenceAmount).toBe(150000);
    expect(adjustment.adjustedValue).toBe(650000);
  });

  it('should dispose asset and compute net gain/loss on sale', async () => {
    const asset = await maintenanceService.createAsset(tenantId, {
      assetCode: 'VAN-DELIV-02',
      assetName: 'Transit Cargo Van',
      category: 'VEHICLE',
      purchaseDate: '2026-01-01',
      purchaseCost: 40000,
      salvageValue: 5000,
      usefulLifeMonths: 36,
    });

    // Asset book value is 40000. Sold for 25000 -> Loss of -15000
    const disposal = await service.disposeAsset(tenantId, {
      assetId: asset.id,
      disposalDate: '2026-10-18',
      disposalType: 'SALE',
      saleAmount: 25000,
    });

    expect(disposal.saleAmount).toBe(25000);
    expect(disposal.netGainLoss).toBe(-15000);
    expect(disposal.disposalType).toBe('SALE');
  });

  it('should transfer asset location and custodian with audit movement entry', async () => {
    const asset = await maintenanceService.createAsset(tenantId, {
      assetCode: 'SERVER-RACK-01',
      assetName: 'Edge Compute Rack',
      category: 'EQUIPMENT',
      purchaseDate: '2026-01-01',
      purchaseCost: 15000,
      salvageValue: 1500,
      usefulLifeMonths: 36,
    });

    const movement = await service.transferAsset(tenantId, {
      assetId: asset.id,
      toLocation: 'Datacenter Sector 4B',
      toCustodian: 'usr_sysadmin_lead',
      remarks: 'Relocated for cooling redundancy',
    });

    expect(movement.toLocation).toBe('Datacenter Sector 4B');
    expect(movement.toCustodian).toBe('usr_sysadmin_lead');
  });
});
