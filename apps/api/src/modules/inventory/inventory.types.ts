/**
 * @fileoverview Domain Types & Interfaces for Inventory Valuation Module (Wave 1.2)
 * @module modules/inventory/inventory.types
 * @description
 * Defines warehouse hierarchies, perpetual stock ledger entries (SLE),
 * weighted moving average valuation states, and inventory balances.
 */

export type StockVoucherType = 'RECEIPT' | 'ISSUE' | 'TRANSFER' | 'ADJUSTMENT';

export interface WarehouseRecord {
  id: string;
  tenantId: string;
  warehouseCode: string;
  warehouseName: string;
  parentWarehouseId?: string | null;
  isGroup: boolean;
  accountCode?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface StockLedgerEntryRecord {
  id: string;
  tenantId: string;
  itemId: string;
  warehouseId: string;
  postingDate: Date;
  voucherType: StockVoucherType;
  voucherNo: string;
  actualQty: number; // positive for receipt, negative for issue
  incomingRate: number; // rate of incoming stock
  valuationRate: number; // recalculated moving average rate after transaction
  stockValueDifference: number; // change in inventory asset valuation
  qtyAfterTransaction: number; // new on-hand balance
  batchNo?: string | null;
  serialNo?: string | null;
  createdAt: Date;
}

export interface StockBalanceRecord {
  tenantId: string;
  itemId: string;
  warehouseId: string;
  currentQty: number;
  currentValuationRate: number;
  totalStockValue: number;
  lastUpdated: Date;
}
