/**
 * @file medicine.ts
 * @description Enterprise TypeScript domain models and schemas for Pharmacy & Medicines.
 *
 * Adheres to:
 * - Strict type-safety with zero `any` declarations.
 * - Comprehensive data models matching preclinic-original medicines.html.
 *
 * @module features/pharmacy/types/medicine
 */

export type MedicineCategory =
  | "Tablet"
  | "Capsule"
  | "Syrup"
  | "Injectable"
  | "Ointment"
  | "Drops"
  | "Inhaler";

export type MedicineStatus = "In Stock" | "Low Stock" | "Out of Stock";

export type BatchStatus = "Good" | "Expiring Soon" | "Expired";

/**
 * Represents a single batch lot in pharmacy inventory.
 */
export interface StockBatch {
  id: string;
  batchNumber: string;
  quantity: number;
  expiryDate: string;
  status: BatchStatus;
}

/**
 * Core Medicine entity model.
 */
export interface Medicine {
  id: string;
  sku: string;
  name: string;
  category: MedicineCategory;
  manufacturer: string;
  unitPrice: number;
  stock: number;
  reorderLevel: number;
  expiryDate: string;
  description?: string;
  status: MedicineStatus;
  batches?: StockBatch[];
}

/**
 * Form payload for adding or updating medicine records.
 */
export interface MedicineFormData {
  name: string;
  category: MedicineCategory;
  manufacturer: string;
  unitPrice: number;
  stock: number;
  reorderLevel: number;
  expiryDate: string;
  description?: string;
}
