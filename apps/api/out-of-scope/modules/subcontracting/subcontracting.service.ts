import { Injectable, NotFoundException, BadRequestException, Logger, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { InventoryService } from '../inventory/inventory.service';
import { OutboxService } from '../outbox/outbox.service';
import {
  SubcontractingOrderRecord,
  SuppliedItemRecord,
  SubcontractingReceiptRecord,
} from './subcontracting.types';
import { CreateSubcontractingOrderDto } from './dtos/create-subcontracting-order.dto';
import { TransferSuppliedItemsDto } from './dtos/transfer-supplied-items.dto';
import { ReceiveSubcontractingGoodsDto } from './dtos/receive-subcontracting-goods.dto';

@Injectable()
export class SubcontractingService {
  private readonly logger = new Logger(SubcontractingService.name);

  // In-memory fallback and test store
  private readonly orders = new Map<string, SubcontractingOrderRecord>();
  private readonly receipts = new Map<string, SubcontractingReceiptRecord>();

  constructor(
    @Optional() private readonly inventoryService?: InventoryService,
    @Optional() private readonly outboxService?: OutboxService,
    @Optional() private readonly dbService?: DatabaseService,
  ) {}

  /**
   * Issues a new Subcontracting Order (SCO) with BOM-derived supplied items.
   */
  async createOrder(tenantId: string, dto: CreateSubcontractingOrderDto): Promise<SubcontractingOrderRecord> {
    const id = `sco_${crypto.randomBytes(8).toString('hex')}`;
    const totalServiceAmount = Math.round(dto.qtyToProduce * dto.serviceRate * 100) / 100;

    const suppliedItems: SuppliedItemRecord[] = dto.suppliedItems.map((item) => ({
      id: `si_${crypto.randomBytes(8).toString('hex')}`,
      tenantId,
      scoId: id,
      rawItemId: item.rawItemId,
      requiredQty: item.requiredQty,
      dispatchedQty: 0,
      consumedQty: 0,
      unitCost: item.unitCost,
    }));

    const record: SubcontractingOrderRecord = {
      id,
      tenantId,
      scoNumber: dto.scoNumber,
      supplierId: dto.supplierId,
      finishedItemId: dto.finishedItemId,
      bomId: dto.bomId,
      qtyToProduce: dto.qtyToProduce,
      serviceRate: dto.serviceRate,
      totalServiceAmount,
      sourceWarehouseId: dto.sourceWarehouseId,
      vendorWarehouseId: dto.vendorWarehouseId,
      targetWarehouseId: dto.targetWarehouseId,
      status: 'SUBMITTED',
      suppliedItems,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO subcontracting_orders (id, tenant_id, sco_number, supplier_id, finished_item_id, bom_id, qty_to_produce, service_rate, total_service_amount, source_warehouse_id, vendor_warehouse_id, target_warehouse_id, status)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
          [
            id,
            tenantId,
            dto.scoNumber,
            dto.supplierId,
            dto.finishedItemId,
            dto.bomId,
            dto.qtyToProduce,
            dto.serviceRate,
            totalServiceAmount,
            dto.sourceWarehouseId,
            dto.vendorWarehouseId,
            dto.targetWarehouseId,
            record.status,
          ],
          tenantId,
        );

        for (const item of suppliedItems) {
          await this.dbService.query(
            `INSERT INTO subcontracting_order_supplied_items (id, tenant_id, sco_id, raw_item_id, required_qty, dispatched_qty, consumed_qty, unit_cost)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
            [item.id, tenantId, id, item.rawItemId, item.requiredQty, 0, 0, item.unitCost],
            tenantId,
          );
        }
      } catch (err) {
        this.logger.warn(`[SubcontractingService] DB insert SCO failed: ${(err as Error).message}`);
      }
    }

    this.orders.set(id, record);
    this.logger.log(`[SubcontractingService] Created SCO ${dto.scoNumber} (${id})`);
    return record;
  }

  /**
   * Transfers supplied raw materials from internal stores to vendor transit warehouse.
   */
  async transferMaterials(
    tenantId: string,
    scoId: string,
    dto: TransferSuppliedItemsDto,
  ): Promise<SubcontractingOrderRecord> {
    const order = this.orders.get(scoId);
    if (!order || order.tenantId !== tenantId) {
      throw new NotFoundException(`Subcontracting Order '${scoId}' not found`);
    }

    const item = order.suppliedItems.find((i) => i.rawItemId === dto.rawItemId);
    if (!item) {
      throw new NotFoundException(`Raw material '${dto.rawItemId}' is not in SCO supplied items list`);
    }

    if (item.dispatchedQty + dto.transferQty > item.requiredQty) {
      throw new BadRequestException(
        `Cannot dispatch ${dto.transferQty}. Total dispatched (${item.dispatchedQty + dto.transferQty}) would exceed required (${item.requiredQty})`,
      );
    }

    // Deduct from internal warehouse and add to vendor transit warehouse
    if (this.inventoryService) {
      await this.inventoryService.postStockEntry(tenantId, {
        itemId: dto.rawItemId,
        warehouseId: order.sourceWarehouseId,
        voucherType: 'ISSUE',
        voucherNo: `XFER-OUT-${order.scoNumber}`,
        actualQty: -dto.transferQty,
      });

      await this.inventoryService.postStockEntry(tenantId, {
        itemId: dto.rawItemId,
        warehouseId: order.vendorWarehouseId,
        voucherType: 'RECEIPT',
        voucherNo: `XFER-IN-${order.scoNumber}`,
        actualQty: dto.transferQty,
        incomingRate: item.unitCost,
      });
    }

    item.dispatchedQty += dto.transferQty;
    order.status = 'IN_PROGRESS';
    order.updatedAt = new Date();

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `UPDATE subcontracting_order_supplied_items SET dispatched_qty = $1 WHERE id = $2 AND tenant_id = $3`,
          [item.dispatchedQty, item.id, tenantId],
          tenantId,
        );
        await this.dbService.query(
          `UPDATE subcontracting_orders SET status = 'IN_PROGRESS', updated_at = NOW() WHERE id = $1 AND tenant_id = $2`,
          [scoId, tenantId],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[SubcontractingService] DB update transfer failed: ${(err as Error).message}`);
      }
    }

    this.orders.set(scoId, order);
    return order;
  }

  /**
   * Receives finished assemblies, consumes supplied raw materials from vendor warehouse,
   * capitalizes finished product with composite valuation, and enqueues outbox confirmation.
   */
  async receiveGoods(
    tenantId: string,
    scoId: string,
    dto: ReceiveSubcontractingGoodsDto,
  ): Promise<SubcontractingReceiptRecord> {
    const order = this.orders.get(scoId);
    if (!order || order.tenantId !== tenantId) {
      throw new NotFoundException(`Subcontracting Order '${scoId}' not found`);
    }

    const rejectedQty = dto.rejectedQty || 0;
    const acceptedQty = dto.receivedQty - rejectedQty;

    if (acceptedQty <= 0) {
      throw new BadRequestException('Accepted quantity must be strictly greater than zero');
    }

    // 1. Calculate raw materials consumed and deduct from vendor warehouse
    let totalRawMaterialCost = 0;
    for (const item of order.suppliedItems) {
      const consumptionRatio = acceptedQty / order.qtyToProduce;
      const consumedQty = Math.round(item.requiredQty * consumptionRatio * 10000) / 10000;

      if (consumedQty > item.dispatchedQty) {
        throw new BadRequestException(
          `Insufficient raw material '${item.rawItemId}' in vendor warehouse. Required: ${consumedQty}, Dispatched: ${item.dispatchedQty}`,
        );
      }

      item.consumedQty += consumedQty;
      const lineCost = consumedQty * item.unitCost;
      totalRawMaterialCost += lineCost;

      if (this.inventoryService) {
        await this.inventoryService.postStockEntry(tenantId, {
          itemId: item.rawItemId,
          warehouseId: order.vendorWarehouseId,
          voucherType: 'ISSUE',
          voucherNo: `SCR-CONSUME-${dto.scrNumber}`,
          actualQty: -consumedQty,
        });
      }
    }

    // 2. Compute composite valuation rate: (Raw Materials + Subcontract Service Fee) / Accepted Qty
    const totalServiceCost = Math.round(acceptedQty * order.serviceRate * 100) / 100;
    const totalValuationCost = Math.round((totalRawMaterialCost + totalServiceCost) * 100) / 100;
    const unitValuationRate = Math.round((totalValuationCost / acceptedQty) * 100) / 100;

    // 3. Deposit finished goods in target warehouse
    if (this.inventoryService) {
      await this.inventoryService.postStockEntry(tenantId, {
        itemId: order.finishedItemId,
        warehouseId: order.targetWarehouseId,
        voucherType: 'RECEIPT',
        voucherNo: dto.scrNumber,
        actualQty: acceptedQty,
        incomingRate: unitValuationRate,
      });
    }

    // 4. Update order status
    order.status = 'COMPLETED';
    order.updatedAt = new Date();

    const receiptId = `scr_${crypto.randomBytes(8).toString('hex')}`;
    const receipt: SubcontractingReceiptRecord = {
      id: receiptId,
      tenantId,
      scrNumber: dto.scrNumber,
      scoId,
      supplierId: order.supplierId,
      receivedQty: dto.receivedQty,
      acceptedQty,
      rejectedQty,
      serviceCost: totalServiceCost,
      rawMaterialCost: totalRawMaterialCost,
      totalValuationCost,
      status: 'COMPLETED',
      createdAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO subcontracting_receipts (id, tenant_id, scr_number, sco_id, supplier_id, received_qty, accepted_qty, rejected_qty, service_cost, raw_material_cost, total_valuation_cost, status)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
          [
            receiptId,
            tenantId,
            dto.scrNumber,
            scoId,
            order.supplierId,
            dto.receivedQty,
            acceptedQty,
            rejectedQty,
            totalServiceCost,
            totalRawMaterialCost,
            totalValuationCost,
            'COMPLETED',
          ],
          tenantId,
        );

        await this.dbService.query(
          `UPDATE subcontracting_orders SET status = 'COMPLETED', updated_at = NOW() WHERE id = $1 AND tenant_id = $2`,
          [scoId, tenantId],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[SubcontractingService] DB insert receipt failed: ${(err as Error).message}`);
      }
    }

    // 5. Enqueue Outbox domain event
    if (this.outboxService) {
      await this.outboxService.enqueueEvent(
        tenantId,
        'subcontracting.receipt_confirmed',
        'SubcontractingReceipt',
        receiptId,
        {
          receiptId,
          scoId,
          supplierId: order.supplierId,
          serviceCost: totalServiceCost,
          acceptedQty,
        },
      );
    }

    this.orders.set(scoId, order);
    this.receipts.set(receiptId, receipt);
    this.logger.log(`[SubcontractingService] Received SCR ${dto.scrNumber} for SCO ${order.scoNumber} @ $${unitValuationRate}/unit`);
    return receipt;
  }

  async getOrder(tenantId: string, scoId: string): Promise<SubcontractingOrderRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        sco_number: string;
        supplier_id: string;
        finished_item_id: string;
        bom_id: string;
        qty_to_produce: string | number;
        service_rate: string | number;
        total_service_amount: string | number;
        source_warehouse_id: string;
        vendor_warehouse_id: string;
        target_warehouse_id: string;
        status: any;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, sco_number, supplier_id, finished_item_id, bom_id, qty_to_produce,
                service_rate, total_service_amount, source_warehouse_id, vendor_warehouse_id,
                target_warehouse_id, status, created_at, updated_at
         FROM subcontracting_orders
         WHERE id = $1 AND tenant_id = $2`,
        [scoId, tenantId],
        tenantId,
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`Subcontracting Order '${scoId}' not found`);
      }
      const r = res.rows[0];

      const itemsRes = await this.dbService.query<{
        id: string;
        tenant_id: string;
        sco_id: string;
        raw_item_id: string;
        required_qty: string | number;
        dispatched_qty: string | number;
        consumed_qty: string | number;
        unit_cost: string | number;
      }>(
        `SELECT id, tenant_id, sco_id, raw_item_id, required_qty, dispatched_qty, consumed_qty, unit_cost
         FROM subcontracting_order_supplied_items
         WHERE sco_id = $1 AND tenant_id = $2`,
        [scoId, tenantId],
        tenantId,
      );

      return {
        id: r.id,
        tenantId: r.tenant_id,
        scoNumber: r.sco_number,
        supplierId: r.supplier_id,
        finishedItemId: r.finished_item_id,
        bomId: r.bom_id,
        qtyToProduce: Number(r.qty_to_produce),
        serviceRate: Number(r.service_rate),
        totalServiceAmount: Number(r.total_service_amount),
        sourceWarehouseId: r.source_warehouse_id,
        vendorWarehouseId: r.vendor_warehouse_id,
        targetWarehouseId: r.target_warehouse_id,
        status: r.status,
        suppliedItems: itemsRes.rows.map((item) => ({
          id: item.id,
          tenantId: item.tenant_id,
          scoId: item.sco_id,
          rawItemId: item.raw_item_id,
          requiredQty: Number(item.required_qty),
          dispatchedQty: Number(item.dispatched_qty),
          consumedQty: Number(item.consumed_qty),
          unitCost: Number(item.unit_cost),
        })),
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      };
    }

    const order = this.orders.get(scoId);
    if (!order || order.tenantId !== tenantId) {
      throw new NotFoundException(`Subcontracting Order '${scoId}' not found`);
    }
    return order;
  }

  async listOrders(tenantId: string): Promise<SubcontractingOrderRecord[]> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        sco_number: string;
        supplier_id: string;
        finished_item_id: string;
        bom_id: string;
        qty_to_produce: string | number;
        service_rate: string | number;
        total_service_amount: string | number;
        source_warehouse_id: string;
        vendor_warehouse_id: string;
        target_warehouse_id: string;
        status: any;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, sco_number, supplier_id, finished_item_id, bom_id, qty_to_produce,
                service_rate, total_service_amount, source_warehouse_id, vendor_warehouse_id,
                target_warehouse_id, status, created_at, updated_at
         FROM subcontracting_orders
         WHERE tenant_id = $1
         ORDER BY created_at DESC`,
        [tenantId],
        tenantId,
      );
      return res.rows.map((r) => ({
        id: r.id,
        tenantId: r.tenant_id,
        scoNumber: r.sco_number,
        supplierId: r.supplier_id,
        finishedItemId: r.finished_item_id,
        bomId: r.bom_id,
        qtyToProduce: Number(r.qty_to_produce),
        serviceRate: Number(r.service_rate),
        totalServiceAmount: Number(r.total_service_amount),
        sourceWarehouseId: r.source_warehouse_id,
        vendorWarehouseId: r.vendor_warehouse_id,
        targetWarehouseId: r.target_warehouse_id,
        status: r.status,
        suppliedItems: [],
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      }));
    }

    return Array.from(this.orders.values()).filter((o) => o.tenantId === tenantId);
  }
}
