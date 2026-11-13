/**
 * @fileoverview Domain-Neutral Core Business Primitives Types
 * @module modules/primitives/primitives.types
 * @description
 * High-value reusable core business types extracted from enterprise audits of Frappe and Fleetbase.
 * Strictly decoupled from specific domains (no medical, retail, or ERP assumptions).
 * Applicable to any enterprise application requiring standardized address formatting,
 * contact communication channels, multi-currency conversion, and unit of measure (UOM) physics.
 */

/**
 * Universal Physical Address Representation
 */
export interface AddressRecord {
  id: string;
  street1: string;
  street2?: string;
  city: string;
  stateOrProvince?: string;
  postalCode: string;
  countryCode: string; // ISO 3166-1 alpha-2 (e.g. US, DE, IN, SG)
  type: 'billing' | 'shipping' | 'headquarters' | 'operational' | 'other';
  latitude?: number;
  longitude?: number;
  tenantId: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Universal Person or Stakeholder Contact Information
 */
export interface ContactRecord {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  designation?: string;
  preferredChannel: 'email' | 'phone' | 'sms' | 'whatsapp';
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  tenantId: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Financial Money and Currency Representation
 */
export interface MoneyAmount {
  /**
   * Numeric value in standard major currency units (e.g., 100.50)
   */
  amount: number;

  /**
   * ISO 4217 Three-letter Currency Code (e.g., 'USD', 'EUR', 'GBP', 'INR')
   */
  currency: string;
}

/**
 * Conversion Result Structure
 */
export interface CurrencyConversionResult {
  sourceAmount: number;
  sourceCurrency: string;
  targetAmount: number;
  targetCurrency: string;
  rateApplied: number;
  convertedAt: string;
}

/**
 * Unit of Measure (UOM) Categories
 */
export type UomCategory = 'mass' | 'length' | 'volume' | 'quantity' | 'time';

/**
 * Unit of Measure Definition with Conversion Ratio to Category Base Unit
 */
export interface UomDefinition {
  code: string; // e.g. 'kg', 'lb', 'm', 'km', 'hr'
  name: string; // e.g. 'Kilogram', 'Pound', 'Meter'
  category: UomCategory;
  ratioToBase: number; // Factor to multiply to obtain base unit value (e.g. 1 kg = 1000 g, base is g)
  isBaseUnit: boolean;
}

/**
 * Unit of Measure Conversion Result
 */
export interface UomConversionResult {
  fromValue: number;
  fromUom: string;
  toValue: number;
  toUom: string;
  category: UomCategory;
}
