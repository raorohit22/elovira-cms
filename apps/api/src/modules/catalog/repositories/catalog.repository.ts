/**
 * @fileoverview Catalog Domain PostgreSQL Repository (Tier-1 Clean Architecture)
 * @module modules/catalog/repositories/catalog.repository
 * @description
 * High-performance enterprise repository adapter for Catalog domain entities:
 * - Direct parameterized SQL with forced PostgreSQL Row-Level Security (RLS)
 * - Intelligent Query Routing: SELECT queries routed to Read Replicas
 * - Fail-fast database guarantees: throws DatabaseConnectionException if DB drops
 * - Typed error mapping: translates unique and foreign key violations to HTTP exceptions
 *
 * @enterprise-standard Clean Architecture / Hexagonal Ports & Adapters Standard
 */

import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import { BasePostgresRepository } from '../../../infrastructure/database/base.postgres.repository';
import {
  CatalogItemRecord,
  ItemCategoryRecord,
  UnitOfMeasureRecord,
  UomConversionRecord,
  ItemBarcodeRecord,
} from '../catalog.types';

@Injectable()
export class CatalogRepository extends BasePostgresRepository<CatalogItemRecord> {
  protected readonly tableName = 'cat_items';

  constructor(dbService: DatabaseService) {
    super(dbService, CatalogRepository.name);
  }

  // ==========================================================================
  // Unit of Measure (cat_uoms)
  // ==========================================================================

  async findUomByCode(tenantId: string, uomCode: string): Promise<UnitOfMeasureRecord | null> {
    const res = await this.executeQuery<{
      id: string;
      tenant_id: string;
      uom_code: string;
      uom_name: string;
      is_integer: boolean;
      created_at: Date;
      updated_at: Date;
    }>(
      `SELECT id, tenant_id, uom_code, uom_name, is_integer, created_at, updated_at
       FROM cat_uoms
       WHERE tenant_id = $1 AND uom_code = $2`,
      [tenantId, uomCode],
      tenantId,
    );

    if (res.rows.length === 0) return null;
    const row = res.rows[0];
    return {
      id: row.id,
      tenantId: row.tenant_id,
      uomCode: row.uom_code,
      uomName: row.uom_name,
      isInteger: row.is_integer,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }

  async findUomById(tenantId: string, uomId: string): Promise<UnitOfMeasureRecord | null> {
    const res = await this.executeQuery<{
      id: string;
      tenant_id: string;
      uom_code: string;
      uom_name: string;
      is_integer: boolean;
      created_at: Date;
      updated_at: Date;
    }>(
      `SELECT id, tenant_id, uom_code, uom_name, is_integer, created_at, updated_at
       FROM cat_uoms
       WHERE id = $1 AND tenant_id = $2`,
      [uomId, tenantId],
      tenantId,
    );

    if (res.rows.length === 0) return null;
    const row = res.rows[0];
    return {
      id: row.id,
      tenantId: row.tenant_id,
      uomCode: row.uom_code,
      uomName: row.uom_name,
      isInteger: row.is_integer,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }

  async createUom(record: UnitOfMeasureRecord): Promise<UnitOfMeasureRecord> {
    await this.executeQuery(
      `INSERT INTO cat_uoms (id, tenant_id, uom_code, uom_name, is_integer, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [record.id, record.tenantId, record.uomCode, record.uomName, record.isInteger, record.createdAt, record.updatedAt],
      record.tenantId,
    );
    return record;
  }

  async listUoms(tenantId: string): Promise<UnitOfMeasureRecord[]> {
    const res = await this.executeQuery<{
      id: string;
      tenant_id: string;
      uom_code: string;
      uom_name: string;
      is_integer: boolean;
      created_at: Date;
      updated_at: Date;
    }>(
      `SELECT id, tenant_id, uom_code, uom_name, is_integer, created_at, updated_at
       FROM cat_uoms
       WHERE tenant_id = $1
       ORDER BY uom_code ASC`,
      [tenantId],
      tenantId,
    );

    return res.rows.map((row) => ({
      id: row.id,
      tenantId: row.tenant_id,
      uomCode: row.uom_code,
      uomName: row.uom_name,
      isInteger: row.is_integer,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    }));
  }

  // ==========================================================================
  // UOM Conversions (cat_uom_conversions)
  // ==========================================================================

  async createUomConversion(record: UomConversionRecord): Promise<UomConversionRecord> {
    await this.executeQuery(
      `INSERT INTO cat_uom_conversions (id, tenant_id, from_uom_id, to_uom_id, conversion_factor, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [record.id, record.tenantId, record.fromUomId, record.toUomId, record.conversionFactor, record.createdAt, record.updatedAt],
      record.tenantId,
    );
    return record;
  }

  async findConversion(
    tenantId: string,
    fromUomId: string,
    toUomId: string,
  ): Promise<{ fromUomId: string; toUomId: string; conversionFactor: number } | null> {
    const res = await this.executeQuery<{
      from_uom_id: string;
      to_uom_id: string;
      conversion_factor: string | number;
    }>(
      `SELECT from_uom_id, to_uom_id, conversion_factor
       FROM cat_uom_conversions
       WHERE tenant_id = $1 AND (
         (from_uom_id = $2 AND to_uom_id = $3) OR
         (from_uom_id = $3 AND to_uom_id = $2)
       )`,
      [tenantId, fromUomId, toUomId],
      tenantId,
    );

    if (res.rows.length === 0) return null;
    const row = res.rows[0];
    return {
      fromUomId: row.from_uom_id,
      toUomId: row.to_uom_id,
      conversionFactor: Number(row.conversion_factor),
    };
  }

  async listConversions(tenantId: string): Promise<UomConversionRecord[]> {
    const res = await this.executeQuery<{
      id: string;
      tenant_id: string;
      from_uom_id: string;
      to_uom_id: string;
      conversion_factor: string | number;
      created_at: Date;
      updated_at: Date;
    }>(
      `SELECT id, tenant_id, from_uom_id, to_uom_id, conversion_factor, created_at, updated_at
       FROM cat_uom_conversions
       WHERE tenant_id = $1`,
      [tenantId],
      tenantId,
    );

    return res.rows.map((row) => ({
      id: row.id,
      tenantId: row.tenant_id,
      fromUomId: row.from_uom_id,
      toUomId: row.to_uom_id,
      conversionFactor: Number(row.conversion_factor),
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    }));
  }

  // ==========================================================================
  // Categories (cat_categories)
  // ==========================================================================

  async findCategoryById(tenantId: string, id: string): Promise<ItemCategoryRecord | null> {
    const res = await this.executeQuery<{
      id: string;
      tenant_id: string;
      category_code: string;
      category_name: string;
      parent_category_id: string | null;
      is_group?: boolean;
      created_at: Date;
      updated_at?: Date;
    }>(
      `SELECT id, tenant_id, category_code, category_name, parent_category_id, is_group, created_at, updated_at
       FROM cat_categories
       WHERE tenant_id = $1 AND id = $2`,
      [tenantId, id],
      tenantId,
    );

    if (res.rows.length === 0) return null;
    const row = res.rows[0];
    return {
      id: row.id,
      tenantId: row.tenant_id,
      categoryCode: row.category_code,
      categoryName: row.category_name,
      parentCategoryId: row.parent_category_id,
      isGroup: row.is_group ?? false,
      createdAt: new Date(row.created_at),
      updatedAt: row.updated_at ? new Date(row.updated_at) : new Date(row.created_at),
    };
  }

  async findCategoryByCode(tenantId: string, code: string): Promise<ItemCategoryRecord | null> {
    const res = await this.executeQuery<{
      id: string;
      tenant_id: string;
      category_code: string;
      category_name: string;
      parent_category_id: string | null;
      is_group?: boolean;
      created_at: Date;
      updated_at?: Date;
    }>(
      `SELECT id, tenant_id, category_code, category_name, parent_category_id, is_group, created_at, updated_at
       FROM cat_categories
       WHERE tenant_id = $1 AND category_code = $2`,
      [tenantId, code],
      tenantId,
    );

    if (res.rows.length === 0) return null;
    const row = res.rows[0];
    return {
      id: row.id,
      tenantId: row.tenant_id,
      categoryCode: row.category_code,
      categoryName: row.category_name,
      parentCategoryId: row.parent_category_id,
      isGroup: row.is_group ?? false,
      createdAt: new Date(row.created_at),
      updatedAt: row.updated_at ? new Date(row.updated_at) : new Date(row.created_at),
    };
  }

  async createCategory(record: ItemCategoryRecord): Promise<ItemCategoryRecord> {
    await this.executeQuery(
      `INSERT INTO cat_categories (id, tenant_id, category_code, category_name, parent_category_id, is_group, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        record.id,
        record.tenantId,
        record.categoryCode,
        record.categoryName,
        record.parentCategoryId,
        record.isGroup,
        record.createdAt,
        record.updatedAt,
      ],
      record.tenantId,
    );
    return record;
  }

  async listCategories(tenantId: string): Promise<ItemCategoryRecord[]> {
    const res = await this.executeQuery<{
      id: string;
      tenant_id: string;
      category_code: string;
      category_name: string;
      parent_category_id: string | null;
      is_group?: boolean;
      created_at: Date;
      updated_at?: Date;
    }>(
      `SELECT id, tenant_id, category_code, category_name, parent_category_id, is_group, created_at, updated_at
       FROM cat_categories
       WHERE tenant_id = $1
       ORDER BY category_name ASC`,
      [tenantId],
      tenantId,
    );

    return res.rows.map((row) => ({
      id: row.id,
      tenantId: row.tenant_id,
      categoryCode: row.category_code,
      categoryName: row.category_name,
      parentCategoryId: row.parent_category_id,
      isGroup: row.is_group ?? false,
      createdAt: new Date(row.created_at),
      updatedAt: row.updated_at ? new Date(row.updated_at) : new Date(row.created_at),
    }));
  }

  // ==========================================================================
  // Items (cat_items)
  // ==========================================================================

  async findById(id: string, tenantId?: string): Promise<CatalogItemRecord | null> {
    const res = await this.executeQuery<{
      id: string;
      tenant_id: string;
      item_code: string;
      item_name: string;
      description: string | null;
      category_id: string | null;
      default_uom_id: string;
      is_stock_item: boolean;
      valuation_method: string;
      standard_rate: string | number;
      status: string;
      created_at: Date;
      updated_at: Date;
    }>(
      `SELECT id, tenant_id, item_code, item_name, description, category_id, default_uom_id,
              is_stock_item, valuation_method, standard_rate, status, created_at, updated_at
       FROM cat_items
       WHERE ${tenantId ? 'tenant_id = $1 AND id = $2' : 'id = $1'}`,
      tenantId ? [tenantId, id] : [id],
      tenantId,
    );

    if (res.rows.length === 0) return null;
    const row = res.rows[0];
    const barcodes = tenantId ? await this.findBarcodesByItem(tenantId, row.id) : [];

    return {
      id: row.id,
      tenantId: row.tenant_id,
      itemCode: row.item_code,
      itemName: row.item_name,
      description: row.description || undefined,
      categoryId: row.category_id,
      defaultUomId: row.default_uom_id,
      isStockItem: row.is_stock_item,
      valuationMethod: row.valuation_method as any,
      standardRate: Number(row.standard_rate),
      status: row.status as any,
      barcodes,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }

  async findByCodeOrId(tenantId: string, idOrCode: string): Promise<CatalogItemRecord | null> {
    const res = await this.executeQuery<{
      id: string;
      tenant_id: string;
      item_code: string;
      item_name: string;
      description: string | null;
      category_id: string | null;
      default_uom_id: string;
      is_stock_item: boolean;
      valuation_method: string;
      standard_rate: string | number;
      status: string;
      created_at: Date;
      updated_at: Date;
    }>(
      `SELECT id, tenant_id, item_code, item_name, description, category_id, default_uom_id,
              is_stock_item, valuation_method, standard_rate, status, created_at, updated_at
       FROM cat_items
       WHERE tenant_id = $1 AND (id = $2 OR LOWER(item_code) = LOWER($2))`,
      [tenantId, idOrCode],
      tenantId,
    );

    if (res.rows.length === 0) return null;
    const row = res.rows[0];
    const barcodes = await this.findBarcodesByItem(tenantId, row.id);

    return {
      id: row.id,
      tenantId: row.tenant_id,
      itemCode: row.item_code,
      itemName: row.item_name,
      description: row.description || undefined,
      categoryId: row.category_id,
      defaultUomId: row.default_uom_id,
      isStockItem: row.is_stock_item,
      valuationMethod: row.valuation_method as any,
      standardRate: Number(row.standard_rate),
      status: row.status as any,
      barcodes,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }

  async create(entity: Partial<CatalogItemRecord>, tenantId?: string): Promise<CatalogItemRecord> {
    const item = entity as CatalogItemRecord;
    await this.executeQuery(
      `INSERT INTO cat_items (id, tenant_id, item_code, item_name, description, category_id, default_uom_id,
                            is_stock_item, valuation_method, standard_rate, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
      [
        item.id,
        item.tenantId,
        item.itemCode,
        item.itemName,
        item.description || null,
        item.categoryId || null,
        item.defaultUomId,
        item.isStockItem,
        item.valuationMethod,
        item.standardRate,
        item.status,
        item.createdAt,
        item.updatedAt,
      ],
      item.tenantId,
    );
    return item;
  }

  async update(id: string, entity: Partial<CatalogItemRecord>, tenantId?: string): Promise<CatalogItemRecord> {
    const existing = await this.findById(id, tenantId);
    if (!existing) {
      throw new Error(`Item ${id} not found to update`);
    }

    const updated: CatalogItemRecord = {
      ...existing,
      ...entity,
      updatedAt: new Date(),
    };

    await this.executeQuery(
      `UPDATE cat_items
       SET item_code = $1, item_name = $2, description = $3, category_id = $4, default_uom_id = $5,
           is_stock_item = $6, valuation_method = $7, standard_rate = $8, status = $9, updated_at = $10
       WHERE id = $11 ${tenantId ? 'AND tenant_id = $12' : ''}`,
      tenantId
        ? [
            updated.itemCode,
            updated.itemName,
            updated.description || null,
            updated.categoryId || null,
            updated.defaultUomId,
            updated.isStockItem,
            updated.valuationMethod,
            updated.standardRate,
            updated.status,
            updated.updatedAt,
            id,
            tenantId,
          ]
        : [
            updated.itemCode,
            updated.itemName,
            updated.description || null,
            updated.categoryId || null,
            updated.defaultUomId,
            updated.isStockItem,
            updated.valuationMethod,
            updated.standardRate,
            updated.status,
            updated.updatedAt,
            id,
          ],
      tenantId,
    );

    return updated;
  }

  async delete(id: string, tenantId?: string): Promise<boolean> {
    const res = await this.executeQuery(
      `DELETE FROM cat_items WHERE id = $1 ${tenantId ? 'AND tenant_id = $2' : ''}`,
      tenantId ? [id, tenantId] : [id],
      tenantId,
    );
    return (res.rowCount ?? 0) > 0;
  }

  async findAll(filter?: Record<string, unknown>, tenantId?: string): Promise<CatalogItemRecord[]> {
    const conditions: string[] = [];
    const params: unknown[] = [];
    let pIdx = 1;

    if (tenantId) {
      conditions.push(`tenant_id = $${pIdx++}`);
      params.push(tenantId);
    }

    if (filter?.status) {
      conditions.push(`status = $${pIdx++}`);
      params.push(filter.status);
    }

    if (filter?.categoryId) {
      conditions.push(`category_id = $${pIdx++}`);
      params.push(filter.categoryId);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const res = await this.executeQuery<{
      id: string;
      tenant_id: string;
      item_code: string;
      item_name: string;
      description: string | null;
      category_id: string | null;
      default_uom_id: string;
      is_stock_item: boolean;
      valuation_method: string;
      standard_rate: string | number;
      status: string;
      created_at: Date;
      updated_at: Date;
    }>(
      `SELECT id, tenant_id, item_code, item_name, description, category_id, default_uom_id,
              is_stock_item, valuation_method, standard_rate, status, created_at, updated_at
       FROM cat_items
       ${whereClause}
       ORDER BY item_name ASC`,
      params,
      tenantId,
    );

    return res.rows.map((row) => ({
      id: row.id,
      tenantId: row.tenant_id,
      itemCode: row.item_code,
      itemName: row.item_name,
      description: row.description || undefined,
      categoryId: row.category_id,
      defaultUomId: row.default_uom_id,
      isStockItem: row.is_stock_item,
      valuationMethod: row.valuation_method as any,
      standardRate: Number(row.standard_rate),
      status: row.status as any,
      barcodes: [],
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    }));
  }

  // ==========================================================================
  // Barcodes (cat_barcodes)
  // ==========================================================================

  async findBarcode(tenantId: string, barcode: string): Promise<ItemBarcodeRecord | null> {
    const res = await this.executeQuery<{
      id: string;
      tenant_id: string;
      item_id: string;
      barcode: string;
      barcode_type: string;
      created_at: Date;
    }>(
      `SELECT id, tenant_id, item_id, barcode, barcode_type, created_at
       FROM cat_barcodes
       WHERE tenant_id = $1 AND barcode = $2`,
      [tenantId, barcode],
      tenantId,
    );

    if (res.rows.length === 0) return null;
    const row = res.rows[0];
    return {
      id: row.id,
      tenantId: row.tenant_id,
      itemId: row.item_id,
      barcode: row.barcode,
      barcodeType: row.barcode_type as any,
      createdAt: new Date(row.created_at),
    };
  }

  async findBarcodesByItem(tenantId: string, itemId: string): Promise<ItemBarcodeRecord[]> {
    const res = await this.executeQuery<{
      id: string;
      tenant_id: string;
      item_id: string;
      barcode: string;
      barcode_type: string;
      created_at: Date;
    }>(
      `SELECT id, tenant_id, item_id, barcode, barcode_type, created_at
       FROM cat_barcodes
       WHERE tenant_id = $1 AND item_id = $2`,
      [tenantId, itemId],
      tenantId,
    );

    return res.rows.map((row) => ({
      id: row.id,
      tenantId: row.tenant_id,
      itemId: row.item_id,
      barcode: row.barcode,
      barcodeType: row.barcode_type as any,
      createdAt: new Date(row.created_at),
    }));
  }

  async createBarcode(record: ItemBarcodeRecord): Promise<ItemBarcodeRecord> {
    await this.executeQuery(
      `INSERT INTO cat_barcodes (id, tenant_id, item_id, barcode, barcode_type, created_at)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [record.id, record.tenantId, record.itemId, record.barcode, record.barcodeType, record.createdAt],
      record.tenantId,
    );
    return record;
  }
}
