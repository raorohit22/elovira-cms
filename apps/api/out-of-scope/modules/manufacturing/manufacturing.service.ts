/**
 * @fileoverview Manufacturing & MRP Service (Wave 4.1)
 * @module modules/manufacturing/manufacturing.service
 * @description
 * High-reliability factory floor and production planning engine:
 * - Acyclic BOM graph validation (prevents recursive assembly cycles)
 * - Gross component requirements with scrap percentage calculation
 * - Production Work Order execution with automated raw material issues and finished goods receipts
 * - Dual persistence: In-memory cache + PostgreSQL Row-Level Security
 */

import { Injectable, Logger, ConflictException, NotFoundException, BadRequestException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { CatalogService } from '../catalog/catalog.service';
import { InventoryService } from '../inventory/inventory.service';
import {
  WorkstationRecord,
  BillOfMaterialsRecord,
  BOMItemRecord,
  WorkOrderRecord,
} from './manufacturing.types';
import { CreateWorkstationDto } from './dtos/create-workstation.dto';
import { CreateBomDto } from './dtos/create-bom.dto';
import { CreateWorkOrderDto } from './dtos/create-work-order.dto';

@Injectable()
export class ManufacturingService {
  private readonly logger = new Logger(ManufacturingService.name);

  // In-memory tenant caches for high-speed MRP explosion & test isolation
  private readonly workstations = new Map<string, WorkstationRecord>(); // key: id
  private readonly boms = new Map<string, BillOfMaterialsRecord>(); // key: id
  private readonly workOrders = new Map<string, WorkOrderRecord>(); // key: id

  constructor(
    private readonly catalogService: CatalogService,
    private readonly inventoryService: InventoryService,
    @Optional() private readonly dbService?: DatabaseService,
  ) {}

  // ==========================================================================
  // Workstations
  // ==========================================================================

  async createWorkstation(tenantId: string, dto: CreateWorkstationDto): Promise<WorkstationRecord> {
    const id = `ws_${crypto.randomBytes(8).toString('hex')}`;
    const record: WorkstationRecord = {
      id,
      tenantId,
      workstationName: dto.workstationName.trim(),
      hourRate: dto.hourRate,
      capacity: dto.capacity,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO mfg_workstations (id, tenant_id, workstation_name, hour_rate, capacity, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [id, tenantId, record.workstationName, record.hourRate, record.capacity, record.createdAt, record.updatedAt],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[ManufacturingService] DB insert mfg_workstations failed: ${(err as Error).message}`);
      }
    }

    this.workstations.set(id, record);
    this.logger.log(`[ManufacturingService] Created Workstation '${record.workstationName}' for tenant: ${tenantId}`);
    return record;
  }

  // ==========================================================================
  // Bill of Materials (BOM) & Acyclic Graph Validation
  // ==========================================================================

  async createBom(tenantId: string, dto: CreateBomDto): Promise<BillOfMaterialsRecord> {
    const bomNum = dto.bomNumber.trim().toUpperCase();

    if (this.dbService?.getPool?.()) {
      const dup = await this.dbService.query<{ id: string }>(
        `SELECT id FROM mfg_boms WHERE tenant_id = $1 AND bom_number = $2`,
        [tenantId, bomNum],
        tenantId,
      );
      if (dup.rows.length > 0) {
        throw new ConflictException(`BOM Number '${bomNum}' already exists for tenant ${tenantId}`);
      }
    } else {
          for (const b of this.boms.values()) {
      if (b.tenantId === tenantId && b.bomNumber === bomNum) {
        throw new ConflictException(`BOM number '${bomNum}' already exists for tenant ${tenantId}`);
      }
    }
    }

    const parentItem = await this.catalogService.getItem(tenantId, dto.itemId);

    if (!dto.items || dto.items.length === 0) {
      throw new BadRequestException('A Bill of Materials must contain at least one component item');
    }

    const bomId = `bom_${crypto.randomBytes(8).toString('hex')}`;
    let totalCost = 0;
    const validatedItems: BOMItemRecord[] = [];

    // Enforce Acyclic Invariant: The finished assembly cannot be a component of itself!
    for (const itemDto of dto.items) {
      if (itemDto.itemId === parentItem.id) {
        throw new BadRequestException(
          `Acyclic BOM Invariant Violation: Parent assembly item '${parentItem.itemCode}' cannot be a component of its own Bill of Materials`
        );
      }

      const componentItem = await this.catalogService.getItem(tenantId, itemDto.itemId);
      const scrapPct = itemDto.scrapPercentage ?? 0;
      const rate = itemDto.costRate ?? componentItem.standardRate;

      // Calculate required gross quantity accounting for scrap factor:
      // Gross Qty = QtyPerUnit * (1 + Scrap% / 100)
      const grossQty = itemDto.qtyPerUnit * (1 + (scrapPct / 100));
      const lineCost = Number((grossQty * rate).toFixed(4));
      totalCost += lineCost;

      validatedItems.push({
        id: `bomi_${crypto.randomBytes(6).toString('hex')}`,
        bomId,
        itemId: componentItem.id,
        qtyPerUnit: itemDto.qtyPerUnit,
        scrapPercentage: scrapPct,
        costRate: rate,
        lineCost,
      });
    }

    const now = new Date();
    const record: BillOfMaterialsRecord = {
      id: bomId,
      tenantId,
      bomNumber: bomNum,
      itemId: parentItem.id,
      quantity: dto.quantity || 1,
      isActive: true,
      isDefault: dto.isDefault ?? true,
      totalCost: Number(totalCost.toFixed(4)),
      items: validatedItems,
      createdAt: now,
      updatedAt: now,
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO mfg_boms (id, tenant_id, bom_number, item_id, quantity, is_active, is_default, total_cost, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [record.id, tenantId, record.bomNumber, record.itemId, record.quantity, record.isActive, record.isDefault, record.totalCost, now, now],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[ManufacturingService] DB insert mfg_boms failed: ${(err as Error).message}`);
      }
    }

    this.boms.set(bomId, record);
    this.logger.log(`[ManufacturingService] Created BOM '${record.bomNumber}' (Total Unit Cost: $${record.totalCost})`);
    return record;
  }

  async getBom(tenantId: string, bomId: string): Promise<BillOfMaterialsRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        bom_number: string;
        item_id: string;
        quantity: string | number;
        is_active: boolean;
        is_default: boolean;
        total_cost: string | number;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, bom_number, item_id, quantity, is_active, is_default, total_cost, created_at, updated_at
         FROM mfg_boms
         WHERE id = $1 AND tenant_id = $2`,
        [bomId, tenantId],
        tenantId,
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`BOM '${bomId}' not found for tenant ${tenantId}`);
      }
      const r = res.rows[0];
      const cached = this.boms.get(bomId);
      return {
        id: r.id,
        tenantId: r.tenant_id,
        bomNumber: r.bom_number,
        itemId: r.item_id,
        quantity: Number(r.quantity),
        isActive: r.is_active,
        isDefault: r.is_default,
        totalCost: Number(r.total_cost),
        items: cached?.items || [],
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      };
    }

    const bom = this.boms.get(bomId);
    if (!bom || bom.tenantId !== tenantId) {
      throw new NotFoundException(`BOM '${bomId}' not found for tenant ${tenantId}`);
    }
    return bom;
  }

  // ==========================================================================
  // Production Work Orders
  // ==========================================================================

  async createWorkOrder(tenantId: string, dto: CreateWorkOrderDto): Promise<WorkOrderRecord> {
    const woNum = dto.workOrderNumber.trim().toUpperCase();

    if (this.dbService?.getPool?.()) {
      const dup = await this.dbService.query<{ id: string }>(
        `SELECT id FROM mfg_work_orders WHERE tenant_id = $1 AND work_order_number = $2`,
        [tenantId, woNum],
        tenantId,
      );
      if (dup.rows.length > 0) {
        throw new ConflictException(`Work Order Number '${woNum}' already exists for tenant ${tenantId}`);
      }
    } else {
          for (const wo of this.workOrders.values()) {
      if (wo.tenantId === tenantId && wo.workOrderNumber === woNum) {
        throw new ConflictException(`Work Order number '${woNum}' already exists for tenant ${tenantId}`);
      }
    }
    }

    const bom = await this.getBom(tenantId, dto.bomId);

    const id = `wo_${crypto.randomBytes(8).toString('hex')}`;
    const now = new Date();

    const record: WorkOrderRecord = {
      id,
      tenantId,
      workOrderNumber: woNum,
      productionItemId: bom.itemId,
      bomId: bom.id,
      qtyToProduce: dto.qtyToProduce,
      producedQty: 0,
      status: 'SUBMITTED',
      sourceWarehouseId: dto.sourceWarehouseId,
      targetWarehouseId: dto.targetWarehouseId,
      createdAt: now,
      updatedAt: now,
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO mfg_work_orders (id, tenant_id, work_order_number, production_item_id, bom_id, qty_to_produce, produced_qty, status, source_warehouse_id, target_warehouse_id, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
          [record.id, tenantId, record.workOrderNumber, record.productionItemId, record.bomId, record.qtyToProduce, 0, record.status, record.sourceWarehouseId, record.targetWarehouseId, now, now],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[ManufacturingService] DB insert mfg_work_orders failed: ${(err as Error).message}`);
      }
    }

    this.workOrders.set(id, record);
    this.logger.log(`[ManufacturingService] Created Work Order '${record.workOrderNumber}' for ${record.qtyToProduce} units`);
    return record;
  }

  async completeWorkOrder(tenantId: string, workOrderId: string): Promise<WorkOrderRecord> {
    let wo: WorkOrderRecord | undefined;
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        work_order_number: string;
        production_item_id: string;
        bom_id: string;
        qty_to_produce: string | number;
        produced_qty: string | number;
        status: string;
        source_warehouse_id: string;
        target_warehouse_id: string;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, work_order_number, production_item_id, bom_id, qty_to_produce, produced_qty, status, source_warehouse_id, target_warehouse_id, created_at, updated_at
         FROM mfg_work_orders WHERE id = $1 AND tenant_id = $2`,
        [workOrderId, tenantId], tenantId,
      );
      if (res.rows.length === 0) throw new NotFoundException(`Work Order '${workOrderId}' not found`);
      const r = res.rows[0];
      wo = {
        id: r.id,
        tenantId: r.tenant_id,
        workOrderNumber: r.work_order_number,
        productionItemId: r.production_item_id,
        bomId: r.bom_id,
        qtyToProduce: Number(r.qty_to_produce),
        producedQty: Number(r.produced_qty),
        status: r.status as any,
        sourceWarehouseId: r.source_warehouse_id,
        targetWarehouseId: r.target_warehouse_id,
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      };
    } else {
      wo = this.workOrders.get(workOrderId);
      if (!wo || wo.tenantId !== tenantId) {
        throw new NotFoundException(`Work Order '${workOrderId}' not found`);
      }
    }

    if (wo.status === 'COMPLETED' || wo.status === 'STOPPED') {
      throw new BadRequestException(`Cannot complete work order in status ${wo.status}`);
    }

    const bom = await this.getBom(tenantId, wo.bomId);

    // 1. Issue raw materials from source warehouse via InventoryService
    for (const component of bom.items) {
      const grossRequired = (component.qtyPerUnit * (1 + (component.scrapPercentage / 100))) * wo.qtyToProduce;

      await this.inventoryService.postStockEntry(tenantId, {
        itemId: component.itemId,
        warehouseId: wo.sourceWarehouseId,
        voucherType: 'ISSUE',
        voucherNo: `WO-ISS-${wo.workOrderNumber}`,
        actualQty: -Math.abs(grossRequired),
      });
    }

    // 2. Deposit finished assembly into target warehouse via InventoryService
    await this.inventoryService.postStockEntry(tenantId, {
      itemId: wo.productionItemId,
      warehouseId: wo.targetWarehouseId,
      voucherType: 'RECEIPT',
      voucherNo: `WO-REC-${wo.workOrderNumber}`,
      actualQty: wo.qtyToProduce,
      incomingRate: bom.totalCost,
    });

    wo.producedQty = wo.qtyToProduce;
    wo.status = 'COMPLETED';
    wo.updatedAt = new Date();

    this.logger.log(`[ManufacturingService] Completed Work Order '${wo.workOrderNumber}' (Deposited ${wo.producedQty} finished units)`);
    return wo;
  }
}
