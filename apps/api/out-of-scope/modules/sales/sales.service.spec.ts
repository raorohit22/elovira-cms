import { Test, TestingModule } from '@nestjs/testing';
import { SalesService } from './sales.service';
import { CatalogService } from '../catalog/catalog.service';
import { InventoryService } from '../inventory/inventory.service';
import { AccountingService } from '../accounting/accounting.service';
import { BadRequestException } from '@nestjs/common';

describe('SalesService (Wave 2.3 - Commercial Sales & AR)', () => {
  let salesService: SalesService;
  let catalogService: CatalogService;
  let inventoryService: InventoryService;
  const tenantId = 'tenant_sales_test';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SalesService, CatalogService, InventoryService, AccountingService],
    }).compile();

    salesService = module.get<SalesService>(SalesService);
    catalogService = module.get<CatalogService>(CatalogService);
    inventoryService = module.get<InventoryService>(InventoryService);
  });

  it('should be defined', () => {
    expect(salesService).toBeDefined();
  });

  describe('Commercial Sales Cycle & Credit Limit Invariant', () => {
    it('should complete SO -> Delivery Note -> Invoice flow and deduct stock', async () => {
      // 1. Setup Master Data
      const uom = await catalogService.createUom(tenantId, { uomCode: 'UNIT', uomName: 'Unit' });
      const item = await catalogService.createItem(tenantId, {
        itemCode: 'SERVER-BLADE',
        itemName: 'Rack Server Blade',
        defaultUomId: uom.id,
        isStockItem: true,
        standardRate: 2000.0,
      });

      const wh = await inventoryService.createWarehouse(tenantId, {
        warehouseCode: 'CENTRAL-DEPOT',
        warehouseName: 'Central Logistics Depot',
      });

      // Seed 10 server blades in inventory
      await inventoryService.postStockEntry(tenantId, {
        itemId: item.id,
        warehouseId: wh.id,
        voucherType: 'RECEIPT',
        voucherNo: 'INIT-STOCK',
        actualQty: 10,
        incomingRate: 1500.0,
      });

      const customer = await salesService.createCustomer(tenantId, {
        customerCode: 'GLOBAL-TECH',
        customerName: 'Global Tech Enterprises',
        creditLimit: 15000.0, // $15,000 credit limit
      });

      // 2. Issue Sales Order for 5 blades @ $2000 = $10,000 (Within $15,000 limit)
      const so = await salesService.createSalesOrder(tenantId, {
        soNumber: 'SO-2026-001',
        customerId: customer.id,
        orderDate: '2026-07-01T00:00:00.000Z',
        items: [{ itemId: item.id, qty: 5, unitPrice: 2000.0 }],
      });

      expect(so.grandTotal).toBe(10000.0);
      expect(so.status).toBe('CONFIRMED');

      // 3. Dispatch Delivery Note for 5 blades
      const dn = await salesService.dispatchDeliveryNote(tenantId, {
        deliveryNumber: 'DN-2026-001',
        salesOrderId: so.id,
        warehouseId: wh.id,
        items: [{ itemId: item.id, deliveredQty: 5 }],
      });

      expect(dn.items[0].deliveredQty).toBe(5);

      // Verify physical inventory was deducted: 10 - 5 = 5 remaining
      const stockBalance = await inventoryService.getStockBalance(tenantId, wh.id, item.id);
      expect(stockBalance.currentQty).toBe(5);

      // 4. Generate Sales Invoice
      const inv = await salesService.createSalesInvoice(tenantId, {
        invoiceNumber: 'SINV-2026-001',
        salesOrderId: so.id,
        invoiceDate: '2026-07-02T00:00:00.000Z',
        dueDate: '2026-08-02T00:00:00.000Z',
        items: [{ itemId: item.id, billedQty: 5, unitPrice: 2000.0 }],
      });

      expect(inv.status).toBe('UNPAID');
      expect(inv.totalAmount).toBe(10000.0);

      // Verify customer outstanding balance updated to $10,000
      const updatedCust = await salesService.getCustomer(tenantId, customer.id);
      expect(updatedCust.currentOutstanding).toBe(10000.0);

      // 5. Enforce Credit Limit Invariant:
      // Current Outstanding = $10,000. Limit = $15,000. Available = $5,000.
      // Attempting a new order of $8,000 (4 * 2000) must fail ($18,000 > $15,000)!
      await expect(
        salesService.createSalesOrder(tenantId, {
          soNumber: 'SO-OVER-LIMIT',
          customerId: customer.id,
          orderDate: '2026-07-03T00:00:00.000Z',
          items: [{ itemId: item.id, qty: 4, unitPrice: 2000.0 }],
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
