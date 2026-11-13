import { Test, TestingModule } from '@nestjs/testing';
import { SubcontractingService } from './subcontracting.service';
import { InventoryService } from '../inventory/inventory.service';
import { OutboxService } from '../outbox/outbox.service';

describe('SubcontractingService (Outside Job-Work Processing)', () => {
  let service: SubcontractingService;
  let mockInventoryService: any;
  let mockOutboxService: any;

  const tenantId = 'tenant_subcontract_test';

  beforeEach(async () => {
    mockInventoryService = {
      postStockEntry: jest.fn().mockResolvedValue({ id: 'ste_01', actualQty: 10 }),
    };

    mockOutboxService = {
      enqueueEvent: jest.fn().mockResolvedValue({ id: 'ob_01', status: 'PENDING' }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SubcontractingService,
        { provide: InventoryService, useValue: mockInventoryService },
        { provide: OutboxService, useValue: mockOutboxService },
      ],
    }).compile();

    service = module.get<SubcontractingService>(SubcontractingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should complete full subcontracting lifecycle: Issue SCO -> Transfer Materials -> Goods Receipt with Composite Valuation', async () => {
    // 1. Issue SCO for 10 finished anodized drone frames @ $15.00 service rate
    // Requires: 2 aluminum bars per frame = 20 bars @ $25.00 cost = $500 raw materials
    // Total service fee = 10 * $15 = $150
    // Total expected valuation = $500 + $150 = $650 ($65.00/unit)
    const order = await service.createOrder(tenantId, {
      scoNumber: 'SCO-2026-001',
      supplierId: 'sup_anodizing_pro',
      finishedItemId: 'item_anodized_frame',
      bomId: 'bom_frame_v1',
      qtyToProduce: 10,
      serviceRate: 15.0,
      sourceWarehouseId: 'wh_internal_stores',
      vendorWarehouseId: 'wh_vendor_transit',
      targetWarehouseId: 'wh_finished_stores',
      suppliedItems: [
        {
          rawItemId: 'item_raw_bar',
          requiredQty: 20,
          unitCost: 25.0,
        },
      ],
    });

    expect(order.id).toBeDefined();
    expect(order.status).toBe('SUBMITTED');
    expect(order.totalServiceAmount).toBe(150.0);

    // 2. Transfer 20 raw aluminum bars to vendor warehouse
    const transferred = await service.transferMaterials(tenantId, order.id, {
      rawItemId: 'item_raw_bar',
      transferQty: 20,
    });

    expect(transferred.status).toBe('IN_PROGRESS');
    expect(transferred.suppliedItems[0].dispatchedQty).toBe(20);

    // Verify stock movement
    expect(mockInventoryService.postStockEntry).toHaveBeenCalledWith(
      tenantId,
      expect.objectContaining({
        itemId: 'item_raw_bar',
        warehouseId: 'wh_internal_stores',
        actualQty: -20,
      }),
    );
    expect(mockInventoryService.postStockEntry).toHaveBeenCalledWith(
      tenantId,
      expect.objectContaining({
        itemId: 'item_raw_bar',
        warehouseId: 'wh_vendor_transit',
        actualQty: 20,
        incomingRate: 25.0,
      }),
    );

    // 3. Receive finished goods via SCR (10 units accepted)
    const receipt = await service.receiveGoods(tenantId, order.id, {
      scrNumber: 'SCR-2026-001',
      receivedQty: 10,
      rejectedQty: 0,
    });

    expect(receipt.id).toBeDefined();
    expect(receipt.status).toBe('COMPLETED');
    expect(receipt.rawMaterialCost).toBe(500.0);
    expect(receipt.serviceCost).toBe(150.0);
    expect(receipt.totalValuationCost).toBe(650.0);

    // Verify composite valuation rate deposit ($650 / 10 = $65.00/unit)
    expect(mockInventoryService.postStockEntry).toHaveBeenCalledWith(
      tenantId,
      expect.objectContaining({
        itemId: 'item_anodized_frame',
        warehouseId: 'wh_finished_stores',
        actualQty: 10,
        incomingRate: 65.0,
      }),
    );

    // Verify Outbox domain event emitted
    expect(mockOutboxService.enqueueEvent).toHaveBeenCalledWith(
      tenantId,
      'subcontracting.receipt_confirmed',
      'SubcontractingReceipt',
      receipt.id,
      expect.objectContaining({
        receiptId: receipt.id,
        serviceCost: 150.0,
        acceptedQty: 10,
      }),
    );
  });

  it('should reject material transfer exceeding required BOM quantity', async () => {
    const order = await service.createOrder(tenantId, {
      scoNumber: 'SCO-2026-002',
      supplierId: 'sup_anodizing_pro',
      finishedItemId: 'item_frame',
      bomId: 'bom_01',
      qtyToProduce: 5,
      serviceRate: 10.0,
      sourceWarehouseId: 'wh_internal',
      vendorWarehouseId: 'wh_vendor',
      targetWarehouseId: 'wh_finished',
      suppliedItems: [{ rawItemId: 'item_bar', requiredQty: 10, unitCost: 20.0 }],
    });

    await expect(
      service.transferMaterials(tenantId, order.id, {
        rawItemId: 'item_bar',
        transferQty: 15, // Exceeds required 10
      }),
    ).rejects.toThrow();
  });
});
