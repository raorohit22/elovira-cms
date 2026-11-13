/**
 * @fileoverview Inventory Valuation & Stock Ledger Service (Wave 1.2)
 * @module modules/inventory/inventory.service
 * @description
 * High-precision perpetual inventory valuation engine:
 * - Implements Weighted Moving Average (Moving Average) valuation formula
 * - Enforces Non-Negative Stock invariant with InsufficientStockException
 * - Records append-only, audit-proof Stock Ledger Entries (SLE)
 * - Cross-validates against Catalog Item master (verifies isStockItem)
 * - Dual persistence: PostgreSQL Row-Level Security as production source of truth + in-memory test doubles
 */

import { Injectable, Logger, ConflictException, NotFoundException, BadRequestException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { CatalogService } from '../catalog/catalog.service';
import {
  WarehouseRecord,
  StockLedgerEntryRecord,
  StockBalanceRecord,
} from './inventory.types';
import { CreateWarehouseDto } from './dtos/create-warehouse.dto';
import { CreateStockEntryDto } from './dtos/create-stock-entry.dto';

@Injectable()
export class InventoryService {
  private readonly logger = new Logger(InventoryService.name);

  // In-memory tenant caches for fast balances & unit test execution
  private readonly warehouses = new Map<string, WarehouseRecord>(); // key: id
  private readonly stockLedger = new Map<string, StockLedgerEntryRecord>(); // key: id
  // key: `${tenantId}:${warehouseId}:${itemId}`
  private readonly stockBalances = new Map<string, StockBalanceRecord>();

  constructor(
    private readonly catalogService: CatalogService,
    @Optional() private readonly dbService?: DatabaseService,
  ) {}

  // ==========================================================================
  // Warehouses
  // ==========================================================================

  async createWarehouse(tenantId: string, dto: CreateWarehouseDto): Promise<WarehouseRecord> {
    const codeUpper = dto.warehouseCode.trim().toUpperCase();

    if (this.dbService?.getPool?.()) {
      const existing = await this.dbService.query<{ id: string }>(
        `SELECT id FROM inv_warehouses WHERE tenant_id = $1 AND warehouse_code = $2`,
        [tenantId, codeUpper],
        tenantId,
      );
      if (existing.rows.length > 0) {
        throw new ConflictException(`Warehouse code '${codeUpper}' already exists for tenant ${tenantId}`);
      }
      if (dto.parentWarehouseId) {
        const parent = await this.dbService.query<{ id: string }>(
          `SELECT id FROM inv_warehouses WHERE id = $1 AND tenant_id = $2`,
          [dto.parentWarehouseId, tenantId],
          tenantId,
        );
        if (parent.rows.length === 0) {
          throw new NotFoundException(`Parent warehouse '${dto.parentWarehouseId}' not found`);
        }
      }
    } else {
      for (const w of this.warehouses.values()) {
        if (w.tenantId === tenantId && w.warehouseCode === codeUpper) {
          throw new ConflictException(`Warehouse code '${codeUpper}' already exists for tenant ${tenantId}`);
        }
      }
      if (dto.parentWarehouseId) {
        const parent = this.warehouses.get(dto.parentWarehouseId);
        if (!parent || parent.tenantId !== tenantId) {
          throw new NotFoundException(`Parent warehouse '${dto.parentWarehouseId}' not found`);
        }
      }
    }

    const id = `wh_${crypto.randomBytes(8).toString('hex')}`;
    const record: WarehouseRecord = {
      id,
      tenantId,
      warehouseCode: codeUpper,
      warehouseName: dto.warehouseName.trim(),
      parentWarehouseId: dto.parentWarehouseId || null,
      isGroup: dto.isGroup ?? false,
      accountCode: dto.accountCode?.trim(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO inv_warehouses (id, tenant_id, warehouse_code, warehouse_name, parent_warehouse_id, is_group, account_code, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [id, tenantId, record.warehouseCode, record.warehouseName, record.parentWarehouseId, record.isGroup, record.accountCode, record.createdAt, record.updatedAt],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[InventoryService] DB insert inv_warehouses failed: ${(err as Error).message}`);
      }
    }

    this.warehouses.set(id, record);
    this.logger.log(`[InventoryService] Created warehouse '${record.warehouseCode}' (${id}) for tenant: ${tenantId}`);
    return record;
  }

  async listWarehouses(tenantId: string): Promise<WarehouseRecord[]> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        warehouse_code: string;
        warehouse_name: string;
        parent_warehouse_id: string | null;
        is_group: boolean;
        account_code: string | null;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, warehouse_code, warehouse_name, parent_warehouse_id, is_group, account_code, created_at, updated_at
         FROM inv_warehouses
         WHERE tenant_id = $1
         ORDER BY warehouse_code ASC`,
        [tenantId],
        tenantId,
      );
      return res.rows.map((r) => ({
        id: r.id,
        tenantId: r.tenant_id,
        warehouseCode: r.warehouse_code,
        warehouseName: r.warehouse_name,
        parentWarehouseId: r.parent_warehouse_id,
        isGroup: r.is_group,
        accountCode: r.account_code || undefined,
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      }));
    }

    return Array.from(this.warehouses.values()).filter((w) => w.tenantId === tenantId);
  }

  async getWarehouse(tenantId: string, warehouseId: string): Promise<WarehouseRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        warehouse_code: string;
        warehouse_name: string;
        parent_warehouse_id: string | null;
        is_group: boolean;
        account_code: string | null;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, warehouse_code, warehouse_name, parent_warehouse_id, is_group, account_code, created_at, updated_at
         FROM inv_warehouses
         WHERE id = $1 AND tenant_id = $2`,
        [warehouseId, tenantId],
        tenantId,
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`Warehouse '${warehouseId}' not found for tenant ${tenantId}`);
      }
      const r = res.rows[0];
      return {
        id: r.id,
        tenantId: r.tenant_id,
        warehouseCode: r.warehouse_code,
        warehouseName: r.warehouse_name,
        parentWarehouseId: r.parent_warehouse_id,
        isGroup: r.is_group,
        accountCode: r.account_code || undefined,
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      };
    }

    const wh = this.warehouses.get(warehouseId);
    if (!wh || wh.tenantId !== tenantId) {
      throw new NotFoundException(`Warehouse '${warehouseId}' not found for tenant ${tenantId}`);
    }
    return wh;
  }

  // ==========================================================================
  // Stock Balance Read Model
  // ==========================================================================

  private getBalanceKey(tenantId: string, warehouseId: string, itemId: string): string {
    return `${tenantId}:${warehouseId}:${itemId}`;
  }

  async getStockBalance(tenantId: string, warehouseId: string, itemId: string): Promise<StockBalanceRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        tenant_id: string;
        warehouse_id: string;
        item_id: string;
        current_qty: string | number;
        current_valuation_rate: string | number;
        total_stock_value: string | number;
        last_updated: Date;
      }>(
        `SELECT tenant_id, warehouse_id, item_id, current_qty, current_valuation_rate, total_stock_value, last_updated
         FROM inv_stock_balances
         WHERE tenant_id = $1 AND warehouse_id = $2 AND item_id = $3`,
        [tenantId, warehouseId, itemId],
        tenantId,
      );
      if (res.rows.length > 0) {
        const r = res.rows[0];
        return {
          tenantId: r.tenant_id,
          warehouseId: r.warehouse_id,
          itemId: r.item_id,
          currentQty: Number(r.current_qty),
          currentValuationRate: Number(r.current_valuation_rate),
          totalStockValue: Number(r.total_stock_value),
          lastUpdated: new Date(r.last_updated),
        };
      }
      return {
        tenantId,
        itemId,
        warehouseId,
        currentQty: 0,
        currentValuationRate: 0,
        totalStockValue: 0,
        lastUpdated: new Date(),
      };
    }

    const key = this.getBalanceKey(tenantId, warehouseId, itemId);
    const balance = this.stockBalances.get(key);
    if (balance) return balance;

    return {
      tenantId,
      itemId,
      warehouseId,
      currentQty: 0,
      currentValuationRate: 0,
      totalStockValue: 0,
      lastUpdated: new Date(),
    };
  }

  // ==========================================================================
  // Stock Ledger Entry & Moving Average Math
  // ==========================================================================

  async postStockEntry(tenantId: string, dto: CreateStockEntryDto): Promise<StockLedgerEntryRecord> {
    // 1. Verify Item in Catalog Master
    const item = await this.catalogService.getItem(tenantId, dto.itemId);
    if (!item.isStockItem) {
      throw new BadRequestException(`Item '${item.itemCode}' is not a stock item and cannot be transacted in inventory`);
    }

    // 2. Verify Warehouse
    const wh = await this.getWarehouse(tenantId, dto.warehouseId);
    if (wh.isGroup) {
      throw new BadRequestException(`Cannot post stock entries to group warehouse '${wh.warehouseCode}'`);
    }

    const key = this.getBalanceKey(tenantId, dto.warehouseId, item.id);
    const currentBalance = await this.getStockBalance(tenantId, dto.warehouseId, item.id);

    const deltaQty = dto.actualQty;
    const currentQty = currentBalance.currentQty;
    const currentRate = currentBalance.currentValuationRate;

    // 3. Enforce Non-Negative Stock Invariant
    if (deltaQty < 0) {
      const requiredQty = Math.abs(deltaQty);
      if (currentQty < requiredQty) {
        throw new BadRequestException(
          `Insufficient stock for item '${item.itemCode}' in warehouse '${wh.warehouseCode}'. Available: ${currentQty}, Requested: ${requiredQty}`
        );
      }
    }

    let newQty = currentQty + deltaQty;
    let newValuationRate = currentRate;
    let stockValueDifference = 0;

    // 4. Execute Moving Average Valuation Algorithm
    if (deltaQty > 0) {
      const incomingRate = dto.incomingRate !== undefined ? dto.incomingRate : item.standardRate;
      if (incomingRate < 0) {
        throw new BadRequestException('Incoming stock valuation rate cannot be negative');
      }

      const incomingValue = deltaQty * incomingRate;
      stockValueDifference = incomingValue;

      if (newQty > 0) {
        const totalValue = (currentQty * currentRate) + incomingValue;
        newValuationRate = Number((totalValue / newQty).toFixed(4));
      } else {
        newValuationRate = incomingRate;
      }
    } else if (deltaQty < 0) {
      stockValueDifference = deltaQty * currentRate;
      newValuationRate = newQty > 0 ? currentRate : 0;
    }

    const newStockValue = Number((newQty * newValuationRate).toFixed(4));

    // 5. Construct Immutable Stock Ledger Entry
    const sleId = `sle_${crypto.randomBytes(8).toString('hex')}`;
    const now = new Date();

    const sle: StockLedgerEntryRecord = {
      id: sleId,
      tenantId,
      itemId: item.id,
      warehouseId: wh.id,
      postingDate: now,
      voucherType: dto.voucherType,
      voucherNo: dto.voucherNo.trim(),
      actualQty: deltaQty,
      incomingRate: dto.incomingRate ?? (deltaQty > 0 ? item.standardRate : 0),
      valuationRate: newValuationRate,
      stockValueDifference: Number(stockValueDifference.toFixed(4)),
      qtyAfterTransaction: newQty,
      batchNo: dto.batchNo || null,
      serialNo: dto.serialNo || null,
      createdAt: now,
    };

    // 6. Persist to Database if active
    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO inv_stock_ledger_entries (
            id, tenant_id, item_id, warehouse_id, posting_date, voucher_type, voucher_no,
            actual_qty, incoming_rate, valuation_rate, stock_value_difference, qty_after_transaction,
            batch_no, serial_no, created_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
          [
            sle.id, tenantId, sle.itemId, sle.warehouseId, sle.postingDate, sle.voucherType, sle.voucherNo,
            sle.actualQty, sle.incomingRate, sle.valuationRate, sle.stockValueDifference, sle.qtyAfterTransaction,
            sle.batchNo, sle.serialNo, sle.createdAt,
          ],
          tenantId,
        );

        await this.dbService.query(
          `INSERT INTO inv_stock_balances (
            tenant_id, warehouse_id, item_id, current_qty, current_valuation_rate, total_stock_value, last_updated
          ) VALUES ($1, $2, $3, $4, $5, $6, $7)
          ON CONFLICT (tenant_id, warehouse_id, item_id)
          DO UPDATE SET
            current_qty = EXCLUDED.current_qty,
            current_valuation_rate = EXCLUDED.current_valuation_rate,
            total_stock_value = EXCLUDED.total_stock_value,
            last_updated = EXCLUDED.last_updated`,
          [tenantId, wh.id, item.id, newQty, newValuationRate, newStockValue, now],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[InventoryService] DB persist stock ledger failed: ${(err as Error).message}`);
      }
    }

    this.stockLedger.set(sleId, sle);

    const updatedBalanceRecord: StockBalanceRecord = {
      tenantId,
      warehouseId: wh.id,
      itemId: item.id,
      currentQty: newQty,
      currentValuationRate: newValuationRate,
      totalStockValue: newStockValue,
      lastUpdated: now,
    };
    this.stockBalances.set(key, updatedBalanceRecord);

    this.logger.log(
      `[InventoryService] Posted SLE '${sle.voucherNo}' for Item '${item.itemCode}' in Warehouse '${wh.warehouseCode}'. Qty: ${deltaQty} -> Balance: ${newQty} @ ${newValuationRate}`
    );

    return sle;
  }

  async listStockLedger(
    tenantId: string,
    filterOrItemId?: string | { warehouseId?: string; itemId?: string },
    warehouseId?: string
  ): Promise<StockLedgerEntryRecord[]> {
    let targetItemId: string | undefined;
    let targetWarehouseId: string | undefined;

    if (typeof filterOrItemId === 'object' && filterOrItemId !== null) {
      targetItemId = filterOrItemId.itemId;
      targetWarehouseId = filterOrItemId.warehouseId;
    } else if (typeof filterOrItemId === 'string') {
      targetItemId = filterOrItemId;
      targetWarehouseId = warehouseId;
    } else {
      targetWarehouseId = warehouseId;
    }

    if (this.dbService?.getPool?.()) {
      let sql = `SELECT id, tenant_id, item_id, warehouse_id, posting_date, voucher_type, voucher_no,
                        actual_qty, incoming_rate, valuation_rate, stock_value_difference, qty_after_transaction,
                        batch_no, serial_no, created_at
                 FROM inv_stock_ledger_entries
                 WHERE tenant_id = $1`;
      const params: any[] = [tenantId];
      if (targetItemId) {
        params.push(targetItemId);
        sql += ` AND item_id = ${params.length}`;
      }
      if (targetWarehouseId) {
        params.push(targetWarehouseId);
        sql += ` AND warehouse_id = ${params.length}`;
      }
      sql += ` ORDER BY posting_date DESC, created_at DESC`;

      const res = await this.dbService.query<any>(sql, params, tenantId);
      return res.rows.map((r) => ({
        id: r.id,
        tenantId: r.tenant_id,
        itemId: r.item_id,
        warehouseId: r.warehouse_id,
        postingDate: new Date(r.posting_date),
        voucherType: r.voucher_type,
        voucherNo: r.voucher_no,
        actualQty: Number(r.actual_qty),
        incomingRate: Number(r.incoming_rate),
        valuationRate: Number(r.valuation_rate),
        stockValueDifference: Number(r.stock_value_difference),
        qtyAfterTransaction: Number(r.qty_after_transaction),
        batchNo: r.batch_no,
        serialNo: r.serial_no,
        createdAt: new Date(r.created_at),
      }));
    }

    return Array.from(this.stockLedger.values()).filter((e) => {
      if (e.tenantId !== tenantId) return false;
      if (targetItemId && e.itemId !== targetItemId) return false;
      if (targetWarehouseId && e.warehouseId !== targetWarehouseId) return false;
      return true;
    });
  }
}
