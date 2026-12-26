/**
 * @fileoverview Diagnostics, Radiology & Pharmacy Inventory PostgreSQL Repository
 * @module apps/clinic/repositories/diagnostics-pharmacy.repository
 * @description
 * High-performance enterprise repository adapter executing parameterized SQL against PostgreSQL:
 * - Pharmacy medicines catalog with aggregated stock & batch records
 * - Radiology & Imaging orders with modality filters, study metadata & findings
 * - Healthcare supplier directory and performance metrics
 * - Procurement purchase orders with itemized lines & approval workflow status
 * - Inter-facility stock transfers with movement tracking
 * - Batch-level expiration alerts with real-time day calculation
 *
 * @enterprise-standard Clean Architecture / Hexagonal Ports & Adapters Standard
 */

import { Injectable, Logger } from '@nestjs/common';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import type {
  ExpiryAlertRow,
  PharmacyStockRow,
  PurchaseOrderRow,
  RadiologyRow,
  StockTransferRow,
  SupplierRow,
} from './diagnostics-pharmacy.types';

export type {
  ExpiryAlertRow,
  PharmacyStockRow,
  PurchaseOrderRow,
  RadiologyRow,
  StockTransferRow,
  SupplierRow,
};

@Injectable()
export class DiagnosticsPharmacyRepository {
  private readonly logger = new Logger(DiagnosticsPharmacyRepository.name);

  constructor(private readonly dbService: DatabaseService) {}

  /**
   * Retrieves pharmacy medicines catalog with aggregated stock & batch collections.
   */
  async listPharmacyMedicines(tenantId: string): Promise<any[]> {
    const res = await this.dbService.query<PharmacyStockRow>(
      `SELECT 
         i.id, i.item_code, i.item_name, i.generic_name, i.dosage_form, i.strength,
         i.drug_category_code, i.route_code, i.uom, i.supplier_id, i.manufacturer_name, i.status,
         s.company_name AS supplier_name,
         i.unit_price, i.current_stock, i.reorder_level,
         b.id as batch_id, b.batch_number, b.expiry_date, b.quantity as batch_qty
       FROM cln_pharmacy_items i
       LEFT JOIN his_healthcare_suppliers s ON s.id = i.supplier_id AND s.tenant_id = i.tenant_id
       LEFT JOIN cln_pharmacy_batches b ON b.pharmacy_item_id = i.id
       WHERE i.tenant_id = $1 AND i.is_active = true
       ORDER BY i.item_name ASC`,
      [tenantId],
      tenantId,
    );

    const map = new Map<string, any>();
    for (const r of res.rows) {
      if (!map.has(r.id)) {
        const stock = parseFloat(String(r.current_stock || 0));
        const reorder = parseFloat(String(r.reorder_level || 10));
        const status = stock <= 0 ? 'Out of Stock' : stock <= reorder ? 'Low Stock' : 'In Stock';
        
        map.set(r.id, {
          id: r.id,
          sku: r.item_code,
          name: r.item_name,
          genericName: r.generic_name,
          strength: r.strength || '',
          category: r.dosage_form.charAt(0) + r.dosage_form.slice(1).toLowerCase(),
          dosageForm: r.dosage_form,
          drugCategoryCode: r.drug_category_code || '',
          routeCode: r.route_code || 'ORAL',
          uom: r.uom || 'PCS',
          supplierId: r.supplier_id || '',
          supplierName: r.supplier_name || '',
          manufacturer: r.manufacturer_name || r.supplier_name || 'Not Specified',
          catalogStatus: r.status || 'Active',
          unitPrice: parseFloat(String(r.unit_price || 0)),
          stock,
          reorderLevel: reorder,
          expiryDate: r.expiry_date ? String(r.expiry_date).slice(0, 10) : '2028-12-31',
          status,
          batches: [],
        });
      }
      if (r.batch_number) {
        map.get(r.id).batches.push({
          id: `batch-${r.batch_number}`,
          batchNumber: r.batch_number,
          quantity: parseFloat(String(r.batch_qty || 0)),
          expiryDate: r.expiry_date ? String(r.expiry_date).slice(0, 10) : '2028-12-31',
          status: 'Good',
        });
      }
    }
    return Array.from(map.values());
  }

  /**
   * Retrieves radiology diagnostic imaging orders and study reports.
   */
  async listRadiologyOrders(tenantId: string): Promise<any[]> {
    const res = await this.dbService.query<RadiologyRow>(
      `SELECT * FROM his_radiology_orders WHERE tenant_id = $1 ORDER BY created_at DESC`,
      [tenantId],
      tenantId,
    );
    return res.rows.map((r) => ({
      id: r.id,
      studyId: `#IM-${r.order_number.replace('RAD-2026-', '')}`,
      orderNumber: r.order_number,
      studyName: `${r.procedure_name}`,
      modality: r.modality,
      patient: {
        id: r.patient_id,
        name: r.patient_name,
        mrn: r.patient_mrn,
        avatar: '',
      },
      referredBy: r.ordering_physician_name,
      date: new Date(r.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      priority: r.urgency === 'STAT' || r.urgency === 'URGENT' ? 'Urgent' : 'Routine',
      status: r.status,
      bodyArea: r.body_part_examined,
      indication: r.clinical_history,
      dicomStudyUid: r.dicom_study_uid || (r.dicom_study_json as { studyInstanceUid?: string } | null)?.studyInstanceUid || null,
      studyFileId: r.study_file_id || null,
      dicomMetadata: r.dicom_metadata_json || r.dicom_study_json || null,
      report: r.report_json,
    }));
  }

  /**
   * Retrieves healthcare suppliers and performance metrics.
   */
  async listSuppliers(tenantId: string): Promise<any[]> {
    const res = await this.dbService.query<SupplierRow>(
      `SELECT s.*, COALESCE(po.po_count, 0) as order_count
       FROM his_healthcare_suppliers s
       LEFT JOIN (
         SELECT supplier_id, count(*) as po_count FROM his_purchase_orders WHERE tenant_id = $1 GROUP BY supplier_id
       ) po ON po.supplier_id = s.id
       WHERE s.tenant_id = $1 AND s.blacklist_status <> 'DELETED'
       ORDER BY s.company_name ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows.map((r) => ({
      id: r.id,
      vendorCode: r.vendor_code,
      name: r.company_name,
      category: r.category.replace(/_/g, ' '),
      categoryCode: r.category_code || r.category,
      phone: r.phone,
      email: r.email,
      address: r.address || '',
      city: r.city || '',
      country: r.country || '',
      contactPerson: r.contact_person,
      contractDate: r.contract_date
        ? new Date(r.contract_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
        : '',
      status: r.status || (r.is_active ? 'Active' : 'Inactive'),
      ordersThisMonth: parseInt(String(r.order_count || 0), 10),
      onTimeRate: Math.round(parseFloat(String(r.rating_score || 4.5)) * 20),
      ratingScore: parseFloat(String(r.rating_score || 4.5)),
    }));
  }

  /**
   * Retrieves procurement purchase orders with line-item totals.
   */
  async listPurchaseOrders(tenantId: string): Promise<any[]> {
    const res = await this.dbService.query<PurchaseOrderRow>(
      `SELECT p.*, s.company_name as supplier_name
       FROM his_purchase_orders p
       JOIN his_healthcare_suppliers s ON s.id = p.supplier_id
       WHERE p.tenant_id = $1
       ORDER BY p.created_at DESC`,
      [tenantId],
      tenantId,
    );
    return res.rows.map((r) => {
      const lines = Array.isArray(r.lines) ? r.lines : [];
      const itemsText = lines.map((l: any) => `${l.itemName} (x${l.qty})`).join(', ') || 'Medical Supplies';
      const statusMap: Record<string, string> = {
        PENDING_APPROVAL: 'Pending Approval',
        IN_TRANSIT: 'In Transit',
        DELIVERED: 'Delivered',
        APPROVED: 'Pending Approval',
      };
      return {
        id: r.id,
        orderId: r.po_number,
        supplier: r.supplier_name,
        items: itemsText,
        amount: parseFloat(String(r.net_amount || 0)),
        orderDate: new Date(r.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        expectedDate: r.delivery_deadline ? String(r.delivery_deadline).slice(0, 10) : '2026-11-20',
        status: statusMap[r.status] || 'Pending Approval',
        lines,
      };
    });
  }

  /**
   * Retrieves internal pharmacy stock transfers.
   */
  async listStockTransfers(tenantId: string): Promise<any[]> {
    const res = await this.dbService.query<StockTransferRow>(
      `SELECT t.*, i.item_name
       FROM his_stock_transfers t
       LEFT JOIN cln_pharmacy_items i ON i.item_code = t.item_code
       WHERE t.tenant_id = $1
       ORDER BY t.created_at DESC`,
      [tenantId],
      tenantId,
    );
    return res.rows.map((r) => ({
      id: r.id,
      transferId: r.transfer_number,
      medicineName: r.item_name || r.item_code,
      fromLocation: r.source_store_id,
      toLocation: r.target_store_id,
      quantity: r.transferred_qty || r.requested_qty,
      date: new Date(r.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      priority: 'Routine',
      status: r.status,
    }));
  }

  /**
   * Retrieves batch-level expiration alerts with real-time day intervals.
   */
  async listExpiryAlerts(tenantId: string): Promise<any[]> {
    const res = await this.dbService.query<ExpiryAlertRow>(
      `SELECT 
         b.id, i.item_name, b.batch_number, b.quantity, b.expiry_date,
         (b.expiry_date - CURRENT_DATE) as days_remaining,
         i.unit_price
       FROM cln_pharmacy_batches b
       JOIN cln_pharmacy_items i ON i.id = b.pharmacy_item_id
       WHERE b.tenant_id = $1
       ORDER BY b.expiry_date ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows.map((r) => {
      const days = parseInt(String(r.days_remaining), 10);
      let status = 'Good';
      if (days <= 0) status = 'Expired';
      else if (days <= 5) status = 'Expiring in 5 Days';
      else if (days <= 14) status = 'Expiring in 14 Days';
      else if (days <= 28) status = 'Expiring in 28 Days';

      return {
        id: r.id,
        medicineName: r.item_name,
        batchNumber: r.batch_number,
        location: 'Main Pharmacy',
        quantity: parseFloat(String(r.quantity || 0)),
        expiryDate: String(r.expiry_date).slice(0, 10),
        daysRemaining: days,
        status,
        unitPrice: parseFloat(String(r.unit_price || 0)),
      };
    });
  }
}
