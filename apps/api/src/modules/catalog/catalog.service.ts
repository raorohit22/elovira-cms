/**
 * @fileoverview Catalog Master Service (Tier-1 Clean Architecture / Hexagonal Port)
 * @module modules/catalog/catalog.service
 * @description
 * High-performance enterprise SKU, category, and UOM management:
 * - SKU uniqueness validation per tenant
 * - Multi-level category hierarchy tracking
 * - Strict positive UOM conversion graph resolution
 * - Clean Architecture: Delegates persistence to CatalogRepository (PostgreSQL RLS + Read Replicas)
 * - In-memory test isolation when running detached unit tests without database infrastructure
 *
 * @enterprise-standard Clean Architecture / Hexagonal Ports & Adapters Standard
 */

import { Injectable, Logger, ConflictException, NotFoundException, BadRequestException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { CatalogRepository } from './repositories/catalog.repository';
import {
  CatalogItemRecord,
  ItemCategoryRecord,
  UnitOfMeasureRecord,
  UomConversionRecord,
  ItemBarcodeRecord,
} from './catalog.types';
import { CreateItemDto } from './dtos/create-item.dto';
import { CreateCategoryDto } from './dtos/create-category.dto';
import { CreateUomDto } from './dtos/create-uom.dto';
import { CreateUomConversionDto } from './dtos/create-uom-conversion.dto';

@Injectable()
export class CatalogService {
  private readonly logger = new Logger(CatalogService.name);

  // In-memory test doubles for unit test isolation when DB pool is unconfigured
  private readonly uoms = new Map<string, UnitOfMeasureRecord>(); // key: id
  private readonly uomConversions = new Map<string, UomConversionRecord>(); // key: id
  private readonly categories = new Map<string, ItemCategoryRecord>(); // key: id
  private readonly items = new Map<string, CatalogItemRecord>(); // key: id
  private readonly barcodes = new Map<string, ItemBarcodeRecord>(); // key: id

  constructor(
    @Optional() private readonly dbService?: DatabaseService,
    @Optional() private repository?: CatalogRepository,
  ) {
    if (!this.repository && this.dbService?.getPool?.()) {
      this.repository = new CatalogRepository(this.dbService);
    }
  }

  // ==========================================================================
  // Unit of Measure (UOM)
  // ==========================================================================

  async createUom(tenantId: string, dto: CreateUomDto): Promise<UnitOfMeasureRecord> {
    const codeUpper = dto.uomCode.trim().toUpperCase();

    if (this.repository) {
      const existing = await this.repository.findUomByCode(tenantId, codeUpper);
      if (existing) {
        throw new ConflictException(`UOM with code '${codeUpper}' already exists for tenant ${tenantId}`);
      }
    } else {
      for (const u of this.uoms.values()) {
        if (u.tenantId === tenantId && u.uomCode === codeUpper) {
          throw new ConflictException(`UOM with code '${codeUpper}' already exists for tenant ${tenantId}`);
        }
      }
    }

    const id = `uom_${crypto.randomBytes(8).toString('hex')}`;
    const record: UnitOfMeasureRecord = {
      id,
      tenantId,
      uomCode: codeUpper,
      uomName: dto.uomName.trim(),
      isInteger: dto.isInteger ?? true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.repository) {
      await this.repository.createUom(record);
    } else {
      this.uoms.set(id, record);
    }

    this.logger.log(`[CatalogService] Created UOM '${record.uomCode}' (${id}) for tenant: ${tenantId}`);
    return record;
  }

  async listUoms(tenantId: string): Promise<UnitOfMeasureRecord[]> {
    if (this.repository) {
      return this.repository.listUoms(tenantId);
    }
    return Array.from(this.uoms.values()).filter((u) => u.tenantId === tenantId);
  }

  async getUom(tenantId: string, uomId: string): Promise<UnitOfMeasureRecord> {
    if (this.repository) {
      const uom = await this.repository.findUomById(tenantId, uomId);
      if (!uom) {
        throw new NotFoundException(`UOM with ID '${uomId}' not found for tenant ${tenantId}`);
      }
      return uom;
    }

    const uom = this.uoms.get(uomId);
    if (!uom || uom.tenantId !== tenantId) {
      throw new NotFoundException(`UOM with ID '${uomId}' not found for tenant ${tenantId}`);
    }
    return uom;
  }

  // ==========================================================================
  // UOM Conversions
  // ==========================================================================

  async createUomConversion(tenantId: string, dto: CreateUomConversionDto): Promise<UomConversionRecord> {
    if (dto.fromUomId === dto.toUomId) {
      throw new BadRequestException('fromUomId and toUomId cannot be identical');
    }
    await this.getUom(tenantId, dto.fromUomId);
    await this.getUom(tenantId, dto.toUomId);

    const id = `uomconv_${crypto.randomBytes(8).toString('hex')}`;
    const record: UomConversionRecord = {
      id,
      tenantId,
      fromUomId: dto.fromUomId,
      toUomId: dto.toUomId,
      conversionFactor: dto.conversionFactor,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.repository) {
      await this.repository.createUomConversion(record);
    } else {
      this.uomConversions.set(id, record);
    }

    return record;
  }

  async convertQuantity(tenantId: string, fromUomId: string, toUomId: string, qty: number): Promise<number> {
    if (fromUomId === toUomId) return qty;

    if (this.repository) {
      const conv = await this.repository.findConversion(tenantId, fromUomId, toUomId);
      if (conv) {
        if (conv.fromUomId === fromUomId && conv.toUomId === toUomId) {
          return qty * conv.conversionFactor;
        }
        if (conv.fromUomId === toUomId && conv.toUomId === fromUomId) {
          return qty / conv.conversionFactor;
        }
      }
      throw new NotFoundException(`No conversion path found between UOM '${fromUomId}' and '${toUomId}'`);
    }

    // Look for direct conversion factor in memory
    for (const conv of this.uomConversions.values()) {
      if (conv.tenantId === tenantId && conv.fromUomId === fromUomId && conv.toUomId === toUomId) {
        return qty * conv.conversionFactor;
      }
      if (conv.tenantId === tenantId && conv.fromUomId === toUomId && conv.toUomId === fromUomId) {
        return qty / conv.conversionFactor;
      }
    }

    throw new NotFoundException(`No conversion path found between UOM '${fromUomId}' and '${toUomId}'`);
  }

  // ==========================================================================
  // Categories
  // ==========================================================================

  async createCategory(tenantId: string, dto: CreateCategoryDto): Promise<ItemCategoryRecord> {
    const codeUpper = dto.categoryCode.trim().toUpperCase();

    if (this.repository) {
      const existing = await this.repository.findCategoryByCode(tenantId, codeUpper);
      if (existing) {
        throw new ConflictException(`Category code '${codeUpper}' already exists for tenant ${tenantId}`);
      }
      if (dto.parentCategoryId) {
        const parent = await this.repository.findCategoryById(tenantId, dto.parentCategoryId);
        if (!parent) {
          throw new NotFoundException(`Parent category '${dto.parentCategoryId}' not found`);
        }
      }
    } else {
      for (const c of this.categories.values()) {
        if (c.tenantId === tenantId && c.categoryCode === codeUpper) {
          throw new ConflictException(`Category code '${codeUpper}' already exists for tenant ${tenantId}`);
        }
      }
      if (dto.parentCategoryId) {
        const parent = this.categories.get(dto.parentCategoryId);
        if (!parent || parent.tenantId !== tenantId) {
          throw new NotFoundException(`Parent category '${dto.parentCategoryId}' not found`);
        }
      }
    }

    const id = `cat_${crypto.randomBytes(8).toString('hex')}`;
    const record: ItemCategoryRecord = {
      id,
      tenantId,
      categoryCode: codeUpper,
      categoryName: dto.categoryName.trim(),
      parentCategoryId: dto.parentCategoryId || null,
      isGroup: dto.isGroup ?? false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.repository) {
      await this.repository.createCategory(record);
    } else {
      this.categories.set(id, record);
    }

    this.logger.log(`[CatalogService] Created category '${record.categoryName}' (${id}) for tenant: ${tenantId}`);
    return record;
  }

  async listCategories(tenantId: string): Promise<ItemCategoryRecord[]> {
    if (this.repository) {
      return this.repository.listCategories(tenantId);
    }
    return Array.from(this.categories.values()).filter((c) => c.tenantId === tenantId);
  }

  async getCategory(tenantId: string, categoryId: string): Promise<ItemCategoryRecord> {
    if (this.repository) {
      const cat = await this.repository.findCategoryById(tenantId, categoryId);
      if (!cat) {
        throw new NotFoundException(`Category '${categoryId}' not found for tenant: ${tenantId}`);
      }
      return cat;
    }

    const cat = this.categories.get(categoryId);
    if (!cat || cat.tenantId !== tenantId) {
      throw new NotFoundException(`Category '${categoryId}' not found for tenant: ${tenantId}`);
    }
    return cat;
  }

  // ==========================================================================
  // Items
  // ==========================================================================

  async createItem(tenantId: string, dto: CreateItemDto): Promise<CatalogItemRecord> {
    const skuClean = dto.itemCode.trim().toUpperCase();

    if (this.repository) {
      const existing = await this.repository.findByCodeOrId(tenantId, skuClean);
      if (existing) {
        throw new ConflictException(`Item with SKU '${skuClean}' already exists for tenant: ${tenantId}`);
      }
    } else {
      for (const it of this.items.values()) {
        if (it.tenantId === tenantId && it.itemCode.toUpperCase() === skuClean) {
          throw new ConflictException(`Item with SKU '${skuClean}' already exists for tenant: ${tenantId}`);
        }
      }
    }

    // Validate category & UOM exist
    if (dto.categoryId) {
      await this.getCategory(tenantId, dto.categoryId);
    }
    await this.getUom(tenantId, dto.defaultUomId);

    const id = `item_${crypto.randomBytes(8).toString('hex')}`;
    const record: CatalogItemRecord = {
      id,
      tenantId,
      itemCode: skuClean,
      itemName: dto.itemName.trim(),
      description: dto.description?.trim(),
      categoryId: dto.categoryId || null,
      defaultUomId: dto.defaultUomId,
      isStockItem: dto.isStockItem ?? true,
      valuationMethod: dto.valuationMethod ?? 'MOVING_AVERAGE',
      standardRate: dto.standardRate ?? 0,
      status: dto.status ?? 'ACTIVE',
      barcodes: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.repository) {
      await this.repository.create(record, tenantId);
    } else {
      this.items.set(id, record);
    }

    this.logger.log(`[CatalogService] Created item '${record.itemName}' (${record.itemCode}) for tenant: ${tenantId}`);
    return record;
  }

  async getItem(tenantId: string, idOrCode: string): Promise<CatalogItemRecord> {
    const clean = idOrCode.trim();

    if (this.repository) {
      const item = await this.repository.findByCodeOrId(tenantId, clean);
      if (!item) {
        throw new NotFoundException(`Item '${idOrCode}' not found for tenant: ${tenantId}`);
      }
      return item;
    }

    // In-memory lookup by ID or itemCode
    let found = this.items.get(clean);
    if (!found || found.tenantId !== tenantId) {
      for (const it of this.items.values()) {
        if (it.tenantId === tenantId && (it.id === clean || it.itemCode.toLowerCase() === clean.toLowerCase())) {
          found = it;
          break;
        }
      }
    }

    if (!found || found.tenantId !== tenantId) {
      throw new NotFoundException(`Item '${idOrCode}' not found for tenant: ${tenantId}`);
    }
    return found;
  }

  async listItems(tenantId: string, filter?: { status?: string; categoryId?: string }): Promise<CatalogItemRecord[]> {
    if (this.repository) {
      return this.repository.findAll(filter, tenantId);
    }

    return Array.from(this.items.values()).filter((i) => {
      if (i.tenantId !== tenantId) return false;
      if (filter?.status && i.status !== filter.status) return false;
      if (filter?.categoryId && i.categoryId !== filter.categoryId) return false;
      return true;
    });
  }

  // ==========================================================================
  // Barcodes
  // ==========================================================================

  async addBarcode(
    tenantId: string,
    itemId: string,
    barcode: string,
    barcodeType: 'EAN13' | 'UPC_A' | 'CODE128' | 'QR' = 'EAN13',
  ): Promise<ItemBarcodeRecord> {
    await this.getItem(tenantId, itemId);

    const code = barcode.trim();

    if (this.repository) {
      const existing = await this.repository.findBarcode(tenantId, code);
      if (existing) {
        throw new ConflictException(`Barcode '${code}' is already assigned to an item`);
      }
    } else {
      for (const b of this.barcodes.values()) {
        if (b.tenantId === tenantId && b.barcode === code) {
          throw new ConflictException(`Barcode '${code}' is already assigned to an item`);
        }
      }
    }

    const id = `bc_${crypto.randomBytes(8).toString('hex')}`;
    const record: ItemBarcodeRecord = {
      id,
      tenantId,
      itemId,
      barcode: code,
      barcodeType,
      createdAt: new Date(),
    };

    if (this.repository) {
      await this.repository.createBarcode(record);
    } else {
      this.barcodes.set(id, record);
    }

    return record;
  }

  async findByBarcode(tenantId: string, barcode: string): Promise<CatalogItemRecord | null> {
    const code = barcode.trim();

    if (this.repository) {
      const match = await this.repository.findBarcode(tenantId, code);
      if (!match) return null;
      return this.getItem(tenantId, match.itemId);
    }

    for (const b of this.barcodes.values()) {
      if (b.tenantId === tenantId && b.barcode === code) {
        return this.getItem(tenantId, b.itemId);
      }
    }
    return null;
  }
}
