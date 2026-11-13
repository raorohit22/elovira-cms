/**
 * @file inventory.ts
 * @description Enterprise TypeScript domain models and schemas for Pharmacy Inventory Management.
 *
 * Covers:
 * - Stock management & inventory adjustments
 * - Expiry alerts & write-offs
 * - Supplier directory & performance metrics
 * - Purchase orders & procurement workflow
 * - Internal inter-facility stock transfers
 *
 * @module features/inventory/types/inventory
 */

export type StockLocation = "Main Pharmacy" | "Ward Store" | "OT Store" | "ICU Store";

export type StockStatus = "In Stock" | "Low Stock" | "Out of Stock";

export type AdjustmentType = "Stock In" | "Stock Out" | "Damaged / Expired Write-off";

/**
 * Stock Management item
 */
export interface StockItem {
  id: string;
  medicineName: string;
  category: string;
  location: StockLocation;
  availableQty: number;
  reorderLevel: number;
  lastUpdated: string;
  status: StockStatus;
  sku?: string;
  unitPrice?: number;
}

export interface AdjustStockFormData {
  medicineName: string;
  location: StockLocation;
  adjustmentType: AdjustmentType;
  quantity: number;
  adjustmentDate?: string;
  batchNumber?: string;
  notes?: string;
}

/**
 * Expiry Alert item
 */
export type ExpiryStatus = "Expired" | "Expiring in 5 Days" | "Expiring in 14 Days" | "Expiring in 28 Days" | "Good";

export interface ExpiryAlertItem {
  id: string;
  medicineName: string;
  batchNumber: string;
  location: StockLocation;
  quantity: number;
  expiryDate: string;
  daysRemaining: number;
  status: ExpiryStatus;
  unitPrice: number;
}

/**
 * Supplier entity
 */
export type SupplierStatus = "Active" | "Inactive";

export interface Supplier {
  id: string;
  name: string;
  category: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  country: string;
  contactPerson?: string;
  contractDate?: string;
  status: SupplierStatus;
  ordersThisMonth: number;
  onTimeRate: number;
  notes?: string;
}

export interface SupplierFormData {
  name: string;
  category: string;
  phone: string;
  email: string;
  address: string;
  city?: string;
  country?: string;
  contactPerson?: string;
  contractDate?: string;
  status: SupplierStatus;
  notes?: string;
}

/**
 * Purchase Order entity
 */
export type PurchaseOrderStatus = "Pending Approval" | "In Transit" | "Delivered" | "Cancelled";

export interface PurchaseOrder {
  id: string;
  orderId: string;
  supplier: string;
  items: string;
  medicineName?: string;
  quantity?: number;
  unitCost?: number;
  orderDate: string;
  expectedDate?: string;
  amount: number;
  priority?: "Routine" | "Urgent" | "Critical";
  status: PurchaseOrderStatus;
  notes?: string;
}

export interface NewPurchaseOrderFormData {
  supplier: string;
  medicineName?: string;
  quantity?: number;
  unitCost?: number;
  items: string;
  amount: number;
  orderDate?: string;
  expectedDate?: string;
  priority?: "Routine" | "Urgent" | "Critical";
  notes?: string;
}

/**
 * Stock Transfer entity
 */
export type TransferStatus = "Pending" | "In Transit" | "Completed" | "Cancelled";

export interface StockTransfer {
  id: string;
  transferId: string;
  medicineName: string;
  fromLocation: StockLocation;
  toLocation: StockLocation;
  quantity: number;
  date: string;
  priority?: "Routine" | "Urgent" | "Emergency";
  status: TransferStatus;
  notes?: string;
}

export interface NewTransferFormData {
  medicineName: string;
  fromLocation: StockLocation;
  toLocation: StockLocation;
  quantity: number;
  date?: string;
  priority?: "Routine" | "Urgent" | "Emergency";
  notes?: string;
}
