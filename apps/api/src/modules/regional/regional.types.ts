/**
 * @fileoverview Domain Types & Interfaces for Regional Compliance, Taxes & Fiscalization
 * @module modules/regional/regional.types
 */

export type RegionalCountryCode = 'IN' | 'AE' | 'SA' | 'US' | 'EU' | string;
export type RegionalTaxType = 'GST_CGST' | 'GST_SGST' | 'GST_IGST' | 'VAT' | 'SALES_TAX';
export type EInvoiceComplianceStatus = 'COMPLIANT' | 'REJECTED' | 'PENDING';
export type RegionalInvoiceType = 'SALES' | 'PURCHASE';

export interface ComplianceProfileRecord {
  id: string;
  tenantId: string;
  countryCode: RegionalCountryCode;
  taxId: string;
  companyLegalName: string;
  addressLine?: string | null;
  city?: string | null;
  state?: string | null;
  postalCode?: string | null;
  currency: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface TaxRuleRecord {
  id: string;
  tenantId: string;
  ruleName: string;
  countryCode: RegionalCountryCode;
  taxType: RegionalTaxType;
  rate: number;
  isInterState: boolean;
  isReverseCharge: boolean;
  hsnSacCode?: string | null;
  glTaxAccountId?: string | null;
  createdAt: Date;
}

export interface WithholdingRuleRecord {
  id: string;
  tenantId: string;
  sectionCode: string;
  sectionName: string;
  rate: number;
  thresholdAmount: number;
  glAccountId?: string | null;
  createdAt: Date;
}

export interface EInvoiceRecord {
  id: string;
  tenantId: string;
  invoiceId: string;
  invoiceType: RegionalInvoiceType;
  irnOrUuid: string;
  signedQrCode: string;
  digitalSignature?: string | null;
  complianceStatus: EInvoiceComplianceStatus;
  responsePayload?: any;
  createdAt: Date;
}

export interface TaxLineResult {
  taxType: RegionalTaxType;
  ruleName: string;
  rate: number;
  taxableAmount: number;
  taxAmount: number;
  glAccountId?: string | null;
  isReverseCharge: boolean;
}

export interface TaxCalculationRequest {
  countryCode: RegionalCountryCode;
  subtotal: number;
  fromState?: string;
  toState?: string;
  hsnSacCode?: string;
  isReverseCharge?: boolean;
}

export interface TaxCalculationResult {
  countryCode: RegionalCountryCode;
  subtotal: number;
  taxLines: TaxLineResult[];
  totalTax: number;
  grandTotal: number;
  isInterState: boolean;
  isReverseCharge: boolean;
}

export interface WithholdingCalculationRequest {
  sectionCode: string;
  billAmount: number;
  ytdAmount?: number;
}

export interface WithholdingCalculationResult {
  applicable: boolean;
  sectionCode: string;
  sectionName?: string;
  rate: number;
  thresholdAmount: number;
  billAmount: number;
  whtAmount: number;
  netPayable: number;
  glAccountId?: string | null;
}

export interface EInvoiceGenerateRequest {
  invoiceId: string;
  invoiceNumber: string;
  invoiceType?: RegionalInvoiceType;
  issueDate: string | Date;
  sellerName: string;
  sellerTaxId: string;
  buyerName?: string;
  buyerTaxId?: string;
  totalAmount: number;
  taxAmount: number;
  countryCode: RegionalCountryCode;
}
