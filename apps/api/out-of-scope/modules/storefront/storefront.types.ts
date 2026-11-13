/**
 * @fileoverview Domain Types & Interfaces for Storefront & Digital Commerce (Wave 5.3)
 * @module modules/storefront/storefront.types
 * @description
 * Defines digital storefronts, shopping cart sessions, line item valuations,
 * checkout sessions, and automatic transformation into downstream Sales Orders.
 */

export interface StoreRecord {
  id: string;
  tenantId: string;
  storeCode: string;
  storeName: string;
  currency: string;
  warehouseId?: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CartItemRecord {
  itemId: string;
  sku: string;
  title: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface CartRecord {
  id: string;
  tenantId: string;
  storeId: string;
  customerId?: string | null;
  currency: string;
  items: CartItemRecord[];
  subtotal: number;
  taxTotal: number;
  grandTotal: number;
  status: 'ACTIVE' | 'ABANDONED' | 'CONVERTED';
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type PaymentMethod = 'CASH_ON_DELIVERY' | 'WALLET' | 'CREDIT_CARD';

export interface CheckoutSessionRecord {
  id: string;
  tenantId: string;
  cartId: string;
  customerId: string;
  storeId: string;
  deliveryAddress: string;
  paymentMethod: PaymentMethod;
  amount: number;
  salesOrderId?: string | null;
  status: 'PENDING' | 'PAID' | 'FAILED';
  createdAt: Date;
  updatedAt: Date;
}
