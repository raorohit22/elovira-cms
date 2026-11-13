import { Test, TestingModule } from '@nestjs/testing';
import { OutboxService } from './outbox.service';
import { EventBusService } from '../events/event-bus.service';
import { CrossModuleOrchestratorService } from './cross-module-orchestrator.service';
import { WmsService } from '../wms/wms.service';
import { InventoryService } from '../inventory/inventory.service';
import { WalletService } from '../wallet/wallet.service';
import { AccountingService } from '../accounting/accounting.service';

describe('OutboxService & CrossModuleOrchestrator (ADR-BM-04)', () => {
  let outboxService: OutboxService;
  let eventBus: EventBusService;
  let orchestrator: CrossModuleOrchestratorService;
  let mockWmsService: any;
  let mockInventoryService: any;
  let mockWalletService: any;
  let mockAccountingService: any;

  const tenantId = 'tenant_outbox_test';

  beforeEach(async () => {
    mockWmsService = {
      reserveBinInventory: jest.fn().mockResolvedValue({ id: 'res_01', reservedQty: 2 }),
    };

    mockInventoryService = {
      getStockBalance: jest.fn().mockResolvedValue({ balanceQty: 100 }),
    };

    mockWalletService = {
      executeTransaction: jest.fn().mockResolvedValue({ id: 'txn_01', balance: 150 }),
    };

    mockAccountingService = {
      createAndSubmitJournalEntry: jest.fn().mockResolvedValue({ id: 'je_01', status: 'SUBMITTED' }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EventBusService,
        OutboxService,
        CrossModuleOrchestratorService,
        { provide: WmsService, useValue: mockWmsService },
        { provide: InventoryService, useValue: mockInventoryService },
        { provide: WalletService, useValue: mockWalletService },
        { provide: AccountingService, useValue: mockAccountingService },
      ],
    }).compile();

    outboxService = module.get<OutboxService>(OutboxService);
    eventBus = module.get<EventBusService>(EventBusService);
    orchestrator = module.get<CrossModuleOrchestratorService>(CrossModuleOrchestratorService);

    // Initialize subscriptions
    orchestrator.onModuleInit();
  });

  it('should be defined', () => {
    expect(outboxService).toBeDefined();
    expect(orchestrator).toBeDefined();
  });

  describe('Transactional Outbox Enqueue & Flush', () => {
    it('should enqueue events as PENDING and transition to PUBLISHED after flush', async () => {
      const event = await outboxService.enqueueEvent(
        tenantId,
        'order.created',
        'SalesOrder',
        'so_123',
        { amount: 500 },
      );

      expect(event.id).toBeDefined();
      expect(event.status).toBe('PENDING');

      const flushResult = await outboxService.processPendingEvents();
      expect(flushResult.processed).toBe(1);
      expect(flushResult.failed).toBe(0);

      const metrics = await outboxService.getMetrics(tenantId);
      expect(metrics.publishedCount).toBe(1);
      expect(metrics.pendingCount).toBe(0);
    });
  });

  describe('Cross-Module Business Process Orchestration', () => {
    it('should orchestrate sales.order_confirmed to WMS bin reservation and inventory balance check', async () => {
      // Enqueue sales.order_confirmed event
      await outboxService.enqueueEvent(
        tenantId,
        'sales.order_confirmed',
        'SalesOrder',
        'so_999',
        {
          salesOrderId: 'so_999',
          warehouseId: 'wh_main',
          items: [{ itemId: 'item_laptop', qty: 2 }],
        },
      );

      // Process outbox
      await outboxService.processPendingEvents();

      // Verify WMS reservation was called
      expect(mockWmsService.reserveBinInventory).toHaveBeenCalledWith(
        tenantId,
        expect.objectContaining({ itemId: 'item_laptop', reservedQty: 2, orderId: 'so_999' }),
      );

      // Verify Inventory was checked
      expect(mockInventoryService.getStockBalance).toHaveBeenCalledWith(
        tenantId,
        'wh_main',
        'item_laptop',
      );
    });

    it('should orchestrate transportation.order_delivered to driver wallet payout', async () => {
      await outboxService.enqueueEvent(
        tenantId,
        'transportation.order_delivered',
        'TransportOrder',
        'tms_888',
        {
          transportOrderId: 'tms_888',
          driverWalletId: 'wal_driver_01',
          payoutAmount: 45.5,
          currency: 'USD',
        },
      );

      await outboxService.processPendingEvents();

      expect(mockWalletService.executeTransaction).toHaveBeenCalledWith(
        tenantId,
        'wal_driver_01',
        expect.objectContaining({
          transactionType: 'CREDIT',
          amount: 45.5,
          referenceId: 'tms_888',
        }),
      );
    });

    it('should orchestrate payroll.entry_submitted to General Ledger journal posting', async () => {
      await outboxService.enqueueEvent(
        tenantId,
        'payroll.entry_submitted',
        'PayrollEntry',
        'pay_777',
        {
          payrollEntryId: 'pay_777',
          totalGross: 50000,
          totalNet: 42000,
        },
      );

      await outboxService.processPendingEvents();

      expect(mockAccountingService.createAndSubmitJournalEntry).toHaveBeenCalledWith(
        tenantId,
        expect.objectContaining({
          voucherNo: 'JV-PAY-pay_777',
          lines: expect.arrayContaining([
            expect.objectContaining({ accountId: 'acc_salary_expense', debitAmount: 50000, creditAmount: 0 }),
            expect.objectContaining({ accountId: 'acc_payroll_payable', debitAmount: 0, creditAmount: 42000 }),
            expect.objectContaining({ accountId: 'acc_tax_withholding', debitAmount: 0, creditAmount: 8000 }),
          ]),
        }),
      );
    });
  });

  describe('Consumer Idempotency Protection', () => {
    it('should prevent duplicate processing of the same event by the same consumer', async () => {
      const eventId = 'evt_unique_123';
      const consumer = 'WmsConsumer';

      expect(await outboxService.isEventProcessed(consumer, eventId)).toBe(false);

      await outboxService.markEventProcessed(consumer, eventId, tenantId);
      expect(await outboxService.isEventProcessed(consumer, eventId)).toBe(true);
    });
  });
});
