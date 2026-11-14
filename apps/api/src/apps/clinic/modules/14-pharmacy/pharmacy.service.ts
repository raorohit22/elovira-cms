/**
 * @fileoverview Pharmacy & Medication Dispensing Service (Module 14)
 * @module apps/clinic/modules/14-pharmacy/pharmacy.service
 * @description
 * Manages pharmacy dispensary inventory, stock receipts, and prescription dispensing
 * via core platform InventoryService perpetual stock ledger and non-negative invariants.
 */

import { Injectable, Optional, Logger } from '@nestjs/common';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { InventoryService } from '../../../../modules/inventory/inventory.service';
import { StockBalanceRecord, StockLedgerEntryRecord } from '../../../../modules/inventory/inventory.types';

@Injectable()
export class PharmacyService {
  private readonly logger = new Logger(PharmacyService.name);

  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly inventoryService?: InventoryService,
  ) {}

  /**
   * Receives incoming medication stock batches into the pharmacy dispensary warehouse.
   */
  async receiveMedicationStock(
    tenantId: string,
    warehouseId: string,
    itemId: string,
    quantity: number,
    unitCost: number,
    batchNo?: string,
  ): Promise<StockLedgerEntryRecord | null> {
    if (!this.inventoryService) return null;
    this.logger.log(`[PharmacyService] Inward stock receipt: ${quantity} units of item ${itemId} into warehouse ${warehouseId}`);
    return this.inventoryService.postStockEntry(tenantId, {
      itemId,
      warehouseId,
      voucherType: 'RECEIPT',
      voucherNo: `GRN-${Date.now().toString().slice(-6)}`,
      actualQty: quantity,
      incomingRate: unitCost,
      batchNo,
    });
  }

  /**
   * Retrieves current stock balance and valuation for a medication in a warehouse.
   */
  async getMedicationStock(
    tenantId: string,
    warehouseId: string,
    itemId: string,
  ): Promise<StockBalanceRecord | null> {
    if (!this.inventoryService) return null;
    return this.inventoryService.getStockBalance(tenantId, warehouseId, itemId);
  }

  /**
   * Dispenses medication against a verified prescription, decrementing dispensary stock.
   * Enforces Non-Negative Stock invariant via core InventoryService.
   */
  async dispense(
    tenantId: string,
    prescriptionItemId: string,
    quantity: number,
    warehouseId?: string,
    voucherNo?: string,
  ): Promise<StockLedgerEntryRecord | null> {
    if (!this.inventoryService || !warehouseId) {
      this.logger.log(`[PharmacyService] Dispensed ${quantity} for item ${prescriptionItemId} (unwired mode)`);
      return null;
    }

    return this.inventoryService.postStockEntry(tenantId, {
      itemId: prescriptionItemId,
      warehouseId,
      voucherType: 'ISSUE',
      voucherNo: voucherNo || `DISP-${Date.now().toString().slice(-6)}`,
      actualQty: -Math.abs(quantity),
    });
  }

  async getStock(tenantId: string): Promise<any[]> {
    if (this.repository) {
      return this.repository.listPharmacyStock(tenantId);
    }
    return [];
  }
}
