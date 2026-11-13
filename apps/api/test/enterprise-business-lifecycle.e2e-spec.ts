/**
 * @fileoverview End-to-End (E2E) Enterprise Business Domain Lifecycle Test Suite
 * @description
 * Validates the operational integration of all 16 Enterprise Business Modules across
 * 4 complete lifecycles:
 * 1. Procure-to-Pay (P2P): Supplier -> PO -> GRN -> Stock Ledger -> 3-Way Match -> AP Invoice -> GL Posting
 * 2. Order-to-Cash (O2C) & Last-Mile: Storefront Cart -> Checkout -> Pricing Engine -> Sales Order -> Outbox -> WMS Reservation -> TMS Dispatch -> ePOD -> Driver Wallet
 * 3. Manufacturing & MRP: Workstation -> Multi-Level BOM -> Work Order -> Scrap Accounting -> Finished Stock
 * 4. Hire-to-Pay (H2P): Employee -> Attendance & OT -> Leave -> Payroll Batch -> Outbox -> GL Salary Journal
 */

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AppModule } from '../src/app.module';

// Business Domain Services
import { CatalogService } from '../src/modules/catalog/catalog.service';
import { ProcurementService } from '../src/modules/procurement/procurement.service';
import { InventoryService } from '../src/modules/inventory/inventory.service';
import { AccountingService } from '../src/modules/accounting/accounting.service';
import { PricingService } from '../src/modules/pricing/pricing.service';
import { SalesService } from '../src/modules/sales/sales.service';
import { WmsService } from '../src/modules/wms/wms.service';
import { TransportationService } from '../src/modules/transportation/transportation.service';
import { WalletService } from '../src/modules/wallet/wallet.service';
import { ManufacturingService } from '../src/modules/manufacturing/manufacturing.service';
import { StorefrontService } from '../src/modules/storefront/storefront.service';
import { HrService } from '../src/modules/hr/hr.service';
import { SubcontractingService } from '../src/modules/subcontracting/subcontracting.service';
import { BankingService } from '../src/modules/banking/banking.service';
import { SubscriptionService } from '../src/modules/subscription/subscription.service';
import { OutboxService } from '../src/modules/outbox/outbox.service';
import { CrossModuleOrchestratorService } from '../src/modules/outbox/cross-module-orchestrator.service';

describe('Enterprise Business Modules End-to-End Lifecycles (All 16 Modules)', () => {
  let app: INestApplication;

  let catalogService: CatalogService;
  let procurementService: ProcurementService;
  let inventoryService: InventoryService;
  let accountingService: AccountingService;
  let pricingService: PricingService;
  let salesService: SalesService;
  let wmsService: WmsService;
  let transportationService: TransportationService;
  let walletService: WalletService;
  let manufacturingService: ManufacturingService;
  let storefrontService: StorefrontService;
  let hrService: HrService;
  let subcontractingService: SubcontractingService;
  let bankingService: BankingService;
  let subscriptionService: SubscriptionService;
  let outboxService: OutboxService;
  let orchestratorService: CrossModuleOrchestratorService;

  const tenantId = `tenant_e2e_${Date.now()}`;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // Resolve services
    catalogService = moduleFixture.get<CatalogService>(CatalogService);
    procurementService = moduleFixture.get<ProcurementService>(ProcurementService);
    inventoryService = moduleFixture.get<InventoryService>(InventoryService);
    accountingService = moduleFixture.get<AccountingService>(AccountingService);
    pricingService = moduleFixture.get<PricingService>(PricingService);
    salesService = moduleFixture.get<SalesService>(SalesService);
    wmsService = moduleFixture.get<WmsService>(WmsService);
    transportationService = moduleFixture.get<TransportationService>(TransportationService);
    walletService = moduleFixture.get<WalletService>(WalletService);
    manufacturingService = moduleFixture.get<ManufacturingService>(ManufacturingService);
    storefrontService = moduleFixture.get<StorefrontService>(StorefrontService);
    hrService = moduleFixture.get<HrService>(HrService);
    subcontractingService = moduleFixture.get<SubcontractingService>(SubcontractingService);
    bankingService = moduleFixture.get<BankingService>(BankingService);
    subscriptionService = moduleFixture.get<SubscriptionService>(SubscriptionService);
    outboxService = moduleFixture.get<OutboxService>(OutboxService);
    orchestratorService = moduleFixture.get<CrossModuleOrchestratorService>(CrossModuleOrchestratorService);

    // Initialize cross-module orchestrator event listeners
    orchestratorService.onModuleInit();
  });

  afterAll(async () => {
    await app.close();
  });

  // ==========================================================================
  // LIFECYCLE 1: PROCURE-TO-PAY (P2P)
  // ==========================================================================
  describe('Lifecycle 1: Procure-to-Pay (P2P)', () => {
    let supplierId: string;
    let purchaseOrderId: string;
    let warehouseId: string;
    let itemId: string;

    it('Step 1: Should onboard an enterprise supplier and catalog item', async () => {
      const uom = await catalogService.createUom(tenantId, {
        uomCode: 'BOX-E2E',
        uomName: 'Box',
      });

      const item = await catalogService.createItem(tenantId, {
        itemCode: 'MICROCHIP-ARM',
        itemName: 'ARM Cortex M7 Microcontrollers',
        defaultUomId: uom.id,
        isStockItem: true,
        standardRate: 25.0,
      });
      itemId = item.id;

      const supplier = await procurementService.createSupplier(tenantId, {
        supplierCode: 'SUP-GLOBAL-MICRO',
        supplierName: 'Global Microchips Semiconductor Ltd',
      });

      expect(supplier).toBeDefined();
      expect(supplier.id).toBeDefined();
      expect(supplier.supplierCode).toBe('SUP-GLOBAL-MICRO');
      supplierId = supplier.id;
    });

    it('Step 2: Should create and initialize inventory destination warehouse', async () => {
      const wh = await inventoryService.createWarehouse(tenantId, {
        warehouseCode: 'WH-MAIN-CENTRAL',
        warehouseName: 'Central Fulfillment Hub',
        isGroup: false,
      });

      expect(wh).toBeDefined();
      expect(wh.id).toBeDefined();
      warehouseId = wh.id;
    });

    it('Step 3: Should issue a Purchase Order with unit prices and tax rates', async () => {
      const po = await procurementService.createPurchaseOrder(tenantId, {
        poNumber: 'PO-2026-1001',
        supplierId,
        orderDate: '2026-10-17T00:00:00.000Z',
        items: [
          {
            itemId,
            qtyOrdered: 100,
            unitPrice: 25.0,
          },
        ],
      });

      expect(po).toBeDefined();
      expect(po.status).toBe('SUBMITTED');
      expect(po.grandTotal).toBe(2500.0);
      purchaseOrderId = po.id;
    });

    it('Step 4: Should receive goods via GRN and update physical stock balance', async () => {
      const grn = await procurementService.receiveGoods(tenantId, {
        grnNumber: 'GRN-2026-001',
        purchaseOrderId,
        warehouseId,
        items: [
          {
            itemId,
            receivedQty: 100,
          },
        ],
      });

      expect(grn).toBeDefined();
      expect(grn.items[0].receivedQty).toBe(100);

      // Verify physical balance in warehouse
      const balance = await inventoryService.getStockBalance(tenantId, warehouseId, itemId);
      expect(balance.currentQty).toBe(100);
      expect(balance.currentValuationRate).toBe(25.0);
    });

    it('Step 5: Should perform 3-Way Match and generate Purchase Invoice', async () => {
      const invoice = await procurementService.createPurchaseInvoice(tenantId, {
        invoiceNumber: 'INV-SUP-99881',
        purchaseOrderId,
        invoiceDate: '2026-10-17T00:00:00.000Z',
        dueDate: '2026-11-17T00:00:00.000Z',
        items: [
          {
            itemId,
            billedQty: 100,
            unitPrice: 25.0,
          },
        ],
      });

      expect(invoice).toBeDefined();
      expect(invoice.totalAmount).toBe(2500.0);
    });

    it('Step 6: Should post balanced Journal Entry into General Ledger', async () => {
      // 1. Setup Fiscal Year & Accounts
      const fy = await accountingService.createFiscalYear(tenantId, {
        yearName: 'FY-2026-E2E',
        startDate: '2026-01-01T00:00:00.000Z',
        endDate: '2026-12-31T23:59:59.999Z',
      });

      const invAccount = await accountingService.createAccount(tenantId, {
        accountNumber: '1310-INV',
        accountName: 'Inventory Asset - Raw Materials',
        rootType: 'ASSET',
      });

      const apAccount = await accountingService.createAccount(tenantId, {
        accountNumber: '2110-AP',
        accountName: 'Accounts Payable - Trade Creditors',
        rootType: 'LIABILITY',
      });

      // 2. Post AP voucher (Debit Inventory, Credit AP)
      const je = await accountingService.createAndSubmitJournalEntry(tenantId, {
        voucherNo: 'JV-AP-2026-1001',
        postingDate: '2026-10-17T00:00:00.000Z',
        fiscalYearId: fy.id,
        userRemark: 'P2P Microchip PO-2026-1001 Settlement',
        lines: [
          {
            accountId: invAccount.id,
            debitAmount: 2500,
            creditAmount: 0,
            userRemark: 'Stock valuation asset capitalization',
          },
          {
            accountId: apAccount.id,
            debitAmount: 0,
            creditAmount: 2500,
            userRemark: 'Liability to Global Microchips',
          },
        ],
      });

      expect(je).toBeDefined();
      expect(je.status).toBe('SUBMITTED');
      expect(je.totalDebit).toBe(2500);
      expect(je.totalCredit).toBe(2500);

      // 3. Verify Trial Balance Equilibrium (Debit Sum == Credit Sum)
      const tb = await accountingService.getTrialBalance(tenantId, fy.id);
      expect(tb.isBalanced).toBe(true);
      expect(tb.totalDebits).toBe(2500);
      expect(tb.totalCredits).toBe(2500);
    });
  });

  // ==========================================================================
  // LIFECYCLE 2: ORDER-TO-CASH (O2C) & LAST-MILE LOGISTICS
  // ==========================================================================
  describe('Lifecycle 2: Order-to-Cash (O2C) & Last-Mile Logistics', () => {
    let customerId: string;
    let storeId: string;
    let cartId: string;
    let driverWalletId: string;
    let vehicleId: string;
    let driverId: string;
    let transportOrderId: string;
    let waypointId: string;
    let commercialItemId: string;

    it('Step 1: Should register customer and pricing rules', async () => {
      const uom = await catalogService.createUom(tenantId, { uomCode: 'PCS-E2E', uomName: 'Pieces' });
      const item = await catalogService.createItem(tenantId, {
        itemCode: 'LAPTOP-PRO-E2E',
        itemName: 'Developer Laptop Pro',
        defaultUomId: uom.id,
        standardRate: 1500.0,
      });
      commercialItemId = item.id;

      const customer = await salesService.createCustomer(tenantId, {
        customerCode: 'CUST-ENTERPRISE-01',
        customerName: 'Acme Retailers Corporation',
        creditLimit: 50000.0,
      });
      expect(customer).toBeDefined();
      customerId = customer.id;

      // Create Price List
      const priceList = await pricingService.createPriceList(tenantId, {
        priceListName: 'STANDARD-SELLING-E2E',
        currency: 'USD',
        isSelling: true,
      });
      expect(priceList).toBeDefined();

      // Set Custom Price in Price List: $1600.00
      await pricingService.setItemPrice(tenantId, {
        priceListId: priceList.id,
        itemId: commercialItemId,
        uomId: uom.id,
        rate: 1600.0,
      });

      // Calculate price
      const calc = await pricingService.calculatePriceAndTax(tenantId, {
        priceListId: priceList.id,
        itemId: commercialItemId,
        uomId: uom.id,
        quantity: 2,
        discountPercent: 10,
      });
      expect(calc.unitPrice).toBe(1600.0);
      expect(calc.netTaxableAmount).toBe(2880.0);
    });

    it('Step 2: Should create Storefront cart and checkout session', async () => {
      const store = await storefrontService.createStore(tenantId, {
        storeCode: 'STORE-FLAGSHIP',
        storeName: 'Enterprise Flagship Storefront',
        currency: 'USD',
      });
      storeId = store.id;

      const cart = await storefrontService.createCart(tenantId, {
        storeId,
      });
      cartId = cart.id;

      // Add item to cart
      const updatedCart = await storefrontService.addItemToCart(tenantId, cartId, {
        itemId: commercialItemId,
        sku: 'SKU-LAPTOP-01',
        title: 'Developer Laptop Pro',
        quantity: 2,
        unitPrice: 450.0,
      });

      expect(updatedCart.items.length).toBe(1);
      expect(updatedCart.subtotal).toBe(900.0);

      // Checkout cart
      const { session, salesOrder } = await storefrontService.checkoutCart(tenantId, cartId, {
        customerId,
        deliveryAddress: '100 Tech Blvd, San Francisco, CA 94105',
        paymentMethod: 'CREDIT_CARD',
      });

      expect(session).toBeDefined();
      expect(session.status).toBe('PAID');
      expect(salesOrder).toBeDefined();
    });

    it('Step 3: Should create Sales Order and emit sales.order_confirmed to Outbox', async () => {
      const so = await salesService.createSalesOrder(tenantId, {
        soNumber: 'SO-2026-5544',
        customerId,
        orderDate: '2026-10-17T00:00:00.000Z',
        items: [
          {
            itemId: commercialItemId,
            qty: 2,
            unitPrice: 450.0,
          },
        ],
      });

      expect(so).toBeDefined();
      expect(so.status).toBe('CONFIRMED');

      // Initialize WMS Facility & Bin for fulfillment
      await wmsService.createFacility(tenantId, {
        facilityCode: 'FAC-BAY-01',
        facilityName: 'San Francisco Bay Logistics Center',
      });

      const bin = await wmsService.createBin(tenantId, {
        rackId: 'RACK-A1',
        binCode: 'BIN-A1-04',
        xCoord: 10,
        yCoord: 20,
        zCoord: 1,
        maxWeightKg: 500,
        maxVolumeM3: 2.5,
      });

      // Enqueue sales.order_confirmed into Transactional Outbox
      const outboxRecord = await outboxService.enqueueEvent(
        tenantId,
        'sales.order_confirmed',
        'SalesOrder',
        so.id,
        {
          salesOrderId: so.id,
          warehouseId: 'WH-MAIN-CENTRAL',
          items: [
            {
              itemId: commercialItemId,
              qty: 2,
              binId: bin.id,
              unitWeightKg: 1.2,
              unitVolumeM3: 0.005,
            },
          ],
        },
      );

      expect(outboxRecord.status).toBe('PENDING');

      // Flush Outbox via Orchestrator
      const flush = await outboxService.processPendingEvents();
      expect(flush.processed).toBeGreaterThanOrEqual(1);

      // Verify consumer idempotency
      const processed = await outboxService.isEventProcessed('SalesFulfillmentConsumer', outboxRecord.id);
      expect(processed).toBe(true);
    });

    it('Step 4: Should dispatch Transportation order and execute ePOD delivery', async () => {
      // 1. Register driver wallet
      const wallet = await walletService.createWallet(tenantId, {
        ownerType: 'DRIVER',
        ownerId: 'DRV-ELITE-77',
        currency: 'USD',
      });
      driverWalletId = wallet.id;

      // 2. Register vehicle & driver
      const vehicle = await transportationService.createVehicle(tenantId, {
        plateNumber: 'CAL-TRK-9901',
        vehicleType: 'Sprinter Van',
        maxPayloadKg: 1500,
        maxCubicM: 12.0,
      });
      vehicleId = vehicle.id;

      const driver = await transportationService.createDriver(tenantId, {
        driverName: 'Marcus Vance',
        phone: '+1-555-0199',
        licenseNumber: 'DL-CAL-889911',
      });
      driverId = driver.id;

      // 3. Create Transport Order with waypoints
      const transportOrder = await transportationService.createTransportOrder(tenantId, {
        trackingNumber: 'TMS-2026-88001',
        scheduledPickupAt: '2026-10-17T08:00:00.000Z',
        waypoints: [
          { sequenceIndex: 0, waypointType: 'PICKUP', locationName: 'Distribution Hub', latitude: 37.7833, longitude: -122.4167 },
          { sequenceIndex: 1, waypointType: 'DROPOFF', locationName: 'Customer Office', latitude: 37.7749, longitude: -122.4194 },
        ],
      });
      transportOrderId = transportOrder.id;
      waypointId = transportOrder.waypoints[1].id;

      // 4. Assign driver
      await transportationService.assignDriver(
        tenantId,
        transportOrderId,
        driverId,
        vehicleId,
      );

      // Complete Stop 0
      transportOrder.waypoints[0].status = 'DEPARTED';

      // 5. Complete Delivery with ePOD within geofence
      const pod = await transportationService.completeDeliveryWithEpod(
        tenantId,
        transportOrderId,
        waypointId,
        {
          recipientName: 'Alice Recipient',
          signatureUrl: 'https://cdn.enterprise.com/sig1.png',
          deviceLatitude: 37.77492,
          deviceLongitude: -122.41942,
        },
      );
      expect(pod.recipientName).toBe('Alice Recipient');

      // 6. Enqueue transportation.order_delivered into Outbox
      const tmsEvent = await outboxService.enqueueEvent(
        tenantId,
        'transportation.order_delivered',
        'TransportOrder',
        transportOrderId,
        {
          transportOrderId,
          driverWalletId,
          payoutAmount: 65.0,
          currency: 'USD',
        },
      );

      // 7. Flush Outbox -> Driver Wallet Credit
      await outboxService.processPendingEvents();

      // 8. Verify wallet balance
      const updatedWallet = await walletService.getWallet(tenantId, driverWalletId);
      expect(updatedWallet.balance).toBe(65.0);
    });
  });

  // ==========================================================================
  // LIFECYCLE 3: MANUFACTURING & MATERIAL REQUIREMENTS PLANNING (MRP)
  // ==========================================================================
  describe('Lifecycle 3: Manufacturing & Material Requirements Planning (MRP)', () => {
    let bomId: string;
    let workOrderId: string;
    let rawWhId: string;
    let fgWhId: string;
    let rawItemId: string;
    let fgItemId: string;

    it('Step 1: Should define production workstation and multi-level BOM with scrap factor', async () => {
      const uom = await catalogService.createUom(tenantId, { uomCode: 'PCS-MFG', uomName: 'Pieces' });
      const raw = await catalogService.createItem(tenantId, {
        itemCode: 'RAW-ALUMINUM-BAR',
        itemName: 'Extruded Aluminum Bar',
        defaultUomId: uom.id,
        isStockItem: true,
        standardRate: 25.0,
      });
      rawItemId = raw.id;

      const fg = await catalogService.createItem(tenantId, {
        itemCode: 'FG-BIKE-FRAME',
        itemName: 'Aluminum Aero Bike Frame',
        defaultUomId: uom.id,
        isStockItem: true,
        standardRate: 80.0,
      });
      fgItemId = fg.id;

      const rawWh = await inventoryService.createWarehouse(tenantId, {
        warehouseCode: 'WH-RAW-MFG',
        warehouseName: 'Raw Materials Stores',
      });
      rawWhId = rawWh.id;

      const fgWh = await inventoryService.createWarehouse(tenantId, {
        warehouseCode: 'WH-FG-MFG',
        warehouseName: 'Finished Goods Warehouse',
      });
      fgWhId = fgWh.id;

      // Seed 50 units raw materials
      await inventoryService.postStockEntry(tenantId, {
        itemId: rawItemId,
        warehouseId: rawWhId,
        voucherType: 'RECEIPT',
        voucherNo: 'INIT-RAW-STOCK',
        actualQty: 50,
        incomingRate: 25.0,
      });

      // Define BOM with raw materials: 2 bars per frame + 10% scrap factor ($55 total cost)
      const bom = await manufacturingService.createBom(tenantId, {
        bomNumber: 'BOM-FRAME-V1',
        itemId: fgItemId,
        items: [
          {
            itemId: rawItemId,
            qtyPerUnit: 2,
            scrapPercentage: 10,
            costRate: 25.0,
          },
        ],
      });

      expect(bom).toBeDefined();
      expect(bom.bomNumber).toBe('BOM-FRAME-V1');
      expect(bom.totalCost).toBe(55.0);
      bomId = bom.id;
    });

    it('Step 2: Should issue Work Order for production batch', async () => {
      const wo = await manufacturingService.createWorkOrder(tenantId, {
        workOrderNumber: 'WO-2026-001',
        bomId,
        qtyToProduce: 10,
        sourceWarehouseId: rawWhId,
        targetWarehouseId: fgWhId,
      });

      expect(wo).toBeDefined();
      expect(wo.status).toBe('SUBMITTED');
      workOrderId = wo.id;
    });

    it('Step 3: Should complete Work Order and yield finished assembly into inventory', async () => {
      const completed = await manufacturingService.completeWorkOrder(tenantId, workOrderId);
      expect(completed).toBeDefined();
      expect(completed.status).toBe('COMPLETED');
      expect(completed.producedQty).toBe(10);

      // Verify raw materials deducted: 50 - 22 = 28 remaining
      const rawBalance = await inventoryService.getStockBalance(tenantId, rawWhId, rawItemId);
      expect(rawBalance.currentQty).toBe(28);

      // Verify finished goods deposited: 10 in finished warehouse
      const fgBalance = await inventoryService.getStockBalance(tenantId, fgWhId, fgItemId);
      expect(fgBalance.currentQty).toBe(10);
      expect(fgBalance.currentValuationRate).toBe(55.0);
    });
  });

  // ==========================================================================
  // LIFECYCLE 4: HIRE-TO-PAY (H2P) & STATUTORY PAYROLL SETTLEMENT
  // ==========================================================================
  describe('Lifecycle 4: Hire-to-Pay (H2P) & Statutory Payroll Settlement', () => {
    let departmentId: string;
    let employeeId: string;
    let leaveTypeId: string;
    let payrollEntryId: string;

    it('Step 1: Should onboard employee with department and shift assignment', async () => {
      const dept = await hrService.createDepartment(tenantId, {
        departmentName: 'Software Engineering',
      });
      departmentId = dept.id;

      const employee = await hrService.createEmployee(tenantId, {
        employeeNumber: 'EMP-2026-0042',
        firstName: 'Grace',
        lastName: 'Hopper',
        email: 'grace.hopper@enterprise.com',
        departmentId,
        designation: 'Staff Compiler Architect',
        employmentType: 'FULL_TIME',
        joiningDate: '2026-01-15',
        baseSalary: 12000,
      });

      expect(employee).toBeDefined();
      expect(employee.employeeNumber).toBe('EMP-2026-0042');
      employeeId = employee.id;

      // Assign Shift
      const shift = await hrService.createShift(tenantId, {
        shiftName: 'Standard Core Hours',
        startTime: '09:00',
        endTime: '17:00',
        gracePeriodMinutes: 15,
      });
      expect(shift).toBeDefined();
    });

    it('Step 2: Should record biometric attendance with overtime / late calculation', async () => {
      const inTime = new Date();
      inTime.setHours(9, 5, 0, 0);

      const attendance = await hrService.recordAttendance(tenantId, {
        employeeId,
        attendanceDate: '2026-10-17',
        status: 'PRESENT',
        inTime: inTime.toISOString(),
      });

      expect(attendance).toBeDefined();
      expect(attendance.status).toBe('PRESENT');
      expect(attendance.lateMinutes).toBe(0);
    });

    it('Step 3: Should allocate annual leave, submit application, and approve', async () => {
      const leaveType = await hrService.createLeaveType(tenantId, {
        leaveTypeName: 'Paid Annual Vacation',
        isUnpaid: false,
        maxDaysPerYear: 24,
      });
      leaveTypeId = leaveType.id;

      // Allocate 24 days
      const allocation = await hrService.allocateLeave(tenantId, {
        employeeId,
        leaveTypeId,
        year: 2026,
        totalDays: 24,
      });
      expect(allocation.totalDays).toBe(24);

      // Apply for 2 days leave
      const application = await hrService.applyLeave(tenantId, {
        employeeId,
        leaveTypeId,
        startDate: '2026-10-24',
        endDate: '2026-10-25',
        totalDays: 2,
        reason: 'Conference attendance & vacation',
      });
      expect(application.status).toBe('PENDING');

      // Approve leave
      const approved = await hrService.approveLeave(tenantId, application.id, 'MGR-001');
      expect(approved.status).toBe('APPROVED');
    });

    it('Step 4: Should configure salary structure, process payroll, and post GL journal via Outbox', async () => {
      // 1. Set Salary Structure
      const structure = await hrService.setSalaryStructure(tenantId, {
        employeeId,
        baseSalary: 12000.0,
        currency: 'USD',
        allowances: [{ componentName: 'Housing Allowance', amount: 2000.0 }],
        deductions: [{ componentName: 'Medical Insurance', amount: 500.0 }],
      });
      expect(structure).toBeDefined();
      expect(structure.baseSalary).toBe(12000.0);

      // 2. Process Monthly Payroll
      const payrollRun = await hrService.processPayroll(tenantId, {
        periodStart: '2026-10-01',
        periodEnd: '2026-10-31',
        currency: 'USD',
      });

      expect(payrollRun.payrollEntry).toBeDefined();
      expect(payrollRun.salarySlips.length).toBeGreaterThanOrEqual(1);
      payrollEntryId = payrollRun.payrollEntry.id;

      const slip = payrollRun.salarySlips.find((s) => s.employeeId === employeeId);
      expect(slip).toBeDefined();
      expect(slip?.grossPay).toBe(14000.0); // 12000 base + 2000 housing
      expect(slip?.netPay).toBe(13500.0);   // 14000 gross - 500 medical = 13500

      // 3. Enqueue payroll.entry_submitted into Outbox
      const payrollEvent = await outboxService.enqueueEvent(
        tenantId,
        'payroll.entry_submitted',
        'PayrollEntry',
        payrollEntryId,
        {
          payrollEntryId,
          totalGross: payrollRun.payrollEntry.totalGross,
          totalNet: payrollRun.payrollEntry.totalNet,
        },
      );
      expect(payrollEvent.status).toBe('PENDING');

      // 4. Flush Outbox -> Cross-Module Orchestration creates General Ledger Journal Voucher
      const flush = await outboxService.processPendingEvents();
      expect(flush.processed).toBeGreaterThanOrEqual(1);

      // 5. Verify consumer idempotency
      const processed = await outboxService.isEventProcessed('PayrollGlConsumer', payrollEvent.id);
      expect(processed).toBe(true);
    });
  });

  // ==========================================================================
  // LIFECYCLE 5: SUBCONTRACTING & OUTSIDE JOB-WORK PROCESSING
  // ==========================================================================
  describe('Lifecycle 5: Subcontracting & Outside Job-Work Processing', () => {
    let scoId: string;
    let rawWhId: string;
    let vendorWhId: string;
    let fgWhId: string;
    let rawItemId: string;
    let finishedItemId: string;

    it('Step 1: Should setup subcontracting warehouses and items', async () => {
      const uom = await catalogService.createUom(tenantId, { uomCode: 'PCS-SUB', uomName: 'Pieces' });
      const raw = await catalogService.createItem(tenantId, {
        itemCode: 'RAW-TITANIUM-INGOT',
        itemName: 'Titanium Aerospace Ingot',
        defaultUomId: uom.id,
        isStockItem: true,
        standardRate: 50.0,
      });
      rawItemId = raw.id;

      const fg = await catalogService.createItem(tenantId, {
        itemCode: 'FG-TURBINE-BLADE',
        itemName: 'Machined Turbine Blade',
        defaultUomId: uom.id,
        isStockItem: true,
        standardRate: 150.0,
      });
      finishedItemId = fg.id;

      const rawWh = await inventoryService.createWarehouse(tenantId, {
        warehouseCode: 'WH-INTERNAL-RAW',
        warehouseName: 'Internal Raw Stores',
      });
      rawWhId = rawWh.id;

      const vendorWh = await inventoryService.createWarehouse(tenantId, {
        warehouseCode: 'WH-VENDOR-TRANSIT',
        warehouseName: 'Outsourced Vendor Transit Stores',
      });
      vendorWhId = vendorWh.id;

      const fgWh = await inventoryService.createWarehouse(tenantId, {
        warehouseCode: 'WH-FINISHED-STORES',
        warehouseName: 'Aerospace Finished Stores',
      });
      fgWhId = fgWh.id;

      // Seed 20 ingots in internal raw stores
      await inventoryService.postStockEntry(tenantId, {
        itemId: rawItemId,
        warehouseId: rawWhId,
        voucherType: 'RECEIPT',
        voucherNo: 'INIT-TITANIUM',
        actualQty: 20,
        incomingRate: 50.0,
      });

      const supplier = await procurementService.createSupplier(tenantId, {
        supplierCode: 'SUP-AERO-PRECISION',
        supplierName: 'Aero Precision Machining Corp',
      });

      // Issue Subcontracting Order (SCO) for 10 blades @ $30.00 service fee per unit
      // Requires: 2 ingots per blade = 20 ingots @ $50.00 = $1000 raw material
      // Total service amount = 10 * $30 = $300
      // Composite unit valuation = ($1000 + $300) / 10 = $130.00/unit
      const order = await subcontractingService.createOrder(tenantId, {
        scoNumber: 'SCO-2026-AERO-01',
        supplierId: supplier.id,
        finishedItemId,
        bomId: 'bom_turbine_blade_v1',
        qtyToProduce: 10,
        serviceRate: 30.0,
        sourceWarehouseId: rawWhId,
        vendorWarehouseId: vendorWhId,
        targetWarehouseId: fgWhId,
        suppliedItems: [
          {
            rawItemId,
            requiredQty: 20,
            unitCost: 50.0,
          },
        ],
      });

      expect(order).toBeDefined();
      expect(order.status).toBe('SUBMITTED');
      expect(order.totalServiceAmount).toBe(300.0);
      scoId = order.id;
    });

    it('Step 2: Should transfer raw materials to vendor transit warehouse', async () => {
      const transferred = await subcontractingService.transferMaterials(tenantId, scoId, {
        rawItemId,
        transferQty: 20,
      });

      expect(transferred.status).toBe('IN_PROGRESS');
      expect(transferred.suppliedItems[0].dispatchedQty).toBe(20);

      // Verify vendor warehouse balance has 20 ingots
      const vendorBal = await inventoryService.getStockBalance(tenantId, vendorWhId, rawItemId);
      expect(vendorBal.currentQty).toBe(20);

      // Internal warehouse balance has 0 remaining
      const internalBal = await inventoryService.getStockBalance(tenantId, rawWhId, rawItemId);
      expect(internalBal.currentQty).toBe(0);
    });

    it('Step 3: Should receive finished blades, consume vendor raw materials, and apply composite valuation', async () => {
      const receipt = await subcontractingService.receiveGoods(tenantId, scoId, {
        scrNumber: 'SCR-2026-AERO-01',
        receivedQty: 10,
        rejectedQty: 0,
      });

      expect(receipt).toBeDefined();
      expect(receipt.status).toBe('COMPLETED');
      expect(receipt.rawMaterialCost).toBe(1000.0);
      expect(receipt.serviceCost).toBe(300.0);
      expect(receipt.totalValuationCost).toBe(1300.0);

      // Verify vendor raw materials consumed (20 - 20 = 0)
      const vendorBal = await inventoryService.getStockBalance(tenantId, vendorWhId, rawItemId);
      expect(vendorBal.currentQty).toBe(0);

      // Verify finished goods deposited with composite unit valuation ($1300 / 10 = $130.00/unit)
      const fgBal = await inventoryService.getStockBalance(tenantId, fgWhId, finishedItemId);
      expect(fgBal.currentQty).toBe(10);
      expect(fgBal.currentValuationRate).toBe(130.0);

      // Flush Outbox to process subcontracting.receipt_confirmed
      const flush = await outboxService.processPendingEvents();
      expect(flush.processed).toBeGreaterThanOrEqual(1);
    });
  });


  // ==========================================================================
  // LIFECYCLE 6: BANK RECONCILIATION & AUTOMATED FINANCIAL REPORTING
  // ==========================================================================
  describe('Lifecycle 6: Bank Reconciliation & Automated Financial Statements', () => {
    let bankAccountId: string;
    let statementId: string;
    let glCashAccountId: string;
    const fyId = 'FY-2026-E2E';

    it('Step 1: Should onboard corporate bank account linked to General Ledger', async () => {
      const glAcc = await accountingService.createAccount(tenantId, {
        accountNumber: '1120-BNK-E2E',
        accountName: 'Corporate Checking Account',
        rootType: 'ASSET',
      });
      glCashAccountId = glAcc.id;

      const bankAccount = await bankingService.createBankAccount(tenantId, {
        accountName: 'Primary Treasury Checking',
        bankName: 'Silicon Valley Commercial Bank',
        accountNumber: 'US-CHECKING-994411',
        glAccountId: glCashAccountId,
        currency: 'USD',
      });

      expect(bankAccount).toBeDefined();
      expect(bankAccount.id).toBeDefined();
      bankAccountId = bankAccount.id;
    });

    it('Step 2: Should ingest bank statement feed and update account ledger balance', async () => {
      const statement = await bankingService.importStatement(tenantId, {
        bankAccountId,
        statementDate: '2026-10-17',
        openingBalance: 25000,
        closingBalance: 28500,
        lines: [
          {
            transactionDate: '2026-10-15',
            referenceNumber: 'JV-AP-2026-1001',
            description: 'Vendor Wire Settlement',
            amount: -2500,
          },
          {
            transactionDate: '2026-10-16',
            referenceNumber: 'SO-2026-5544',
            description: 'Customer Card Deposit',
            amount: 6000,
          },
        ],
      });

      expect(statement).toBeDefined();
      expect(statement.status).toBe('IMPORTED');
      expect(statement.lines.length).toBe(2);
      statementId = statement.id;

      const account = await bankingService.getAccount(tenantId, bankAccountId);
      expect(account.currentBalance).toBe(28500);
    });

    it('Step 3: Should execute automated bank reconciliation matching and emit outbox event', async () => {
      const recon = await bankingService.reconcileStatement(tenantId, statementId);

      expect(recon.reconciledCount).toBe(2);
      expect(recon.remainingUnmatched).toBe(0);
      expect(recon.statement.status).toBe('RECONCILED');

      // Flush Outbox to process banking.statement_reconciled
      const flush = await outboxService.processPendingEvents();
      expect(flush.processed).toBeGreaterThanOrEqual(1);
    });

    it('Step 4: Should compile real-time Profit & Loss and balanced Balance Sheet from General Ledger', async () => {
      // 1. Generate P&L
      const pnl = await bankingService.getProfitAndLoss(tenantId, fyId);
      expect(pnl).toBeDefined();
      expect(pnl.fiscalYearId).toBe(fyId);
      expect(typeof pnl.netProfit).toBe('number');

      // 2. Generate Balance Sheet
      const bs = await bankingService.getBalanceSheet(tenantId, fyId);
      expect(bs).toBeDefined();
      expect(bs.fiscalYearId).toBe(fyId);
      expect(bs.isBalanced).toBe(true);
      expect(bs.totalAssets).toBeGreaterThanOrEqual(0);
    });
  });


  // ==========================================================================
  // LIFECYCLE 7: SUBSCRIPTIONS, PRORATED UPGRADES & RECURRING BILLING
  // ==========================================================================
  describe('Lifecycle 7: Subscriptions, Prorated Upgrades & Recurring Billing Run', () => {
    let starterPlanId: string;
    let proPlanId: string;
    let subscriptionId: string;
    let recurringInvoiceId: string;

    it('Step 1: Should configure Starter & Pro subscription plans with trial windows', async () => {
      const runSuffix = Date.now();
      const starter = await subscriptionService.createPlan(tenantId, {
        planCode: `E2E_STARTER_${runSuffix}`,
        name: 'E2E Starter Monthly',
        billingInterval: 'MONTHLY',
        intervalCount: 1,
        currency: 'USD',
        amount: 29.0,
        trialPeriodDays: 7,
      });

      expect(starter).toBeDefined();
      expect(starter.id).toBeDefined();
      expect(starter.amount).toBe(29.0);
      expect(starter.trial_period_days).toBe(7);
      starterPlanId = starter.id;

      const pro = await subscriptionService.createPlan(tenantId, {
        planCode: `E2E_PRO_${runSuffix}`,
        name: 'E2E Professional Monthly',
        billingInterval: 'MONTHLY',
        intervalCount: 1,
        currency: 'USD',
        amount: 99.0,
        trialPeriodDays: 0,
      });

      expect(pro).toBeDefined();
      expect(pro.id).toBeDefined();
      expect(pro.amount).toBe(99.0);
      proPlanId = pro.id;
    });

    it('Step 2: Should onboard customer into Starter Plan in TRIALING status', async () => {
      const sub = await subscriptionService.createSubscription(tenantId, {
        customerId: 'cust_e2e_saas_enterprise',
        planId: starterPlanId,
        quantity: 1,
      });

      expect(sub).toBeDefined();
      expect(sub.id).toBeDefined();
      expect(sub.status).toBe('TRIALING');
      expect(sub.trial_end).toBeDefined();
      subscriptionId = sub.id;

      // Flush Outbox to process subscription.created
      const flush = await outboxService.processPendingEvents();
      expect(flush.processed).toBeGreaterThanOrEqual(1);
    });

    it('Step 3: Should execute mid-cycle plan upgrade with mathematical proration calculation', async () => {
      const upgrade = await subscriptionService.upgradeSubscription(tenantId, subscriptionId, {
        newPlanId: proPlanId,
        prorate: true,
      });

      expect(upgrade).toBeDefined();
      expect(upgrade.subscription.plan_id).toBe(proPlanId);
      expect(upgrade.proration.oldPlanAmount).toBe(29.0);
      expect(upgrade.proration.newPlanAmount).toBe(99.0);
      expect(typeof upgrade.proration.proratedNetDue).toBe('number');

      // Flush Outbox for subscription.upgraded
      const flush = await outboxService.processPendingEvents();
      expect(flush.processed).toBeGreaterThanOrEqual(1);
    });

    it('Step 4: Should execute recurring billing batch run generating invoice and rolling cycle', async () => {
      // Simulate cycle expiration by passing future asOfDate
      const futureCutoff = new Date();
      futureCutoff.setMonth(futureCutoff.getMonth() + 2);

      const billingRun = await subscriptionService.processBillingRun(tenantId, futureCutoff);

      expect(billingRun.processedCount).toBeGreaterThanOrEqual(1);
      const subInvoice = billingRun.invoices.find(i => i.subscription_id === subscriptionId);
      expect(subInvoice).toBeDefined();
      expect(subInvoice!.total_amount).toBe(99.0);
      expect(subInvoice!.status).toBe('PAID');
      recurringInvoiceId = subInvoice!.id;

      const updatedSub = await subscriptionService.getSubscription(tenantId, subscriptionId);
      expect(updatedSub.status).toBe('ACTIVE');

      // Flush Outbox for subscription.invoice_generated
      const flush = await outboxService.processPendingEvents();
      expect(flush.processed).toBeGreaterThanOrEqual(1);
    });

    it('Step 5: Should trigger dunning retry backoff on payment failure and transition status', async () => {
      const dunning = await subscriptionService.handlePaymentFailure(tenantId, recurringInvoiceId, {
        failureReason: 'Insufficient customer corporate card funds',
      });

      expect(dunning).toBeDefined();
      expect(dunning.attemptCount).toBe(2);
      expect(dunning.subscriptionStatus).toBe('PAST_DUE');
      expect(dunning.nextRetryAt).toBeDefined();

      const sub = await subscriptionService.getSubscription(tenantId, subscriptionId);
      expect(sub.status).toBe('PAST_DUE');

      // Flush Outbox for subscription.payment_retried
      const flush = await outboxService.processPendingEvents();
      expect(flush.processed).toBeGreaterThanOrEqual(1);
    });
  });

});
