/**
 * @fileoverview Localization, Internationalization & Currency Service (Module 20)
 * @module modules/localization/localization.service
 * @description
 * High-performance enterprise localization engine providing:
 * - Dynamic locale registry per tenant with default fallback
 * - Namespace-partitioned translation dictionaries with variable interpolation
 * - Number, date, and multi-currency formatting & deterministic rate conversion
 * - Bidirectional (LTR / RTL) layout awareness
 *
 * @enterprise-standard MNC Enterprise Globalization & Multi-Currency Engine
 */

import { Injectable, Logger, BadRequestException, NotFoundException, Optional } from '@nestjs/common';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { LocaleDefinition, CurrencyDefinition } from './localization.types';
import { RegisterLocaleDto } from './dtos/register-locale.dto';
import { UpsertTranslationDto } from './dtos/upsert-translation.dto';
import { RegisterCurrencyDto } from './dtos/register-currency.dto';

@Injectable()
export class LocalizationService {
  private readonly logger = new Logger(LocalizationService.name);

  // Maps partitioned by tenantId
  private readonly locales = new Map<string, LocaleDefinition[]>();
  // tenantId:namespace -> Map of key to Record<localeCode, string>
  private readonly translations = new Map<string, Map<string, Record<string, string>>>();
  private readonly currencies = new Map<string, CurrencyDefinition[]>();

  constructor(@Optional() private readonly dbService?: DatabaseService) {
    // Seed default global fallback locale
    this.seedDefaultFallback('system');
  }

  private seedDefaultFallback(tenantId: string): void {
    const defaultLocale: LocaleDefinition = {
      code: 'en-US',
      name: 'English (United States)',
      isRtl: false,
      currencyCode: 'USD',
      dateFormat: 'YYYY-MM-DD',
      numberFormat: { decimalSeparator: '.', groupSeparator: ',' },
      tenantId,
      isDefault: true,
    };
    this.locales.set(tenantId, [defaultLocale]);

    const defaultCurrency: CurrencyDefinition = {
      code: 'USD',
      name: 'United States Dollar',
      symbol: '$',
      decimalPlaces: 2,
      rateToBase: 1.0,
      tenantId,
    };
    this.currencies.set(tenantId, [defaultCurrency]);
  }

  /**
   * Registers a new supported locale within the tenant scope.
   *
   * @param tenantId - Calling tenant domain scope.
   * @param dto - Locale settings including formatting and RTL flag.
   * @returns Persisted LocaleDefinition.
   */
  async registerLocale(tenantId: string, dto: RegisterLocaleDto): Promise<LocaleDefinition> {
    const tenantLocales = this.locales.get(tenantId) || [];

    if (dto.isDefault) {
      tenantLocales.forEach((l) => (l.isDefault = false));
    }

    const existingIndex = tenantLocales.findIndex((l) => l.code === dto.code);
    const localeRecord: LocaleDefinition = {
      code: dto.code,
      name: dto.name,
      isRtl: dto.isRtl || false,
      currencyCode: dto.currencyCode,
      dateFormat: dto.dateFormat || 'YYYY-MM-DD',
      numberFormat: dto.numberFormat || { decimalSeparator: '.', groupSeparator: ',' },
      tenantId,
      isDefault: dto.isDefault || false,
    };

    if (existingIndex >= 0) {
      tenantLocales[existingIndex] = localeRecord;
    } else {
      tenantLocales.push(localeRecord);
    }

    this.locales.set(tenantId, tenantLocales);

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO locales (id, code, name, is_rtl, currency_code, date_format, number_format, is_default, tenant_id)
           VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8)
           ON CONFLICT DO NOTHING`,
          [localeRecord.code, localeRecord.name, localeRecord.isRtl, localeRecord.currencyCode, localeRecord.dateFormat, JSON.stringify(localeRecord.numberFormat), localeRecord.isDefault, tenantId],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[LocalizationService] DB locale write error: ${(err as Error).message}`);
      }
    }
    this.logger.log(`[LocalizationService] Registered locale '${dto.code}' for tenant: ${tenantId}`);
    return localeRecord;
  }

  /**
   * Lists all active locales for a given tenant.
   *
   * @param tenantId - Tenant scope.
   */
  async listLocales(tenantId: string): Promise<LocaleDefinition[]> {
    return this.locales.get(tenantId) || this.locales.get('system') || [];
  }

  /**
   * Adds or updates translations for a specific key across multiple locales.
   *
   * @param tenantId - Tenant scope.
   * @param dto - Namespace, translation key, and dictionary of translations.
   */
  async upsertTranslation(tenantId: string, dto: UpsertTranslationDto): Promise<void> {
    const storeKey = `${tenantId}:${dto.namespace}`;
    let namespaceMap = this.translations.get(storeKey);
    if (!namespaceMap) {
      namespaceMap = new Map();
      this.translations.set(storeKey, namespaceMap);
    }

    const existingTranslations = namespaceMap.get(dto.key) || {};
    namespaceMap.set(dto.key, { ...existingTranslations, ...dto.values });
    this.logger.log(`[LocalizationService] Upserted translation '${dto.namespace}.${dto.key}' for tenant: ${tenantId}`);
  }

  /**
   * Translates a message key into the requested locale, interpolating variables.
   * Falls back gracefully to the tenant's default locale, then to the raw key if missing.
   *
   * @param tenantId - Tenant scope.
   * @param namespace - Group category (e.g. 'common').
   * @param key - Message identifier.
   * @param localeCode - Target language code.
   * @param params - Variables to substitute into '{variable}' tokens.
   */
  translate(
    tenantId: string,
    namespace: string,
    key: string,
    localeCode: string,
    params?: Record<string, string | number>,
  ): string {
    const storeKey = `${tenantId}:${namespace}`;
    const namespaceMap = this.translations.get(storeKey);
    const keyTranslations = namespaceMap ? namespaceMap.get(key) : undefined;

    let template = keyTranslations ? keyTranslations[localeCode] : undefined;

    // Fallback: If locale translation not found, look up tenant default locale or 'en-US'
    if (!template && keyTranslations) {
      const locales = this.locales.get(tenantId) || [];
      const defaultLocale = locales.find((l) => l.isDefault)?.code;
      if (defaultLocale && keyTranslations[defaultLocale]) {
        template = keyTranslations[defaultLocale];
      } else {
        template = keyTranslations['en-US'];
      }
    }

    if (!template) {
      // Missing translation fallback
      return `${namespace}.${key}`;
    }

    // Token interpolation: replace {paramName}
    if (params) {
      return template.replace(/\{(\w+)\}/g, (match, paramName) => {
        return params[paramName] !== undefined ? String(params[paramName]) : match;
      });
    }

    return template;
  }

  /**
   * Registers a currency definition and its base exchange rate.
   *
   * @param tenantId - Tenant domain.
   * @param dto - Currency configuration.
   */
  async registerCurrency(tenantId: string, dto: RegisterCurrencyDto): Promise<CurrencyDefinition> {
    const tenantCurrencies = this.currencies.get(tenantId) || [];
    const existingIndex = tenantCurrencies.findIndex((c) => c.code === dto.code);

    const currency: CurrencyDefinition = {
      code: dto.code.toUpperCase(),
      name: dto.name,
      symbol: dto.symbol,
      decimalPlaces: dto.decimalPlaces,
      rateToBase: dto.rateToBase,
      tenantId,
    };

    if (existingIndex >= 0) {
      tenantCurrencies[existingIndex] = currency;
    } else {
      tenantCurrencies.push(currency);
    }

    this.currencies.set(tenantId, tenantCurrencies);
    this.logger.log(`[LocalizationService] Registered currency '${currency.code}' (Rate: ${currency.rateToBase}) for tenant: ${tenantId}`);
    return currency;
  }

  /**
   * Converts a monetary amount between two configured currencies.
   *
   * @param tenantId - Tenant scope.
   * @param amount - Raw numeric value.
   * @param fromCurrency - Source ISO currency code.
   * @param toCurrency - Target ISO currency code.
   * @returns Converted amount rounded to target currency decimal precision.
   */
  convertCurrency(tenantId: string, amount: number, fromCurrency: string, toCurrency: string): number {
    const tenantCurrencies = this.currencies.get(tenantId) || this.currencies.get('system') || [];
    const from = tenantCurrencies.find((c) => c.code === fromCurrency.toUpperCase());
    const to = tenantCurrencies.find((c) => c.code === toCurrency.toUpperCase());

    if (!from) {
      throw new NotFoundException(`Source currency '${fromCurrency}' not registered for tenant '${tenantId}'`);
    }
    if (!to) {
      throw new NotFoundException(`Target currency '${toCurrency}' not registered for tenant '${tenantId}'`);
    }

    // Convert via base currency: BaseAmount = Amount / from.rateToBase; TargetAmount = BaseAmount * to.rateToBase
    const amountInBase = amount / from.rateToBase;
    const targetAmount = amountInBase * to.rateToBase;

    const factor = Math.pow(10, to.decimalPlaces);
    return Math.round(targetAmount * factor) / factor;
  }

  /**
   * Formats a monetary value with currency symbol and decimal formatting.
   *
   * @param tenantId - Tenant scope.
   * @param amount - Amount to format.
   * @param currencyCode - Target currency code.
   */
  formatCurrency(tenantId: string, amount: number, currencyCode: string): string {
    const tenantCurrencies = this.currencies.get(tenantId) || this.currencies.get('system') || [];
    const curr = tenantCurrencies.find((c) => c.code === currencyCode.toUpperCase());

    if (!curr) {
      return `${amount} ${currencyCode}`;
    }

    return `${curr.symbol}${amount.toFixed(curr.decimalPlaces)}`;
  }
}
