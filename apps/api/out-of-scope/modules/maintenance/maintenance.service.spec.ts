import { Test, TestingModule } from '@nestjs/testing';
import { MaintenanceService } from './maintenance.service';
import { BadRequestException } from '@nestjs/common';

describe('MaintenanceService (Wave 5.1 - Asset & Fleet Maintenance)', () => {
  let service: MaintenanceService;
  const tenantId = 'tenant_maint_test';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MaintenanceService],
    }).compile();

    service = module.get<MaintenanceService>(MaintenanceService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('Asset Creation & Straight-Line Depreciation', () => {
    it('should create an asset and compute straight-line depreciation accurately', async () => {
      // Vehicle with $60,000 cost, $12,000 salvage, 48 months life ($1,000 / month depreciation)
      const asset = await service.createAsset(tenantId, {
        assetCode: 'TRK-001',
        assetName: 'Delivery Van A',
        category: 'VEHICLE',
        purchaseDate: '2025-01-01',
        purchaseCost: 60000,
        salvageValue: 12000,
        usefulLifeMonths: 48,
        depreciationMethod: 'STRAIGHT_LINE',
        currentOdometerKm: 5000,
      });

      expect(asset.id).toBeDefined();
      expect(asset.currentValue).toBe(60000);

      // Depreciate 12 months -> $12,000 depreciation -> Book value $48,000
      const dep = await service.calculateDepreciation(tenantId, asset.id, 12);
      expect(dep.monthlyExpense).toBe(1000);
      expect(dep.newBookValue).toBe(48000);
    });
  });

  describe('Preventative Maintenance Scheduling & Odometer Triggers', () => {
    it('should trigger a preventative maintenance work order when odometer exceeds threshold', async () => {
      const asset = await service.createAsset(tenantId, {
        assetCode: 'TRK-002',
        assetName: 'Heavy Hauler',
        category: 'VEHICLE',
        purchaseDate: '2026-01-01',
        purchaseCost: 150000,
        usefulLifeMonths: 60,
        currentOdometerKm: 9800,
      });

      // Schedule: every 10,000 km oil change
      const schedule = await service.createSchedule(tenantId, {
        assetId: asset.id,
        taskName: 'Engine Oil Change',
        intervalKm: 10000,
      });
      expect(schedule.nextDueKm).toBe(19800); // 9800 + 10000

      // Update odometer to 15,000 km (not due yet)
      const res1 = await service.updateOdometer(tenantId, asset.id, 15000);
      expect(res1.triggeredOrders.length).toBe(0);

      // Update odometer to 20,000 km (exceeds 19,800 km)
      const res2 = await service.updateOdometer(tenantId, asset.id, 20000);
      expect(res2.triggeredOrders.length).toBe(1);

      const triggeredWo = res2.triggeredOrders[0];
      expect(triggeredWo.status).toBe('OPEN');
      expect(triggeredWo.scheduleId).toBe(schedule.id);

      // Verify asset moved to IN_MAINTENANCE
      const updatedAsset = await service.getAsset(tenantId, asset.id);
      expect(updatedAsset.status).toBe('IN_MAINTENANCE');

      // Complete work order with parts and labor
      const completedWo = await service.completeWorkOrder(tenantId, triggeredWo.id);
      expect(completedWo.status).toBe('COMPLETED');

      // Asset returns to ACTIVE
      const activeAsset = await service.getAsset(tenantId, asset.id);
      expect(activeAsset.status).toBe('ACTIVE');
    });

    it('should reject decreasing odometer reading', async () => {
      const asset = await service.createAsset(tenantId, {
        assetCode: 'TRK-003',
        assetName: 'Van B',
        category: 'VEHICLE',
        purchaseDate: '2026-01-01',
        purchaseCost: 40000,
        usefulLifeMonths: 36,
        currentOdometerKm: 50000,
      });

      await expect(service.updateOdometer(tenantId, asset.id, 45000)).rejects.toThrow(BadRequestException);
    });
  });

  describe('Inspections & Checklists', () => {
    it('should submit pre-trip inspection and advance odometer', async () => {
      const asset = await service.createAsset(tenantId, {
        assetCode: 'TRK-004',
        assetName: 'Van C',
        category: 'VEHICLE',
        purchaseDate: '2026-01-01',
        purchaseCost: 40000,
        usefulLifeMonths: 36,
        currentOdometerKm: 12000,
      });

      const inspection = await service.submitInspection(tenantId, {
        assetId: asset.id,
        inspectorId: 'driver_01',
        odometerKm: 12500,
        checklist: [
          { checkItem: 'Tire Pressure', passed: true },
          { checkItem: 'Brake Lights', passed: true },
          { checkItem: 'Engine Oil Level', passed: true },
        ],
      });

      expect(inspection.allPassed).toBe(true);
      const updatedAsset = await service.getAsset(tenantId, asset.id);
      expect(updatedAsset.currentOdometerKm).toBe(12500);
    });
  });
});
