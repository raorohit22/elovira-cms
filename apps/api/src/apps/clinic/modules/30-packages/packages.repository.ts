/**
 * @fileoverview Service Packages, Enrollments & Entitlement Redemption Repository
 * @module apps/clinic/modules/30-packages/packages.repository
 */

import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../../../infrastructure/database/database.service';

import type {
  PackageEnrollmentRecord,
  PackageInclusionItem,
  ServicePackageRecord,
} from './packages.types';

export type { PackageEnrollmentRecord, PackageInclusionItem, ServicePackageRecord };

@Injectable()
export class PackagesRepository {
  constructor(private readonly dbService: DatabaseService) {}

  async listPackages(tenantId: string): Promise<ServicePackageRecord[]> {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT * FROM his_service_packages WHERE tenant_id = $1 ORDER BY created_at DESC`,
      [tenantId],
      tenantId,
    );
    return res.rows.map((r) => this.mapPackage(r));
  }

  async findPackageById(tenantId: string, id: string): Promise<ServicePackageRecord | null> {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT * FROM his_service_packages WHERE tenant_id = $1 AND id = $2 LIMIT 1`,
      [tenantId, id],
      tenantId,
    );
    return res.rows.length > 0 ? this.mapPackage(res.rows[0]) : null;
  }

  async createPackage(
    tenantId: string,
    dto: {
      name: string;
      code?: string;
      category: string;
      specialty?: string;
      description?: string;
      branchId?: string;
      validityDays?: number;
      basePrice: number;
      packagePrice: number;
      taxRate?: number;
      inclusions?: PackageInclusionItem[];
    },
  ): Promise<ServicePackageRecord> {
    const id = `pkg_${crypto.randomBytes(8).toString('hex')}`;
    const code = (dto.code || `PKG-${Date.now().toString().slice(-6)}`).toUpperCase();
    const pkgPrice = Number(dto.packagePrice);
    const basePrice = Number(dto.basePrice || pkgPrice);
    const taxRate = Number(dto.taxRate ?? 5);
    const discountPct = basePrice > 0 ? Math.max(0, Math.round(((basePrice - pkgPrice) / basePrice) * 10000) / 100) : 0;
    const finalPrice = Math.round(pkgPrice * (1 + taxRate / 100) * 100) / 100;

    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO his_service_packages (
         id, tenant_id, branch_id, code, name, description, category, specialty,
         validity_days, base_price, package_price, discount_percentage, tax_rate,
         final_price, inclusions_json, status
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, 'ACTIVE')
       RETURNING *`,
      [
        id,
        tenantId,
        dto.branchId || null,
        code,
        dto.name.trim(),
        dto.description || null,
        dto.category.trim(),
        dto.specialty || 'General Medicine',
        dto.validityDays || 90,
        basePrice,
        pkgPrice,
        discountPct,
        taxRate,
        finalPrice,
        JSON.stringify(dto.inclusions || []),
      ],
      tenantId,
    );
    return this.mapPackage(res.rows[0]);
  }

  async updatePackage(
    tenantId: string,
    id: string,
    dto: { name?: string; category?: string; specialty?: string; packagePrice?: number; taxRate?: number; status?: string; inclusions?: PackageInclusionItem[] },
  ): Promise<ServicePackageRecord | null> {
    const existing = await this.findPackageById(tenantId, id);
    if (!existing) return null;
    const pkgPrice = dto.packagePrice !== undefined ? Number(dto.packagePrice) : existing.packagePrice;
    const taxRate = dto.taxRate !== undefined ? Number(dto.taxRate) : existing.taxRate;
    const finalPrice = Math.round(pkgPrice * (1 + taxRate / 100) * 100) / 100;

    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE his_service_packages
       SET name = COALESCE($1, name),
           category = COALESCE($2, category),
           specialty = COALESCE($3, specialty),
           package_price = $4,
           tax_rate = $5,
           final_price = $6,
           status = COALESCE($7, status),
           inclusions_json = COALESCE($8, inclusions_json),
           updated_at = NOW()
       WHERE tenant_id = $9 AND id = $10
       RETURNING *`,
      [
        dto.name?.trim() ?? null,
        dto.category ?? null,
        dto.specialty ?? null,
        pkgPrice,
        taxRate,
        finalPrice,
        dto.status ?? null,
        dto.inclusions ? JSON.stringify(dto.inclusions) : null,
        tenantId,
        id,
      ],
      tenantId,
    );
    return res.rows.length > 0 ? this.mapPackage(res.rows[0]) : null;
  }

  async deletePackage(tenantId: string, id: string): Promise<boolean> {
    const res = await this.dbService.query(
      `UPDATE his_service_packages SET status = 'ARCHIVED', updated_at = NOW() WHERE tenant_id = $1 AND id = $2`,
      [tenantId, id],
      tenantId,
    );
    return (res.rowCount ?? 0) > 0;
  }

  async enrollPatient(
    tenantId: string,
    pkg: ServicePackageRecord,
    patient: { id: string; name: string; mrn: string },
  ): Promise<PackageEnrollmentRecord> {
    const id = `pkge_${crypto.randomBytes(8).toString('hex')}`;
    const expiresAt = new Date(Date.now() + pkg.validityDays * 86400000);
    const utilization = (pkg.inclusions || []).map((inc) => ({
      itemCode: inc.itemCode,
      itemName: inc.itemName,
      allocated: inc.quantity || 1,
      consumed: 0,
    }));

    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO his_patient_package_enrollments (
         id, tenant_id, branch_id, patient_id, patient_name, patient_mrn,
         package_id, package_code, package_name, expires_at,
         total_amount, paid_amount, payment_status, status, items_utilization_json
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $11, 'PAID', 'ACTIVE', $12)
       RETURNING *`,
      [
        id,
        tenantId,
        pkg.branchId,
        patient.id,
        patient.name,
        patient.mrn,
        pkg.id,
        pkg.code,
        pkg.name,
        expiresAt,
        pkg.finalPrice,
        JSON.stringify(utilization),
      ],
      tenantId,
    );
    return this.mapEnrollment(res.rows[0]);
  }

  async listEnrollments(tenantId: string, patientId?: string): Promise<PackageEnrollmentRecord[]> {
    const params: unknown[] = [tenantId];
    let sql = `SELECT * FROM his_patient_package_enrollments WHERE tenant_id = $1`;
    if (patientId) {
      sql += ` AND patient_id = $2`;
      params.push(patientId);
    }
    sql += ` ORDER BY created_at DESC`;
    const res = await this.dbService.query<Record<string, unknown>>(sql, params, tenantId);
    return res.rows.map((r) => this.mapEnrollment(r));
  }

  async redeemEntitlement(
    tenantId: string,
    enrollmentId: string,
    dto: { itemCode: string; quantity?: number; encounterId?: string; practitionerId?: string; notes?: string },
  ): Promise<PackageEnrollmentRecord | null> {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT * FROM his_patient_package_enrollments WHERE tenant_id = $1 AND id = $2 LIMIT 1`,
      [tenantId, enrollmentId],
      tenantId,
    );
    if (res.rows.length === 0) return null;
    const enrollment = this.mapEnrollment(res.rows[0]);
    const qty = Math.max(1, Number(dto.quantity || 1));

    const item = enrollment.utilization.find((u) => u.itemCode === dto.itemCode);
    if (!item || item.consumed + qty > item.allocated) {
      throw new Error(`Insufficient package entitlement balance for item '${dto.itemCode}'`);
    }
    item.consumed += qty;

    const allUsed = enrollment.utilization.every((u) => u.consumed >= u.allocated);
    const nextStatus = allUsed ? 'COMPLETED' : 'ACTIVE';

    await this.dbService.query(
      `INSERT INTO his_package_utilization_logs (
         id, tenant_id, enrollment_id, patient_id, encounter_id,
         item_type, item_code, item_name, quantity_consumed, practitioner_id, notes
       ) VALUES ($1, $2, $3, $4, $5, 'SERVICE', $6, $7, $8, $9, $10)`,
      [
        `pkgu_${crypto.randomBytes(8).toString('hex')}`,
        tenantId,
        enrollment.id,
        enrollment.patientId,
        dto.encounterId || null,
        item.itemCode,
        item.itemName,
        qty,
        dto.practitionerId || null,
        dto.notes || null,
      ],
      tenantId,
    );

    const updated = await this.dbService.query<Record<string, unknown>>(
      `UPDATE his_patient_package_enrollments
       SET items_utilization_json = $1,
           utilization_logs_count = utilization_logs_count + 1,
           status = $2,
           updated_at = NOW()
       WHERE tenant_id = $3 AND id = $4
       RETURNING *`,
      [JSON.stringify(enrollment.utilization), nextStatus, tenantId, enrollmentId],
      tenantId,
    );
    return this.mapEnrollment(updated.rows[0]);
  }

  private mapPackage(r: Record<string, unknown>): ServicePackageRecord {
    return {
      id: String(r.id),
      tenantId: String(r.tenant_id),
      branchId: r.branch_id ? String(r.branch_id) : null,
      code: String(r.code),
      name: String(r.name),
      description: r.description ? String(r.description) : null,
      category: String(r.category),
      specialty: String(r.specialty),
      validityDays: Number(r.validity_days || 90),
      basePrice: Number(r.base_price || 0),
      packagePrice: Number(r.package_price || 0),
      taxRate: Number(r.tax_rate || 0),
      finalPrice: Number(r.final_price || 0),
      inclusions: typeof r.inclusions_json === 'string'
        ? (JSON.parse(r.inclusions_json) as PackageInclusionItem[])
        : ((r.inclusions_json as PackageInclusionItem[]) || []),
      status: String(r.status || 'ACTIVE'),
      createdAt: new Date(String(r.created_at)),
    };
  }

  private mapEnrollment(r: Record<string, unknown>): PackageEnrollmentRecord {
    return {
      id: String(r.id),
      tenantId: String(r.tenant_id),
      packageId: String(r.package_id),
      packageCode: String(r.package_code),
      packageName: String(r.package_name),
      patientId: String(r.patient_id),
      patientName: String(r.patient_name),
      patientMrn: String(r.patient_mrn),
      totalAmount: Number(r.total_amount || 0),
      paidAmount: Number(r.paid_amount || 0),
      status: String(r.status || 'ACTIVE'),
      expiresAt: new Date(String(r.expires_at)),
      utilization: typeof r.items_utilization_json === 'string'
        ? JSON.parse(r.items_utilization_json)
        : (r.items_utilization_json as PackageEnrollmentRecord['utilization']) || [],
      utilizationCount: Number(r.utilization_logs_count || 0),
      createdAt: new Date(String(r.created_at)),
    };
  }
}
