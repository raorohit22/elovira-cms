/**
 * @fileoverview Normalized Laboratory Test Catalog PostgreSQL Repository
 * @module apps/api/src/apps/clinic/modules/laboratory/lab-test-catalog.repository
 */

import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../../../infrastructure/database/database.service';

export interface UpsertLabTestDto {
  testCode: string;
  testName: string;
  category?: string;
  testCategoryCode?: string;
  specimenType?: string;
  specimenTypeCode?: string;
  normalRangeText?: string;
  units?: string;
  uomCode?: string;
  price?: number;
  turnaroundHours?: number;
  description?: string;
  status?: 'Active' | 'Inactive' | 'Archived';
  isActive?: boolean;
}

function slugUpper(raw?: string): string | null {
  return raw ? raw.trim().toUpperCase().replace(/[^A-Z0-9]+/g, '_') : null;
}

@Injectable()
export class LabTestCatalogRepository {
  constructor(private readonly dbService: DatabaseService) {}

  async listAllLabTests(tenantId: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, test_code AS "testCode", test_name AS name, test_name AS "testName", category,
              COALESCE(test_category_code, UPPER(REGEXP_REPLACE(TRIM(category), '[^A-Za-z0-9]+', '_', 'g'))) AS "testCategoryCode",
              specimen_type AS "specimenType",
              COALESCE(specimen_type_code, UPPER(REGEXP_REPLACE(TRIM(specimen_type), '[^A-Za-z0-9]+', '_', 'g'))) AS "specimenTypeCode",
              normal_range_text AS "normalRangeText", units, COALESCE(uom_code, units) AS "uomCode",
              price::float AS price, turnaround_hours AS "turnaroundHours", description,
              COALESCE(status, CASE WHEN is_active THEN 'Active' ELSE 'Inactive' END) AS status,
              is_active AS "isActive"
       FROM cln_lab_tests
       WHERE tenant_id = $1
       ORDER BY test_name ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async createLabTest(tenantId: string, dto: UpsertLabTestDto) {
    const code = dto.testCode.trim().toUpperCase();
    const name = dto.testName.trim();
    const dup = await this.dbService.query<{ id: string }>(
      `SELECT id FROM cln_lab_tests WHERE tenant_id = $1 AND (UPPER(test_code) = $2 OR LOWER(test_name) = LOWER($3)) LIMIT 1`,
      [tenantId, code, name],
      tenantId,
    );
    if (dup.rows[0]) throw new ConflictException(`Laboratory test '${name}' (${code}) already exists`);

    const id = `labt_${crypto.randomBytes(6).toString('hex')}`;
    const category = dto.category?.trim() || dto.testCategoryCode || 'HEMATOLOGY';
    const specimenType = dto.specimenType?.trim() || dto.specimenTypeCode || 'BLOOD';
    const status = dto.status || (dto.isActive === false ? 'Inactive' : 'Active');
    const isActive = status === 'Active' && dto.isActive !== false;

    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO cln_lab_tests (
         id, tenant_id, test_code, test_name, category, test_category_code,
         specimen_type, specimen_type_code, normal_range_text, units, uom_code,
         price, turnaround_hours, description, status, is_active
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
       RETURNING id, test_code AS "testCode", test_name AS name, test_name AS "testName", category, test_category_code AS "testCategoryCode", specimen_type AS "specimenType", specimen_type_code AS "specimenTypeCode", normal_range_text AS "normalRangeText", units, uom_code AS "uomCode", price::float AS price, turnaround_hours AS "turnaroundHours", description, status, is_active AS "isActive"`,
      [
        id, tenantId, code, name, category, slugUpper(dto.testCategoryCode || category),
        specimenType, slugUpper(dto.specimenTypeCode || specimenType), dto.normalRangeText || null,
        dto.units || dto.uomCode || null, dto.uomCode || dto.units || null,
        Number(dto.price ?? 0), Number(dto.turnaroundHours ?? 24), dto.description || null, status, isActive,
      ],
      tenantId,
    );
    return res.rows[0];
  }

  async updateLabTest(tenantId: string, id: string, dto: Partial<UpsertLabTestDto>) {
    if (dto.testCode || dto.testName) {
      const dup = await this.dbService.query<{ id: string }>(
        `SELECT id FROM cln_lab_tests WHERE tenant_id = $1 AND id <> $2 AND (
           ($3::text IS NOT NULL AND UPPER(test_code) = UPPER($3)) OR ($4::text IS NOT NULL AND LOWER(test_name) = LOWER($4))
         ) LIMIT 1`,
        [tenantId, id, dto.testCode?.trim() ?? null, dto.testName?.trim() ?? null],
        tenantId,
      );
      if (dup.rows[0]) throw new ConflictException(`Another lab test already uses that code or name`);
    }
    const status = dto.status ?? (dto.isActive === undefined ? undefined : dto.isActive ? 'Active' : 'Inactive');
    const isActive = status ? status === 'Active' : dto.isActive;
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE cln_lab_tests
       SET test_code = COALESCE($1, test_code), test_name = COALESCE($2, test_name),
           category = COALESCE($3, category), test_category_code = COALESCE($4, test_category_code),
           specimen_type = COALESCE($5, specimen_type), specimen_type_code = COALESCE($6, specimen_type_code),
           normal_range_text = COALESCE($7, normal_range_text), units = COALESCE($8, units),
           uom_code = COALESCE($9, uom_code), price = COALESCE($10, price),
           turnaround_hours = COALESCE($11, turnaround_hours), description = COALESCE($12, description),
           status = COALESCE($13, status), is_active = COALESCE($14, is_active), updated_at = NOW()
       WHERE tenant_id = $15 AND id = $16
       RETURNING id, test_code AS "testCode", test_name AS name, test_name AS "testName", category, test_category_code AS "testCategoryCode", specimen_type AS "specimenType", specimen_type_code AS "specimenTypeCode", normal_range_text AS "normalRangeText", units, uom_code AS "uomCode", price::float AS price, turnaround_hours AS "turnaroundHours", description, status, is_active AS "isActive"`,
      [
        dto.testCode?.trim().toUpperCase() ?? null, dto.testName?.trim() ?? null,
        dto.category?.trim() ?? null, slugUpper(dto.testCategoryCode || dto.category),
        dto.specimenType?.trim() ?? null, slugUpper(dto.specimenTypeCode || dto.specimenType),
        dto.normalRangeText ?? null, dto.units ?? dto.uomCode ?? null, dto.uomCode ?? dto.units ?? null,
        dto.price ?? null, dto.turnaroundHours ?? null, dto.description ?? null,
        status ?? null, isActive ?? null, tenantId, id,
      ],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Laboratory test '${id}' not found`);
    return res.rows[0];
  }

  async deleteLabTest(tenantId: string, id: string) {
    const used = await this.dbService.query<{ cnt: string }>(
      `SELECT ((SELECT COUNT(*) FROM cln_lab_orders WHERE tenant_id = $1 AND test_id = $2)
             + (SELECT COUNT(*) FROM cln_lab_reference_ranges WHERE tenant_id = $1 AND lab_test_id = $2))::text AS cnt`,
      [tenantId, id],
      tenantId,
    );
    if (Number(used.rows[0]?.cnt || 0) > 0) {
      throw new ConflictException(`Lab test '${id}' is linked to diagnostic orders or reference ranges. Deactivate instead.`);
    }
    const del = await this.dbService.query(`DELETE FROM cln_lab_tests WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    if ((del.rowCount ?? 0) === 0) throw new NotFoundException(`Laboratory test '${id}' not found`);
    return { deleted: true, id };
  }
}
