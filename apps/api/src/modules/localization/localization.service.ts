/**
 * @fileoverview Localization, Internationalization & Currency Service (Module 20)
 * @module modules/localization/localization.service
 */

import { Injectable, Logger, NotFoundException, Optional } from '@nestjs/common';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { LocaleDefinition, CurrencyDefinition } from './localization.types';
import { RegisterLocaleDto } from './dtos/register-locale.dto';
import { UpsertTranslationDto } from './dtos/upsert-translation.dto';
import { RegisterCurrencyDto } from './dtos/register-currency.dto';
import { LocalizationStoreHelper, LocalizationPreferences } from './localization-store.helper';

@Injectable()
export class LocalizationService {
  private readonly logger = new Logger(LocalizationService.name);
  private readonly store: LocalizationStoreHelper;
  private readonly locales = new Map<string, LocaleDefinition[]>();
  private readonly translations = new Map<string, Map<string, Record<string, string>>>();
  private readonly currencies = new Map<string, CurrencyDefinition[]>();

  constructor(@Optional() private readonly dbService?: DatabaseService) {
    this.store = new LocalizationStoreHelper(dbService);
    this.seedDefaultFallback('system');
  }

  private seedDefaultFallback(tenantId: string): void {
    this.locales.set(tenantId, [
      {
        code: 'en-US',
        name: 'English (United States)',
        isRtl: false,
        currencyCode: 'USD',
        dateFormat: 'YYYY-MM-DD',
        numberFormat: { decimalSeparator: '.', groupSeparator: ',' },
        tenantId,
        isDefault: true,
      },
    ]);
    this.currencies.set(tenantId, [
      { code: 'USD', name: 'United States Dollar', symbol: '$', decimalPlaces: 2, rateToBase: 1.0, tenantId },
    ]);
  }

  async registerLocale(tenantId: string, dto: RegisterLocaleDto): Promise<LocaleDefinition> {
    const tenantLocales = this.locales.get(tenantId) || [];
    if (dto.isDefault) {
      tenantLocales.forEach((l) => (l.isDefault = false));
    }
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
    const existingIndex = tenantLocales.findIndex((l) => l.code === dto.code);
    if (existingIndex >= 0) tenantLocales[existingIndex] = localeRecord;
    else tenantLocales.push(localeRecord);
    this.locales.set(tenantId, tenantLocales);

    await this.store.upsertLocale(tenantId, localeRecord);
    this.logger.log(`[LocalizationService] Registered locale '${dto.code}' for tenant: ${tenantId}`);
    return localeRecord;
  }

  async listLocales(tenantId: string): Promise<LocaleDefinition[]> {
    const dbRows = await this.store.loadLocales(tenantId);
    if (dbRows) {
      this.locales.set(tenantId, dbRows);
      return dbRows;
    }
    return this.locales.get(tenantId) || this.locales.get('system') || [];
  }

  async setDefaultLocale(tenantId: string, code: string): Promise<LocaleDefinition[]> {
    const list = await this.listLocales(tenantId);
    const found = list.find((l) => l.code === code);
    if (!found) {
      throw new NotFoundException(`Locale '${code}' not found for tenant '${tenantId}'`);
    }
    list.forEach((l) => (l.isDefault = l.code === code));
    this.locales.set(tenantId, list);
    await this.store.setDefaultLocale(tenantId, code);
    return list;
  }

  async deleteLocale(tenantId: string, code: string): Promise<{ success: boolean }> {
    const list = (this.locales.get(tenantId) || []).filter((l) => l.code !== code);
    this.locales.set(tenantId, list);
    await this.store.deleteLocale(tenantId, code);
    return { success: true };
  }

  async upsertTranslation(tenantId: string, dto: UpsertTranslationDto): Promise<void> {
    const storeKey = `${tenantId}:${dto.namespace}`;
    let namespaceMap = this.translations.get(storeKey);
    if (!namespaceMap) {
      namespaceMap = new Map();
      this.translations.set(storeKey, namespaceMap);
    }
    const existingTranslations = namespaceMap.get(dto.key) || {};
    namespaceMap.set(dto.key, { ...existingTranslations, ...dto.values });
    await this.store.upsertTranslations(tenantId, dto.namespace, dto.key, dto.values);
    this.logger.log(`[LocalizationService] Upserted translation '${dto.namespace}.${dto.key}' for tenant: ${tenantId}`);
  }

  async getDictionary(
    tenantId: string,
    localeCode: string,
    namespace?: string,
  ): Promise<Record<string, Record<string, string>>> {
    const dict = await this.store.loadDictionary(tenantId, localeCode, namespace);
    for (const [storeKey, nsMap] of this.translations.entries()) {
      const [tId, ns] = storeKey.split(':');
      if (tId !== tenantId) continue;
      if (namespace && ns !== namespace) continue;
      if (!dict[ns]) dict[ns] = {};
      for (const [k, vals] of nsMap.entries()) {
        if (vals[localeCode] && !dict[ns][k]) {
          dict[ns][k] = vals[localeCode];
        }
      }
    }
    return dict;
  }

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

    if (!template && keyTranslations) {
      const locales = this.locales.get(tenantId) || [];
      const defaultLocale = locales.find((l) => l.isDefault)?.code;
      template = (defaultLocale && keyTranslations[defaultLocale]) || keyTranslations['en-US'];
    }
    if (!template) return `${namespace}.${key}`;
    return params
      ? template.replace(/\{(\w+)\}/g, (match, name) => (params[name] !== undefined ? String(params[name]) : match))
      : template;
  }

  async translateAsync(
    tenantId: string,
    namespace: string,
    key: string,
    localeCode: string,
    params?: Record<string, string | number>,
  ): Promise<string> {
    const dict = await this.getDictionary(tenantId, localeCode, namespace);
    const template = dict[namespace]?.[key];
    if (template) {
      return params
        ? template.replace(/\{(\w+)\}/g, (match, name) => (params[name] !== undefined ? String(params[name]) : match))
        : template;
    }
    return this.translate(tenantId, namespace, key, localeCode, params);
  }

  async registerCurrency(tenantId: string, dto: RegisterCurrencyDto): Promise<CurrencyDefinition> {
    const tenantCurrencies = this.currencies.get(tenantId) || [];
    if (dto.isDefault) {
      tenantCurrencies.forEach((c) => (c.isDefault = false));
    }
    const currency: CurrencyDefinition = {
      code: dto.code.toUpperCase(),
      name: dto.name,
      symbol: dto.symbol,
      decimalPlaces: dto.decimalPlaces,
      rateToBase: dto.rateToBase,
      isDefault: dto.isDefault ?? false,
      isActive: dto.isActive ?? true,
      tenantId,
    };
    const existingIndex = tenantCurrencies.findIndex((c) => c.code === currency.code);
    if (existingIndex >= 0) tenantCurrencies[existingIndex] = currency;
    else tenantCurrencies.push(currency);
    this.currencies.set(tenantId, tenantCurrencies);
    await this.store.upsertCurrency(tenantId, currency);
    this.logger.log(`[LocalizationService] Registered currency '${currency.code}' for tenant: ${tenantId}`);
    return currency;
  }

  async deleteCurrency(tenantId: string, code: string): Promise<{ success: boolean }> {
    const normalized = code.toUpperCase();
    const list = (this.currencies.get(tenantId) || []).filter((c) => c.code !== normalized);
    this.currencies.set(tenantId, list);
    await this.store.deleteCurrency(tenantId, normalized);
    return { success: true };
  }

  async listCurrencies(tenantId: string): Promise<CurrencyDefinition[]> {
    const dbRows = await this.store.loadCurrencies(tenantId);
    if (dbRows) {
      this.currencies.set(tenantId, dbRows);
      return dbRows;
    }
    return this.currencies.get(tenantId) || this.currencies.get('system') || [];
  }

  convertCurrency(tenantId: string, amount: number, fromCurrency: string, toCurrency: string): number {
    const tenantCurrencies = this.currencies.get(tenantId) || this.currencies.get('system') || [];
    const from = tenantCurrencies.find((c) => c.code === fromCurrency.toUpperCase());
    const to = tenantCurrencies.find((c) => c.code === toCurrency.toUpperCase());
    if (!from) throw new NotFoundException(`Source currency '${fromCurrency}' not registered for tenant '${tenantId}'`);
    if (!to) throw new NotFoundException(`Target currency '${toCurrency}' not registered for tenant '${tenantId}'`);
    const targetAmount = (amount / from.rateToBase) * to.rateToBase;
    const factor = Math.pow(10, to.decimalPlaces);
    return Math.round(targetAmount * factor) / factor;
  }

  formatCurrency(tenantId: string, amount: number, currencyCode: string): string {
    const tenantCurrencies = this.currencies.get(tenantId) || this.currencies.get('system') || [];
    const curr = tenantCurrencies.find((c) => c.code === currencyCode.toUpperCase());
    return curr ? `${curr.symbol}${amount.toFixed(curr.decimalPlaces)}` : `${amount} ${currencyCode}`;
  }

  async getSettings(tenantId: string): Promise<LocalizationPreferences> {
    return this.store.getSettings(tenantId);
  }

  async updateSettings(tenantId: string, prefs: Partial<LocalizationPreferences>): Promise<LocalizationPreferences> {
    return this.store.saveSettings(tenantId, prefs);
  }
}
