/**
 * @fileoverview Domain Types & Interfaces for Commercial Sales Module (Wave 2.3)
 * @module modules/sales/sales.types
 * @description
 * Defines customer master, commercial sales orders (SO), dispatch delivery notes,
 * sales invoices (AR billing), and Customer Credit Limit enforcement invariants.
 */

export type SalesOrderStatus = 'DRAFT' | 'CONFIRMED' | 'PART_DELIVERED' | 'DELIVERED' | 'CANCELLED';
export type SalesInvoiceStatus = 'UNPAID' | 'PAID' | 'CANCELLED';

export interface CustomerRecord {
  id: string;
  tenantId: string;
  customerCode: string;
  customerName: string;
  creditLimit: number;
  currentOutstanding: number;
  paymentTerms?: string | null;
  currency: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface SalesOrderItemRecord {
  id: string;
  salesOrderId: string;
  itemId: string;
  qty: number;
  unitPrice: number;
  deliveredQty: number;
  billedQty: number;
  lineTotal: number;
}

export interface SalesOrderRecord {
  id: string;
  tenantId: string;
  soNumber: string;
  customerId: string;
  orderDate: Date;
  status: SalesOrderStatus;
  totalTaxable: number;
  totalTax: number;
  grandTotal: number;
  items: SalesOrderItemRecord[];
  createdAt: Date;
  updatedAt: Date;
}

export interface DeliveryNoteRecord {
  id: string;
  tenantId: string;
  deliveryNumber: string;
  salesOrderId: string;
  customerId: string;
  warehouseId: string;
  deliveryDate: Date;
  items: {
    itemId: string;
    deliveredQty: number;
  }[];
  createdAt: Date;
}

export interface SalesInvoiceRecord {
  id: string;
  tenantId: string;
  invoiceNumber: string;
  salesOrderId: string;
  customerId: string;
  invoiceDate: Date;
  dueDate: Date;
  totalAmount: number;
  status: SalesInvoiceStatus;
  items: {
    itemId: string;
    billedQty: number;
    unitPrice: number;
    amount: number;
  }[];
  createdAt: Date;
  updatedAt: Date;
}
