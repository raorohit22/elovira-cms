/**
 * @fileoverview Domain Types & Interfaces for Catalog Master Module (Wave 1.1)
 * @module modules/catalog/catalog.types
 * @description
 * Defines universal SKU taxonomy, category hierarchy, unit-of-measure conversion
 * relations, and barcode mappings adhering to enterprise master data standards.
 */

export type ValuationMethod = 'MOVING_AVERAGE' | 'FIFO';
export type ItemStatus = 'ACTIVE' | 'INACTIVE' | 'DISCONTINUED';

export interface UnitOfMeasureRecord {
  id: string;
  tenantId: string;
  uomCode: string;
  uomName: string;
  isInteger: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UomConversionRecord {
  id: string;
  tenantId: string;
  fromUomId: string;
  toUomId: string;
  conversionFactor: number; // e.g. 1 Box = 12 Units -> factor = 12
  createdAt: Date;
  updatedAt: Date;
}

export interface ItemCategoryRecord {
  id: string;
  tenantId: string;
  categoryCode: string;
  categoryName: string;
  parentCategoryId?: string | null;
  isGroup: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ItemBarcodeRecord {
  id: string;
  tenantId: string;
  itemId: string;
  barcode: string;
  barcodeType: 'EAN13' | 'UPC_A' | 'CODE128' | 'QR';
  createdAt: Date;
}

export interface CatalogItemRecord {
  id: string;
  tenantId: string;
  itemCode: string; // SKU identifier (unique per tenant)
  itemName: string;
  description?: string;
  categoryId?: string | null;
  defaultUomId: string;
  isStockItem: boolean;
  valuationMethod: ValuationMethod;
  standardRate: number;
  status: ItemStatus;
  barcodes: ItemBarcodeRecord[];
  createdAt: Date;
  updatedAt: Date;
}
