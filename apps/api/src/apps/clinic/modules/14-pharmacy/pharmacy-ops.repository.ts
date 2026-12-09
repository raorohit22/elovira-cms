/**
 * @fileoverview PostgreSQL Pharmacy Mutations, Dispensing, Suppliers, PO & Transfer Repository
 * @module apps/clinic/modules/14-pharmacy/pharmacy-ops.repository
 */

import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../../../infrastructure/database/database.service';

@Injectable()
export class PharmacyOpsRepository {
  constructor(private readonly dbService: DatabaseService) {}

  async createMedicine(
    tenantId: string,
    dto: {
      name: string;
      code?: string;
      genericName?: string;
      dosageForm?: string;
      unitPrice: number;
      stock?: number;
      reorderLevel?: number;
      batchNumber?: string;
      expiryDate?: string;
    },
  ) {
    const id = `med_${crypto.randomBytes(8).toString('hex')}`;
    const itemCode = (dto.code || `MED-${Date.now().toString().slice(-6)}`).toUpperCase();
    const initialStock = Math.max(0, Number(dto.stock || 0));
    const dosageForm = (dto.dosageForm || 'TABLET').toUpperCase();

    const itemRes = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO cln_pharmacy_items (
         id, tenant_id, item_code, item_name, generic_name, dosage_form,
         reorder_level, current_stock, unit_price, is_active
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, true)
       RETURNING *`,
      [
        id,
        tenantId,
        itemCode,
        dto.name.trim(),
        dto.genericName || null,
        dosageForm,
        Number(dto.reorderLevel ?? 10),
        initialStock,
        Number(dto.unitPrice || 0),
      ],
      tenantId,
    );

    if (initialStock > 0) {
      const batchNo = dto.batchNumber || `LOT-${Date.now().toString().slice(-5)}`;
      const expiry = dto.expiryDate || new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10);
      await this.dbService.query(
        `INSERT INTO cln_pharmacy_batches (id, tenant_id, pharmacy_item_id, batch_number, expiry_date, quantity, cost_per_unit)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [`pbat_${crypto.randomBytes(6).toString('hex')}`, tenantId, id, batchNo, expiry, initialStock, Number(dto.unitPrice || 0)],
        tenantId,
      );
    }

    return itemRes.rows[0];
  }

  async updateMedicine(
    tenantId: string,
    id: string,
    dto: { name?: string; genericName?: string; dosageForm?: string; unitPrice?: number; stock?: number; reorderLevel?: number; isActive?: boolean },
  ) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE cln_pharmacy_items
       SET item_name = COALESCE($1, item_name),
           generic_name = COALESCE($2, generic_name),
           dosage_form = COALESCE($3, dosage_form),
           unit_price = COALESCE($4, unit_price),
           current_stock = COALESCE($5, current_stock),
           reorder_level = COALESCE($6, reorder_level),
           is_active = COALESCE($7, is_active),
           updated_at = NOW()
       WHERE tenant_id = $8 AND id = $9
       RETURNING *`,
      [
        dto.name?.trim() ?? null,
        dto.genericName ?? null,
        dto.dosageForm ? dto.dosageForm.toUpperCase() : null,
        dto.unitPrice ?? null,
        dto.stock ?? null,
        dto.reorderLevel ?? null,
        dto.isActive ?? null,
        tenantId,
        id,
      ],
      tenantId,
    );
    if (res.rows.length === 0) throw new NotFoundException(`Medicine '${id}' not found`);
    return res.rows[0];
  }

  async deleteMedicine(tenantId: string, id: string): Promise<{ deleted: boolean; id: string }> {
    const res = await this.dbService.query(
      `UPDATE cln_pharmacy_items SET is_active = false, updated_at = NOW() WHERE tenant_id = $1 AND id = $2`,
      [tenantId, id],
      tenantId,
    );
    if ((res.rowCount ?? 0) === 0) throw new NotFoundException(`Medicine '${id}' not found`);
    return { deleted: true, id };
  }

  /** Dispenses quantity from pharmacy stock while enforcing non-negative stock balance. */
  async dispenseMedicine(tenantId: string, itemIdOrCode: string, quantity: number, performedBy = 'pharmacist') {
    const qty = Math.max(1, Number(quantity || 1));
    const itemRes = await this.dbService.query<{ id: string; item_name: string; current_stock: string | number }>(
      `SELECT id, item_name, current_stock FROM cln_pharmacy_items
       WHERE tenant_id = $1 AND (id = $2 OR item_code = $2) AND is_active = true LIMIT 1`,
      [tenantId, itemIdOrCode],
      tenantId,
    );
    if (itemRes.rows.length === 0) {
      throw new NotFoundException(`Pharmacy item '${itemIdOrCode}' not found`);
    }

    const item = itemRes.rows[0];
    const currentStock = Number(item.current_stock || 0);
    if (currentStock < qty) {
      throw new BadRequestException(`Insufficient stock for '${item.item_name}': available=${currentStock}, requested=${qty}`);
    }

    const updated = await this.dbService.query<Record<string, unknown>>(
      `UPDATE cln_pharmacy_items
       SET current_stock = current_stock - $1, updated_at = NOW()
       WHERE tenant_id = $2 AND id = $3 AND current_stock >= $1
       RETURNING *`,
      [qty, tenantId, item.id],
      tenantId,
    );
    if (updated.rows.length === 0) {
      throw new BadRequestException(`Concurrent stock depletion blocked for '${item.item_name}'`);
    }

    await this.dbService.query(
      `UPDATE cln_pharmacy_batches SET quantity = GREATEST(0, quantity - $1), updated_at = NOW()
       WHERE id = (SELECT id FROM cln_pharmacy_batches WHERE tenant_id = $2 AND pharmacy_item_id = $3 AND quantity > 0 ORDER BY expiry_date ASC LIMIT 1)`,
      [qty, tenantId, item.id],
      tenantId,
    );

    const remainingStock = Number(updated.rows[0].current_stock);
    await this.dbService.query(
      `INSERT INTO cln_pharmacy_movements (
         id, tenant_id, pharmacy_item_id, movement_type, quantity, previous_stock, new_stock, reference_id, notes
       ) VALUES ($1, $2, $3, 'DISPENSE', $4, $5, $6, $7, 'Patient pharmacy dispensation')`,
      [`pmov_${crypto.randomBytes(8).toString('hex')}`, tenantId, item.id, -qty, currentStock, remainingStock, performedBy],
      tenantId,
    );

    return { itemId: item.id, dispensedQuantity: qty, remainingStock };
  }

  async createSupplier(
    tenantId: string,
    dto: { name: string; category?: string; contactPerson?: string; email: string; phone: string; isActive?: boolean },
  ) {
    const id = `sup_${crypto.randomBytes(8).toString('hex')}`;
    const vendorCode = `VND-${Date.now().toString().slice(-6)}`;
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO his_healthcare_suppliers (
         id, tenant_id, vendor_code, company_name, category, contact_person, email, phone, gstin, is_active
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'PENDING-GSTIN', $9)
       RETURNING *`,
      [id, tenantId, vendorCode, dto.name.trim(), (dto.category || 'PHARMACEUTICALS').toUpperCase(), dto.contactPerson || dto.name, dto.email, dto.phone, dto.isActive ?? true],
      tenantId,
    );
    return res.rows[0];
  }

  async updateSupplier(
    tenantId: string,
    id: string,
    dto: { name?: string; category?: string; contactPerson?: string; email?: string; phone?: string; isActive?: boolean },
  ) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE his_healthcare_suppliers
       SET company_name = COALESCE($1, company_name),
           category = COALESCE($2, category),
           contact_person = COALESCE($3, contact_person),
           email = COALESCE($4, email),
           phone = COALESCE($5, phone),
           is_active = COALESCE($6, is_active),
           updated_at = NOW()
       WHERE tenant_id = $7 AND id = $8
       RETURNING *`,
      [dto.name ?? null, dto.category ?? null, dto.contactPerson ?? null, dto.email ?? null, dto.phone ?? null, dto.isActive ?? null, tenantId, id],
      tenantId,
    );
    if (res.rows.length === 0) throw new NotFoundException(`Supplier '${id}' not found`);
    return res.rows[0];
  }

  async deleteSupplier(tenantId: string, id: string) {
    const res = await this.dbService.query(
      `UPDATE his_healthcare_suppliers SET blacklist_status = 'DELETED', is_active = false, updated_at = NOW() WHERE tenant_id = $1 AND id = $2`,
      [tenantId, id],
      tenantId,
    );
    if ((res.rowCount ?? 0) === 0) throw new NotFoundException(`Supplier '${id}' not found`);
    return { deleted: true, id };
  }

  async createPurchaseOrder(
    tenantId: string,
    dto: { supplierId: string; deliveryLocation?: string; deliveryDeadline?: string; lines: Array<{ itemCode: string; itemName: string; qty: number; unitPrice: number }> },
  ) {
    const supCheck = await this.dbService.query<{ id: string }>(
      `SELECT id FROM his_healthcare_suppliers WHERE tenant_id = $1 AND id = $2 LIMIT 1`,
      [tenantId, dto.supplierId],
      tenantId,
    );
    if (supCheck.rows.length === 0) throw new NotFoundException(`Supplier '${dto.supplierId}' not found`);

    const id = `po_${crypto.randomBytes(8).toString('hex')}`;
    const poNumber = `PO-${Date.now().toString().slice(-6)}`;
    const lines = (dto.lines || []).map((l) => ({ ...l, amount: Math.round(l.qty * l.unitPrice * 100) / 100 }));
    const gross = lines.reduce((sum, l) => sum + l.amount, 0);
    const deadline = dto.deliveryDeadline || new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);

    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO his_purchase_orders (
         id, tenant_id, po_number, supplier_id, delivery_location, delivery_deadline,
         lines, gross_amount, net_amount, status
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $8, 'PENDING_APPROVAL')
       RETURNING *`,
      [id, tenantId, poNumber, dto.supplierId, dto.deliveryLocation || 'Main Pharmacy', deadline, JSON.stringify(lines), gross],
      tenantId,
    );
    return res.rows[0];
  }

  async updatePurchaseOrderStatus(tenantId: string, id: string, status: string) {
    const normalized = status.toUpperCase();
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE his_purchase_orders SET status = $1, updated_at = NOW() WHERE tenant_id = $2 AND id = $3 RETURNING *`,
      [normalized, tenantId, id],
      tenantId,
    );
    if (res.rows.length === 0) throw new NotFoundException(`Purchase order '${id}' not found`);

    if (normalized === 'DELIVERED') {
      const lines = (res.rows[0].lines as Array<{ itemCode: string; qty: number }>) || [];
      for (const l of lines) {
        await this.dbService.query(
          `UPDATE cln_pharmacy_items SET current_stock = current_stock + $1, updated_at = NOW() WHERE tenant_id = $2 AND item_code = $3`,
          [Math.max(0, Number(l.qty || 0)), tenantId, l.itemCode],
          tenantId,
        );
      }
    }
    return res.rows[0];
  }

  async createTransfer(
    tenantId: string,
    dto: { sourceStoreId: string; targetStoreId: string; itemCode: string; batchNumber?: string; requestedQty: number; requestedBy?: string },
  ) {
    const id = `tr_${crypto.randomBytes(8).toString('hex')}`;
    const transferNumber = `TR-${Date.now().toString().slice(-6)}`;
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO his_stock_transfers (
         id, tenant_id, transfer_number, source_store_id, target_store_id,
         item_code, batch_number, requested_qty, status, requested_by
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'REQUESTED', $9)
       RETURNING *`,
      [id, tenantId, transferNumber, dto.sourceStoreId, dto.targetStoreId, dto.itemCode, dto.batchNumber || 'LOT-DEFAULT', Number(dto.requestedQty || 1), dto.requestedBy || 'pharmacist'],
      tenantId,
    );
    return res.rows[0];
  }
}
