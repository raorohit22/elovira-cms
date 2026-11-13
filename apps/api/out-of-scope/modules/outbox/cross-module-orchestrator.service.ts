import { Injectable, Logger, OnModuleInit, Optional } from '@nestjs/common';
import { EventBusService, PlatformEvent } from '../events/event-bus.service';
import { OutboxService } from './outbox.service';
import { SalesService } from '../sales/sales.service';
import { WmsService } from '../wms/wms.service';
import { InventoryService } from '../inventory/inventory.service';
import { WalletService } from '../wallet/wallet.service';
import { AccountingService } from '../accounting/accounting.service';

@Injectable()
export class CrossModuleOrchestratorService implements OnModuleInit {
  private readonly logger = new Logger(CrossModuleOrchestratorService.name);

  constructor(
    private readonly eventBus: EventBusService,
    private readonly outboxService: OutboxService,
    @Optional() private readonly salesService?: SalesService,
    @Optional() private readonly wmsService?: WmsService,
    @Optional() private readonly inventoryService?: InventoryService,
    @Optional() private readonly walletService?: WalletService,
    @Optional() private readonly accountingService?: AccountingService,
  ) {}

  onModuleInit() {
    this.registerEventSubscriptions();
  }

  private registerEventSubscriptions() {
    // ------------------------------------------------------------------------
    // Workflow 1: Sales Order Confirmed -> WMS Pick List & Inventory Allocation
    // ------------------------------------------------------------------------
    this.eventBus.subscribe('sales.order_confirmed', async (event: PlatformEvent<any>) => {
      const consumerName = 'SalesFulfillmentConsumer';
      const eventId = event.payload?._outboxEventId || event.id;
      if (await this.outboxService.isEventProcessed(consumerName, eventId)) {
        return; // Idempotent skip
      }

      this.logger.log(`[Orchestrator] Handling sales.order_confirmed for SO: ${event.payload.salesOrderId}`);

      // 1. Check/Verify Stock in Inventory
      if (this.inventoryService && event.payload.items) {
        for (const item of event.payload.items) {
          try {
            await this.inventoryService.getStockBalance(
              event.tenantId,
              event.payload.warehouseId || 'wh_default',
              item.itemId,
            );
          } catch (err) {
            this.logger.warn(`[Orchestrator] Stock check skipped/failed: ${(err as Error).message}`);
          }
        }
      }

      // 2. Reserve WMS Bin Inventory for Fulfillment
      if (this.wmsService && event.payload.items) {
        for (const item of event.payload.items) {
          try {
            await this.wmsService.reserveBinInventory(event.tenantId, {
              binId: item.binId || 'bin_rack_01',
              itemId: item.itemId,
              reservedQty: item.qty,
              unitWeightKg: item.unitWeightKg || 1.0,
              unitVolumeM3: item.unitVolumeM3 || 0.01,
              orderId: event.payload.salesOrderId,
            });
          } catch (err) {
            this.logger.warn(`[Orchestrator] WMS reservation skipped/failed: ${(err as Error).message}`);
          }
        }
      }

      await this.outboxService.markEventProcessed(consumerName, eventId, event.tenantId);
    });

    // ------------------------------------------------------------------------
    // Workflow 2: Delivery Completed -> Driver Wallet Payout Credit
    // ------------------------------------------------------------------------
    this.eventBus.subscribe('transportation.order_delivered', async (event: PlatformEvent<any>) => {
      const consumerName = 'TransportationPayoutConsumer';
      const eventId = event.payload?._outboxEventId || event.id;
      if (await this.outboxService.isEventProcessed(consumerName, eventId)) {
        return;
      }

      this.logger.log(`[Orchestrator] Handling transportation.order_delivered for Order: ${event.payload.transportOrderId}`);

      if (this.walletService && event.payload.driverWalletId && event.payload.payoutAmount) {
        try {
          await this.walletService.executeTransaction(event.tenantId, event.payload.driverWalletId, {
            transactionType: 'CREDIT',
            amount: event.payload.payoutAmount,
            referenceType: 'TRANSPORT_ORDER',
            referenceId: event.payload.transportOrderId,
            idempotencyKey: `pay_tms_${event.payload.transportOrderId}`,
          });
        } catch (err) {
          this.logger.warn(`[Orchestrator] Driver payout deposit failed: ${(err as Error).message}`);
        }
      }

      await this.outboxService.markEventProcessed(consumerName, eventId, event.tenantId);
    });

    // ------------------------------------------------------------------------
    // Workflow 3: Monthly Payroll Submitted -> General Ledger Balanced Posting
    // ------------------------------------------------------------------------
    this.eventBus.subscribe('payroll.entry_submitted', async (event: PlatformEvent<any>) => {
      const consumerName = 'PayrollGlConsumer';
      const eventId = event.payload?._outboxEventId || event.id;
      if (await this.outboxService.isEventProcessed(consumerName, eventId)) {
        return;
      }

      this.logger.log(`[Orchestrator] Handling payroll.entry_submitted for Payroll Entry: ${event.payload.payrollEntryId}`);

      if (this.accountingService && event.payload.totalGross && event.payload.totalNet) {
        try {
          const deductions = Math.round((event.payload.totalGross - event.payload.totalNet) * 100) / 100;
          await this.accountingService.createAndSubmitJournalEntry(event.tenantId, {
            voucherNo: `JV-PAY-${event.payload.payrollEntryId}`,
            postingDate: new Date().toISOString().split('T')[0],
            fiscalYearId: event.payload.fiscalYearId || 'FY-2026',
            userRemark: `Payroll Settlement Batch ${event.payload.payrollEntryId}`,
            lines: [
              {
                accountId: 'acc_salary_expense',
                debitAmount: event.payload.totalGross,
                creditAmount: 0,
                userRemark: 'Gross Salaries & Wages',
              },
              {
                accountId: 'acc_payroll_payable',
                debitAmount: 0,
                creditAmount: event.payload.totalNet,
                userRemark: 'Net Salary Payable',
              },
              {
                accountId: 'acc_tax_withholding',
                debitAmount: 0,
                creditAmount: deductions,
                userRemark: 'Statutory Payroll Deductions',
              },
            ],
          });
        } catch (err) {
          this.logger.warn(`[Orchestrator] Payroll GL journal entry skipped/failed: ${(err as Error).message}`);
        }
      }

      await this.outboxService.markEventProcessed(consumerName, eventId, event.tenantId);
    });
  }
}
