/**
 * @fileoverview Localization PostgreSQL Persistence Helper
 * @module modules/localization/localization-store.helper
 */

import { Logger } from '@nestjs/common';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { LocaleDefinition, CurrencyDefinition } from './localization.types';

export interface LocalizationPreferences {
  tenantId: string;
  activeLocale: string;
  timezone: string;
  startWeekOn: string;
  dateFormat: string;
  timeFormat: string;
  defaultCurrency: string;
}

interface LocaleRow {
  code: string;
  name: string;
  is_rtl: boolean;
  currency_code: string;
  date_format: string;
  number_format: { decimalSeparator?: string; groupSeparator?: string } | string | null;
  is_default: boolean;
  tenant_id: string;
}

interface TranslationRow {
  namespace: string;
  key: string;
  locale_code: string;
  translated_text: string;
}

interface CurrencyRow {
  code: string;
  name: string;
  symbol: string;
  decimal_places: number;
  rate_to_base: string | number;
  is_default?: boolean;
  is_active?: boolean;
  tenant_id: string;
}

export class LocalizationStoreHelper {
  private readonly logger = new Logger(LocalizationStoreHelper.name);

  constructor(private readonly dbService?: DatabaseService) {}

  private hasDb(): boolean {
    return Boolean(this.dbService?.getPool?.());
  }

  async upsertLocale(tenantId: string, locale: LocaleDefinition): Promise<void> {
    if (!this.hasDb()) return;
    try {
      if (locale.isDefault) {
        await this.dbService!.query(
          `UPDATE locales SET is_default = false WHERE tenant_id = $1 AND code <> $2`,
          [tenantId, locale.code],
          tenantId,
        );
      }
      await this.dbService!.query(
        `INSERT INTO locales (id, code, name, is_rtl, currency_code, date_format, number_format, is_default, tenant_id)
         VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (tenant_id, code) DO UPDATE
         SET name = EXCLUDED.name,
             is_rtl = EXCLUDED.is_rtl,
             currency_code = EXCLUDED.currency_code,
             date_format = EXCLUDED.date_format,
             number_format = EXCLUDED.number_format,
             is_default = EXCLUDED.is_default`,
        [
          locale.code,
          locale.name,
          locale.isRtl,
          locale.currencyCode,
          locale.dateFormat,
          JSON.stringify(locale.numberFormat),
          locale.isDefault,
          tenantId,
        ],
        tenantId,
      );
    } catch (err) {
      this.logger.warn(`[LocalizationStore] upsertLocale error: ${(err as Error).message}`);
    }
  }

  async loadLocales(tenantId: string): Promise<LocaleDefinition[] | null> {
    if (!this.hasDb()) return null;
    try {
      const res = await this.dbService!.query<LocaleRow>(
        `SELECT code, name, is_rtl, currency_code, date_format, number_format, is_default, tenant_id
         FROM locales WHERE tenant_id = $1 ORDER BY is_default DESC, name ASC`,
        [tenantId],
        tenantId,
      );
      if (res.rows.length === 0) return null;
      return res.rows.map((r) => {
        const nf =
          typeof r.number_format === 'string'
            ? (JSON.parse(r.number_format) as { decimalSeparator?: string; groupSeparator?: string })
            : r.number_format || {};
        return {
          code: r.code,
          name: r.name,
          isRtl: r.is_rtl,
          currencyCode: r.currency_code,
          dateFormat: r.date_format,
          numberFormat: {
            decimalSeparator: nf.decimalSeparator || '.',
            groupSeparator: nf.groupSeparator || ',',
          },
          tenantId: r.tenant_id,
          isDefault: r.is_default,
        };
      });
    } catch (err) {
      this.logger.warn(`[LocalizationStore] loadLocales error: ${(err as Error).message}`);
      return null;
    }
  }

  async setDefaultLocale(tenantId: string, code: string): Promise<void> {
    if (!this.hasDb()) return;
    await this.dbService!.query(`UPDATE locales SET is_default = false WHERE tenant_id = $1`, [tenantId], tenantId);
    await this.dbService!.query(
      `UPDATE locales SET is_default = true WHERE tenant_id = $1 AND code = $2`,
      [tenantId, code],
      tenantId,
    );
  }

  async deleteLocale(tenantId: string, code: string): Promise<void> {
    if (!this.hasDb()) return;
    await this.dbService!.query(`DELETE FROM locales WHERE tenant_id = $1 AND code = $2`, [tenantId, code], tenantId);
  }

  async upsertTranslations(
    tenantId: string,
    namespace: string,
    key: string,
    values: Record<string, string>,
  ): Promise<void> {
    if (!this.hasDb()) return;
    for (const [localeCode, text] of Object.entries(values)) {
      await this.dbService!.query(
        `INSERT INTO translation_entries (id, namespace, key, locale_code, translated_text, tenant_id)
         VALUES (gen_random_uuid(), $1, $2, $3, $4, $5)
         ON CONFLICT (tenant_id, namespace, key, locale_code) DO UPDATE
         SET translated_text = EXCLUDED.translated_text`,
        [namespace, key, localeCode, text, tenantId],
        tenantId,
      );
    }
  }

  async loadDictionary(
    tenantId: string,
    localeCode: string,
    namespace?: string,
  ): Promise<Record<string, Record<string, string>>> {
    if (!this.hasDb()) return {};
    const params: unknown[] = [tenantId, localeCode];
    const nsFilter = namespace ? `AND namespace = $3` : '';
    if (namespace) params.push(namespace);
    const res = await this.dbService!.query<TranslationRow>(
      `SELECT namespace, key, locale_code, translated_text
       FROM translation_entries
       WHERE tenant_id = $1 AND locale_code = $2 ${nsFilter}
       ORDER BY namespace ASC, key ASC`,
      params,
      tenantId,
    );
    const dict: Record<string, Record<string, string>> = {};
    for (const r of res.rows) {
      if (!dict[r.namespace]) dict[r.namespace] = {};
      dict[r.namespace][r.key] = r.translated_text;
    }
    return dict;
  }

  async upsertCurrency(tenantId: string, curr: CurrencyDefinition): Promise<void> {
    if (!this.hasDb()) return;
    if (curr.isDefault) {
      await this.dbService!.query(
        `UPDATE currency_definitions SET is_default = false WHERE tenant_id = $1 AND code <> $2`,
        [tenantId, curr.code],
        tenantId,
      );
    }
    await this.dbService!.query(
      `INSERT INTO currency_definitions (id, code, name, symbol, decimal_places, rate_to_base, is_default, is_active, tenant_id)
       VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (tenant_id, code) DO UPDATE
       SET name = EXCLUDED.name, symbol = EXCLUDED.symbol,
           decimal_places = EXCLUDED.decimal_places, rate_to_base = EXCLUDED.rate_to_base,
           is_default = EXCLUDED.is_default, is_active = EXCLUDED.is_active`,
      [
        curr.code,
        curr.name,
        curr.symbol,
        curr.decimalPlaces,
        curr.rateToBase,
        Boolean(curr.isDefault),
        curr.isActive !== false,
        tenantId,
      ],
      tenantId,
    );
  }

  async deleteCurrency(tenantId: string, code: string): Promise<void> {
    if (!this.hasDb()) return;
    await this.dbService!.query(
      `DELETE FROM currency_definitions WHERE tenant_id = $1 AND code = $2`,
      [tenantId, code.toUpperCase()],
      tenantId,
    );
  }

  async loadCurrencies(tenantId: string): Promise<CurrencyDefinition[] | null> {
    if (!this.hasDb()) return null;
    const res = await this.dbService!.query<CurrencyRow>(
      `SELECT code, name, symbol, decimal_places, rate_to_base, is_default, is_active, tenant_id
       FROM currency_definitions WHERE tenant_id = $1 ORDER BY is_default DESC, code ASC`,
      [tenantId],
      tenantId,
    );
    if (res.rows.length === 0) return null;
    return res.rows.map((r) => ({
      code: r.code,
      name: r.name,
      symbol: r.symbol,
      decimalPlaces: Number(r.decimal_places),
      rateToBase: Number(r.rate_to_base),
      isDefault: Boolean(r.is_default),
      isActive: r.is_active !== false,
      tenantId: r.tenant_id,
    }));
  }

  async getSettings(tenantId: string): Promise<LocalizationPreferences> {
    const defaults: LocalizationPreferences = {
      tenantId,
      activeLocale: 'en-US',
      timezone: '(+5:30) GMT',
      startWeekOn: 'Monday',
      dateFormat: 'YYYY-MM-DD',
      timeFormat: '24 Hours',
      defaultCurrency: 'USD',
    };
    if (!this.hasDb()) return defaults;
    try {
      const res = await this.dbService!.query<{
        active_locale: string;
        timezone: string;
        start_week_on: string;
        date_format: string;
        time_format: string;
        default_currency: string;
      }>(
        `SELECT active_locale, timezone, start_week_on, date_format, time_format, default_currency
         FROM tenant_localization_settings WHERE tenant_id = $1 LIMIT 1`,
        [tenantId],
        tenantId,
      );
      if (!res.rows[0]) return defaults;
      const r = res.rows[0];
      return {
        tenantId,
        activeLocale: r.active_locale,
        timezone: r.timezone,
        startWeekOn: r.start_week_on,
        dateFormat: r.date_format,
        timeFormat: r.time_format,
        defaultCurrency: r.default_currency,
      };
    } catch {
      return defaults;
    }
  }

  async saveSettings(tenantId: string, prefs: Partial<LocalizationPreferences>): Promise<LocalizationPreferences> {
    const current = await this.getSettings(tenantId);
    const next: LocalizationPreferences = { ...current, ...prefs, tenantId };
    if (this.hasDb()) {
      await this.dbService!.query(
        `INSERT INTO tenant_localization_settings
         (tenant_id, active_locale, timezone, start_week_on, date_format, time_format, default_currency, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
         ON CONFLICT (tenant_id) DO UPDATE
         SET active_locale = EXCLUDED.active_locale, timezone = EXCLUDED.timezone,
             start_week_on = EXCLUDED.start_week_on, date_format = EXCLUDED.date_format,
             time_format = EXCLUDED.time_format, default_currency = EXCLUDED.default_currency,
             updated_at = NOW()`,
        [
          tenantId,
          next.activeLocale,
          next.timezone,
          next.startWeekOn,
          next.dateFormat,
          next.timeFormat,
          next.defaultCurrency,
        ],
        tenantId,
      );
    }
    return next;
  }
}
