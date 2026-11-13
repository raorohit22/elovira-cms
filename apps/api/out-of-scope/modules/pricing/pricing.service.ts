/**
 * @fileoverview Tax & Pricing Engine Service (Wave 2.1)
 * @module modules/pricing/pricing.service
 * @description
 * High-performance enterprise pricing & sales tax calculation:
 * - Dynamic price list lookups by Currency, Buying/Selling purpose, and Item UOM
 * - Line net amount calculation with tiered discount percentage support
 * - Regional VAT/GST/Sales Tax breakdown computation
 * - Dual persistence: PostgreSQL Row-Level Security as production source of truth + in-memory test doubles
 */

import { Injectable, Logger, ConflictException, NotFoundException, BadRequestException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { CatalogService } from '../catalog/catalog.service';
import {
  PriceListRecord,
  ItemPriceRecord,
  TaxRuleRecord,
  TaxCalculationResult,
} from './pricing.types';
import { CreatePriceListDto } from './dtos/create-price-list.dto';
import { SetItemPriceDto } from './dtos/set-item-price.dto';
import { CreateTaxRuleDto } from './dtos/create-tax-rule.dto';

@Injectable()
export class PricingService {
  private readonly logger = new Logger(PricingService.name);

  // In-memory tenant caches for high-speed calculation & test isolation
  private readonly priceLists = new Map<string, PriceListRecord>(); // key: id
  private readonly itemPrices = new Map<string, ItemPriceRecord>(); // key: `${tenantId}:${priceListId}:${itemId}:${uomId}`
  private readonly taxRules = new Map<string, TaxRuleRecord>(); // key: id

  constructor(
    private readonly catalogService: CatalogService,
    @Optional() private readonly dbService?: DatabaseService,
  ) {}

  // ==========================================================================
  // Price Lists
  // ==========================================================================

  async createPriceList(tenantId: string, dto: CreatePriceListDto): Promise<PriceListRecord> {
    const nameUpper = dto.priceListName.trim().toUpperCase();

    if (this.dbService?.getPool?.()) {
      const existing = await this.dbService.query<{ id: string }>(
        `SELECT id FROM prc_price_lists WHERE tenant_id = $1 AND UPPER(price_list_name) = $2`,
        [tenantId, nameUpper],
        tenantId,
      );
      if (existing.rows.length > 0) {
        throw new ConflictException(`Price list '${nameUpper}' already exists for tenant ${tenantId}`);
      }
    } else {
      for (const pl of this.priceLists.values()) {
        if (pl.tenantId === tenantId && pl.priceListName === nameUpper) {
          throw new ConflictException(`Price list '${nameUpper}' already exists for tenant ${tenantId}`);
        }
      }
    }

    const id = `pl_${crypto.randomBytes(8).toString('hex')}`;
    const record: PriceListRecord = {
      id,
      tenantId,
      priceListName: nameUpper,
      currency: dto.currency.trim().toUpperCase(),
      isBuying: dto.isBuying ?? false,
      isSelling: dto.isSelling ?? true,
      isActive: dto.isActive ?? true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO prc_price_lists (id, tenant_id, price_list_name, currency, is_buying, is_selling, is_active, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [id, tenantId, record.priceListName, record.currency, record.isBuying, record.isSelling, record.isActive, record.createdAt, record.updatedAt],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[PricingService] DB insert prc_price_lists failed: ${(err as Error).message}`);
      }
    }

    this.priceLists.set(id, record);
    this.logger.log(`[PricingService] Created price list '${record.priceListName}' (${id}) for tenant: ${tenantId}`);
    return record;
  }

  async getPriceList(tenantId: string, priceListId: string): Promise<PriceListRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        price_list_name: string;
        currency: string;
        is_buying: boolean;
        is_selling: boolean;
        is_active: boolean;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, price_list_name, currency, is_buying, is_selling, is_active, created_at, updated_at
         FROM prc_price_lists
         WHERE id = $1 AND tenant_id = $2`,
        [priceListId, tenantId],
        tenantId,
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`Price list '${priceListId}' not found for tenant ${tenantId}`);
      }
      const r = res.rows[0];
      return {
        id: r.id,
        tenantId: r.tenant_id,
        priceListName: r.price_list_name,
        currency: r.currency,
        isBuying: r.is_buying,
        isSelling: r.is_selling,
        isActive: r.is_active,
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      };
    }

    const pl = this.priceLists.get(priceListId);
    if (!pl || pl.tenantId !== tenantId) {
      throw new NotFoundException(`Price list '${priceListId}' not found for tenant ${tenantId}`);
    }
    return pl;
  }

  async listPriceLists(tenantId: string): Promise<PriceListRecord[]> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        price_list_name: string;
        currency: string;
        is_buying: boolean;
        is_selling: boolean;
        is_active: boolean;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, price_list_name, currency, is_buying, is_selling, is_active, created_at, updated_at
         FROM prc_price_lists
         WHERE tenant_id = $1
         ORDER BY price_list_name ASC`,
        [tenantId],
        tenantId,
      );
      return res.rows.map((r) => ({
        id: r.id,
        tenantId: r.tenant_id,
        priceListName: r.price_list_name,
        currency: r.currency,
        isBuying: r.is_buying,
        isSelling: r.is_selling,
        isActive: r.is_active,
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      }));
    }

    return Array.from(this.priceLists.values()).filter((pl) => pl.tenantId === tenantId);
  }

  // ==========================================================================
  // Item Prices
  // ==========================================================================

  private getItemPriceKey(tenantId: string, priceListId: string, itemId: string, uomId: string): string {
    return `${tenantId}:${priceListId}:${itemId}:${uomId}`;
  }

  async setItemPrice(tenantId: string, dto: SetItemPriceDto): Promise<ItemPriceRecord> {
    await this.getPriceList(tenantId, dto.priceListId);
    await this.catalogService.getItem(tenantId, dto.itemId);
    await this.catalogService.getUom(tenantId, dto.uomId);

    const key = this.getItemPriceKey(tenantId, dto.priceListId, dto.itemId, dto.uomId);
    let existingId: string | undefined;
    let createdAt = new Date();
    const now = new Date();

    if (this.dbService?.getPool?.()) {
      const dbRes = await this.dbService.query<{ id: string; created_at: Date }>(
        `SELECT id, created_at FROM prc_item_prices WHERE tenant_id = $1 AND price_list_id = $2 AND item_id = $3 AND uom_id = $4`,
        [tenantId, dto.priceListId, dto.itemId, dto.uomId],
        tenantId,
      );
      if (dbRes.rows.length > 0) {
        existingId = dbRes.rows[0].id;
        createdAt = new Date(dbRes.rows[0].created_at);
      }
    } else {
      const existing = this.itemPrices.get(key);
      if (existing) {
        existingId = existing.id;
        createdAt = existing.createdAt;
      }
    }
    const id = existingId || `ip_${crypto.randomBytes(8).toString('hex')}`;

    const record: ItemPriceRecord = {
      id,
      tenantId,
      priceListId: dto.priceListId,
      itemId: dto.itemId,
      uomId: dto.uomId,
      rate: Number(dto.rate.toFixed(4)),
      createdAt,
      updatedAt: now,
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO prc_item_prices (id, tenant_id, price_list_id, item_id, uom_id, rate, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           ON CONFLICT (tenant_id, price_list_id, item_id, uom_id) DO UPDATE
           SET rate = EXCLUDED.rate, updated_at = EXCLUDED.updated_at`,
          [id, tenantId, record.priceListId, record.itemId, record.uomId, record.rate, record.createdAt, record.updatedAt],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[PricingService] DB setItemPrice failed: ${(err as Error).message}`);
      }
    }

    this.itemPrices.set(key, record);
    this.logger.log(`[PricingService] Set price for item ${dto.itemId} in ${dto.priceListId}: $${record.rate}`);
    return record;
  }

  async getItemPrice(tenantId: string, priceListId: string, itemId: string, uomId: string): Promise<ItemPriceRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        price_list_id: string;
        item_id: string;
        uom_id: string;
        rate: string | number;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, price_list_id, item_id, uom_id, rate, created_at, updated_at
         FROM prc_item_prices
         WHERE tenant_id = $1 AND price_list_id = $2 AND item_id = $3 AND uom_id = $4`,
        [tenantId, priceListId, itemId, uomId],
        tenantId,
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`Item price not found in price list '${priceListId}' for item '${itemId}'`);
      }
      const r = res.rows[0];
      return {
        id: r.id,
        tenantId: r.tenant_id,
        priceListId: r.price_list_id,
        itemId: r.item_id,
        uomId: r.uom_id,
        rate: Number(r.rate),
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      };
    }

    const key = this.getItemPriceKey(tenantId, priceListId, itemId, uomId);
    const ip = this.itemPrices.get(key);
    if (!ip || ip.tenantId !== tenantId) {
      throw new NotFoundException(`Item price not found in price list '${priceListId}' for item '${itemId}'`);
    }
    return ip;
  }

  // ==========================================================================
  // Tax Rules
  // ==========================================================================

  async createTaxRule(tenantId: string, dto: CreateTaxRuleDto): Promise<TaxRuleRecord> {
    const codeUpper = dto.taxCode.trim().toUpperCase();

    if (this.dbService?.getPool?.()) {
      const existing = await this.dbService.query<{ id: string }>(
        `SELECT id FROM prc_tax_rules WHERE tenant_id = $1 AND tax_code = $2`,
        [tenantId, codeUpper],
        tenantId,
      );
      if (existing.rows.length > 0) {
        throw new ConflictException(`Tax rule '${codeUpper}' already exists for tenant ${tenantId}`);
      }
    } else {
      for (const r of this.taxRules.values()) {
        if (r.tenantId === tenantId && r.taxCode === codeUpper) {
          throw new ConflictException(`Tax rule '${codeUpper}' already exists for tenant ${tenantId}`);
        }
      }
    }

    const id = `tax_${crypto.randomBytes(8).toString('hex')}`;
    const record: TaxRuleRecord = {
      id,
      tenantId,
      taxCode: codeUpper,
      taxName: dto.taxName.trim(),
      taxType: dto.taxType,
      ratePercent: Number(dto.ratePercent.toFixed(2)),
      accountCode: dto.accountCode?.trim(),
      isDefault: dto.isDefault ?? false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO prc_tax_rules (id, tenant_id, tax_code, tax_name, tax_type, rate_percent, account_code, is_default, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [id, tenantId, record.taxCode, record.taxName, record.taxType, record.ratePercent, record.accountCode, record.isDefault, record.createdAt, record.updatedAt],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[PricingService] DB insert prc_tax_rules failed: ${(err as Error).message}`);
      }
    }

    this.taxRules.set(id, record);
    this.logger.log(`[PricingService] Created Tax Rule '${record.taxCode}' (${record.ratePercent}%) for tenant: ${tenantId}`);
    return record;
  }

  async listTaxRules(tenantId: string): Promise<TaxRuleRecord[]> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        tax_code: string;
        tax_name: string;
        tax_type: any;
        rate_percent: string | number;
        account_code: string | null;
        is_default: boolean;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, tax_code, tax_name, tax_type, rate_percent, account_code, is_default, created_at, updated_at
         FROM prc_tax_rules
         WHERE tenant_id = $1
         ORDER BY tax_code ASC`,
        [tenantId],
        tenantId,
      );
      return res.rows.map((r) => ({
        id: r.id,
        tenantId: r.tenant_id,
        taxCode: r.tax_code,
        taxName: r.tax_name,
        taxType: r.tax_type,
        ratePercent: Number(r.rate_percent),
        accountCode: r.account_code || undefined,
        isDefault: r.is_default,
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      }));
    }

    return Array.from(this.taxRules.values()).filter((r) => r.tenantId === tenantId);
  }

  // ==========================================================================
  // Price & Tax Calculation Engine
  // ==========================================================================

  async calculatePriceAndTax(
    tenantId: string,
    params: {
      priceListId: string;
      itemId: string;
      uomId: string;
      quantity: number;
      discountPercent?: number;
      taxCodes?: string[];
    },
  ): Promise<TaxCalculationResult> {
    if (params.quantity <= 0) {
      throw new BadRequestException('Calculation quantity must be greater than zero');
    }

    const priceRecord = await this.getItemPrice(
      tenantId,
      params.priceListId,
      params.itemId,
      params.uomId,
    );

    const unitPrice = priceRecord.rate;
    const grossAmount = unitPrice * params.quantity;
    const discountPercent = params.discountPercent ?? 0;
    if (discountPercent < 0 || discountPercent > 100) {
      throw new BadRequestException('Discount percent must be between 0 and 100');
    }

    const netTaxableAmount = Number((grossAmount * (1 - discountPercent / 100)).toFixed(2));

    let taxAmount = 0;
    const taxBreakdown: TaxCalculationResult['taxBreakdown'] = [];

    const allTaxRules = await this.listTaxRules(tenantId);
    for (const rule of allTaxRules) {
      if (params.taxCodes?.includes(rule.taxCode) || (!params.taxCodes && rule.isDefault)) {
        const lineTax = Number(((netTaxableAmount * rule.ratePercent) / 100).toFixed(2));
        taxAmount += lineTax;
        taxBreakdown.push({
          taxCode: rule.taxCode,
          ratePercent: rule.ratePercent,
          amount: lineTax,
        });
      }
    }

    const grandTotal = Number((netTaxableAmount + taxAmount).toFixed(2));

    return {
      unitPrice,
      quantity: params.quantity,
      discountPercent,
      netTaxableAmount,
      taxAmount: Number(taxAmount.toFixed(2)),
      grandTotal,
      taxBreakdown,
    };
  }
}
