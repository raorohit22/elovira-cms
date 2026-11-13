import { Test, TestingModule } from '@nestjs/testing';
import { ProcurementService } from './procurement.service';
import { CatalogService } from '../catalog/catalog.service';
import { InventoryService } from '../inventory/inventory.service';
import { AccountingService } from '../accounting/accounting.service';
import { BadRequestException } from '@nestjs/common';

describe('ProcurementService (Wave 2.2 - Three-Way Matching)', () => {
  let procurementService: ProcurementService;
  let catalogService: CatalogService;
  let inventoryService: InventoryService;
  const tenantId = 'tenant_proc_test';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ProcurementService, CatalogService, InventoryService, AccountingService],
    }).compile();

    procurementService = module.get<ProcurementService>(ProcurementService);
    catalogService = module.get<CatalogService>(CatalogService);
    inventoryService = module.get<InventoryService>(InventoryService);
  });

  it('should be defined', () => {
    expect(procurementService).toBeDefined();
  });

  describe('End-to-End Procurement & Three-Way Match Enforcement', () => {
    it('should complete PO -> GRN -> Invoice flow and enforce Billed <= Received <= Ordered', async () => {
      // 1. Setup Master Data
      const uom = await catalogService.createUom(tenantId, { uomCode: 'BOX', uomName: 'Box' });
      const item = await catalogService.createItem(tenantId, {
        itemCode: 'BOLT-10MM',
        itemName: 'Hex Bolt 10mm',
        defaultUomId: uom.id,
        isStockItem: true,
      });

      const wh = await inventoryService.createWarehouse(tenantId, {
        warehouseCode: 'INBOUND-WH',
        warehouseName: 'Receiving Dock',
      });

      const supplier = await procurementService.createSupplier(tenantId, {
        supplierCode: 'ACME-FASTENERS',
        supplierName: 'Acme Fasteners Corp',
      });

      // 2. Issue Purchase Order for 100 boxes @ $5.00
      const po = await procurementService.createPurchaseOrder(tenantId, {
        poNumber: 'PO-2026-001',
        supplierId: supplier.id,
        orderDate: '2026-06-01T00:00:00.000Z',
        items: [{ itemId: item.id, qtyOrdered: 100, unitPrice: 5.0 }],
      });

      expect(po.grandTotal).toBe(500.0);
      expect(po.status).toBe('SUBMITTED');

      // 3. Receive Partial Goods: 60 boxes via GRN
      const grn = await procurementService.receiveGoods(tenantId, {
        grnNumber: 'GRN-2026-001',
        purchaseOrderId: po.id,
        warehouseId: wh.id,
        items: [{ itemId: item.id, receivedQty: 60 }],
      });

      expect(grn.items[0].receivedQty).toBe(60);

      // Verify stock was deposited in inventory
      const balance = await inventoryService.getStockBalance(tenantId, wh.id, item.id);
      expect(balance.currentQty).toBe(60);
      expect(balance.currentValuationRate).toBe(5.0);

      // 4. Test Invariant: Attempting to receive 50 more boxes (total 110 > ordered 100) must fail
      await expect(
        procurementService.receiveGoods(tenantId, {
          grnNumber: 'GRN-OVER-RECEIVE',
          purchaseOrderId: po.id,
          warehouseId: wh.id,
          items: [{ itemId: item.id, receivedQty: 50 }],
        }),
      ).rejects.toThrow(BadRequestException);

      // 5. Bill Partial Goods: Bill 60 received boxes
      const inv = await procurementService.createPurchaseInvoice(tenantId, {
        invoiceNumber: 'INV-ACME-001',
        purchaseOrderId: po.id,
        invoiceDate: '2026-06-02T00:00:00.000Z',
        dueDate: '2026-07-02T00:00:00.000Z',
        items: [{ itemId: item.id, billedQty: 60, unitPrice: 5.0 }],
      });

      expect(inv.status).toBe('APPROVED');
      expect(inv.totalAmount).toBe(300.0);

      // 6. Test Invariant: Attempting to bill 10 more boxes (total 70 > received 60) must fail
      await expect(
        procurementService.createPurchaseInvoice(tenantId, {
          invoiceNumber: 'INV-OVER-BILL',
          purchaseOrderId: po.id,
          invoiceDate: '2026-06-03T00:00:00.000Z',
          dueDate: '2026-07-03T00:00:00.000Z',
          items: [{ itemId: item.id, billedQty: 10, unitPrice: 5.0 }],
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
