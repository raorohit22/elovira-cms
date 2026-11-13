/**
 * @fileoverview Domain Types & Interfaces for Tax & Pricing Engine (Wave 2.1)
 * @module modules/pricing/pricing.types
 * @description
 * Multi-currency price lists, item tiered pricing, regional sales tax templates,
 * and high-precision financial tax calculation engine.
 */

export type TaxType = 'VAT' | 'GST' | 'SALES_TAX';

export interface PriceListRecord {
  id: string;
  tenantId: string;
  priceListName: string;
  currency: string;
  isBuying: boolean;
  isSelling: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ItemPriceRecord {
  id: string;
  tenantId: string;
  priceListId: string;
  itemId: string;
  uomId: string;
  rate: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TaxRuleRecord {
  id: string;
  tenantId: string;
  taxCode: string;
  taxName: string;
  taxType: TaxType;
  ratePercent: number;
  accountCode?: string;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface TaxCalculationResult {
  unitPrice: number;
  quantity: number;
  discountPercent: number;
  netTaxableAmount: number;
  taxAmount: number;
  grandTotal: number;
  taxBreakdown: {
    taxCode: string;
    ratePercent: number;
    amount: number;
  }[];
}
