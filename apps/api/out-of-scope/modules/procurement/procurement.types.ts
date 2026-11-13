/**
 * @fileoverview Domain Types & Interfaces for Procurement Module (Wave 2.2)
 * @module modules/procurement/procurement.types
 * @description
 * Defines suppliers, purchase orders (PO), goods receipt notes (GRN),
 * supplier bills (AP), and Three-Way Matching domain invariants.
 */

export type PurchaseOrderStatus = 'DRAFT' | 'SUBMITTED' | 'PART_RECEIVED' | 'COMPLETED' | 'CANCELLED';
export type PurchaseInvoiceStatus = 'DRAFT' | 'APPROVED' | 'PAID' | 'CANCELLED';

export interface SupplierRecord {
  id: string;
  tenantId: string;
  supplierCode: string;
  supplierName: string;
  taxId?: string | null;
  defaultPaymentTerms?: string | null;
  currency: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PurchaseOrderItemRecord {
  id: string;
  purchaseOrderId: string;
  itemId: string;
  qtyOrdered: number;
  qtyReceived: number;
  qtyBilled: number;
  unitPrice: number;
  lineTotal: number;
}

export interface PurchaseOrderRecord {
  id: string;
  tenantId: string;
  poNumber: string;
  supplierId: string;
  orderDate: Date;
  status: PurchaseOrderStatus;
  totalTaxable: number;
  totalTax: number;
  grandTotal: number;
  items: PurchaseOrderItemRecord[];
  createdAt: Date;
  updatedAt: Date;
}

export interface GoodsReceiptNoteRecord {
  id: string;
  tenantId: string;
  grnNumber: string;
  purchaseOrderId: string;
  supplierId: string;
  warehouseId: string;
  receiptDate: Date;
  items: {
    itemId: string;
    receivedQty: number;
    rejectedQty: number;
  }[];
  createdAt: Date;
}

export interface PurchaseInvoiceRecord {
  id: string;
  tenantId: string;
  invoiceNumber: string;
  purchaseOrderId: string;
  supplierId: string;
  invoiceDate: Date;
  dueDate: Date;
  totalAmount: number;
  status: PurchaseInvoiceStatus;
  items: {
    itemId: string;
    billedQty: number;
    unitPrice: number;
    amount: number;
  }[];
  createdAt: Date;
  updatedAt: Date;
}
