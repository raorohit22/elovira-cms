/**
 * @fileoverview Localization, Internationalization & Currency Types (Module 20)
 * @module modules/localization/localization.types
 * @description
 * Defines data structures for multi-tenant localization, translation dictionaries,
 * locale formatting conventions, RTL support, and multi-currency exchange.
 *
 * @enterprise-standard MNC Enterprise i18n & Global Currency Specification
 */

export interface LocaleDefinition {
  code: string; // e.g. 'en-US', 'ar-SA', 'de-DE'
  name: string;
  isRtl: boolean;
  currencyCode: string; // Default currency for locale, e.g. 'USD'
  dateFormat: string; // e.g. 'YYYY-MM-DD'
  numberFormat: {
    decimalSeparator: string;
    groupSeparator: string;
  };
  tenantId: string;
  isDefault: boolean;
}

export interface TranslationDictionary {
  tenantId: string;
  namespace: string; // e.g. 'common', 'auth', 'billing'
  translations: Record<string, Record<string, string>>; // key -> { localeCode -> text }
}

export interface CurrencyDefinition {
  code: string; // e.g. 'USD', 'EUR', 'JPY'
  name: string;
  symbol: string;
  decimalPlaces: number;
  rateToBase: number; // Conversion multiplier relative to tenant base currency
  isDefault?: boolean;
  isActive?: boolean;
  tenantId: string;
}
