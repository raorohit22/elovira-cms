/**
 * @fileoverview Geographic Pincodes, Clinical Procedures, UOMs & Lab Reference Ranges Repository
 * @module modules/masters/providers/clinical-catalog-masters.repository
 */

import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import * as crypto from 'crypto';
import type {
  LabReferenceRangeItem,
  MasterLifecycleStatus,
  PincodeMasterItem,
  ProcedureCatalogItem,
  UomMasterItem,
} from '@elovira/contracts';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import type {
  UpsertLabReferenceRangeDto,
  UpsertPincodeDto,
  UpsertProcedureCatalogDto,
  UpsertUomDto,
} from '../dto/masters.dto';
import { MastersCountsAndGuardsRepository } from './masters-counts-and-guards.repository';

function normalizeUpper(value: string): string {
  return value.trim().toUpperCase();
}

@Injectable()
export class ClinicalCatalogMastersRepository {
  constructor(
    private readonly dbService: DatabaseService,
    private readonly guards: MastersCountsAndGuardsRepository,
  ) {}

  async listPincodes(tenantId: string): Promise<PincodeMasterItem[]> {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, code, area_name AS "areaName", district_name AS "districtName",
              city_id AS "cityId", city_name AS "cityName", state_name AS "stateName",
              country_code AS "countryCode", status, is_active AS "isActive"
       FROM cln_pincodes WHERE tenant_id = $1 ORDER BY country_code ASC, city_name ASC, code ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows as unknown as PincodeMasterItem[];
  }

  async upsertPincode(tenantId: string, dto: UpsertPincodeDto, existingId?: string): Promise<PincodeMasterItem> {
    const id = existingId || `pin_${crypto.randomBytes(6).toString('hex')}`;
    const status: MasterLifecycleStatus = dto.status || 'Active';
    const isActive = status === 'Active';
    const res = await this.dbService.query<Record<string, unknown>>(
      existingId
        ? `UPDATE cln_pincodes
           SET code = $1, area_name = $2, district_name = $3, city_id = $4, city_name = $5,
               state_name = $6, country_code = $7, status = $8, is_active = $9, updated_at = NOW()
           WHERE tenant_id = $10 AND id = $11
           RETURNING id, code, area_name AS "areaName", district_name AS "districtName",
                     city_id AS "cityId", city_name AS "cityName", state_name AS "stateName",
                     country_code AS "countryCode", status, is_active AS "isActive"`
        : `INSERT INTO cln_pincodes (id, tenant_id, code, area_name, district_name, city_id, city_name, state_name, country_code, status, is_active)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
           ON CONFLICT (tenant_id, country_code, code, area_name) DO UPDATE
           SET district_name = EXCLUDED.district_name, city_id = EXCLUDED.city_id, city_name = EXCLUDED.city_name,
               state_name = EXCLUDED.state_name, status = EXCLUDED.status, is_active = EXCLUDED.is_active, updated_at = NOW()
           RETURNING id, code, area_name AS "areaName", district_name AS "districtName",
                     city_id AS "cityId", city_name AS "cityName", state_name AS "stateName",
                     country_code AS "countryCode", status, is_active AS "isActive"`,
      existingId
        ? [normalizeUpper(dto.code), dto.areaName.trim(), dto.districtName?.trim() || null, dto.cityId || null, dto.cityName.trim(), dto.stateName?.trim() || null, normalizeUpper(dto.countryCode), status, isActive, tenantId, existingId]
        : [id, tenantId, normalizeUpper(dto.code), dto.areaName.trim(), dto.districtName?.trim() || null, dto.cityId || null, dto.cityName.trim(), dto.stateName?.trim() || null, normalizeUpper(dto.countryCode), status, isActive],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Pincode '${existingId}' not found`);
    return res.rows[0] as unknown as PincodeMasterItem;
  }

  async deletePincode(tenantId: string, id: string) {
    return this.guards.safeDeleteByTenant(tenantId, 'cln_pincodes', id, 'Pincode');
  }

  async listProceduresCatalog(tenantId: string): Promise<ProcedureCatalogItem[]> {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, code, name, category, snomed_cpt_code AS "snomedCptCode", specialty_name AS "specialtyName",
              default_duration_minutes AS "defaultDurationMinutes", base_price::float AS "basePrice",
              description, status, is_active AS "isActive", created_at AS "createdAt", updated_at AS "updatedAt"
       FROM cln_procedures_catalog WHERE tenant_id = $1 ORDER BY name ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows as unknown as ProcedureCatalogItem[];
  }

  async upsertProcedureCatalog(tenantId: string, dto: UpsertProcedureCatalogDto, existingId?: string): Promise<ProcedureCatalogItem> {
    const code = normalizeUpper(dto.code);
    const name = dto.name.trim();
    const dup = await this.dbService.query<{ id: string }>(
      `SELECT id FROM cln_procedures_catalog WHERE tenant_id = $1 AND (UPPER(code) = $2 OR LOWER(name) = LOWER($3)) AND id <> COALESCE($4, '') LIMIT 1`,
      [tenantId, code, name, existingId || ''],
      tenantId,
    );
    if (dup.rows[0]) throw new ConflictException(`Procedure '${name}' (${code}) already exists`);

    const id = existingId || `proccat_${crypto.randomBytes(6).toString('hex')}`;
    const status: MasterLifecycleStatus = dto.status || 'Active';
    const isActive = status === 'Active';
    const res = await this.dbService.query<Record<string, unknown>>(
      existingId
        ? `UPDATE cln_procedures_catalog
           SET code = $1, name = $2, category = $3, snomed_cpt_code = $4, specialty_name = $5,
               default_duration_minutes = $6, base_price = $7, description = $8, status = $9, is_active = $10, updated_at = NOW()
           WHERE tenant_id = $11 AND id = $12
           RETURNING id, code, name, category, snomed_cpt_code AS "snomedCptCode", specialty_name AS "specialtyName",
                     default_duration_minutes AS "defaultDurationMinutes", base_price::float AS "basePrice", description, status, is_active AS "isActive"`
        : `INSERT INTO cln_procedures_catalog (id, tenant_id, code, name, category, snomed_cpt_code, specialty_name, default_duration_minutes, base_price, description, status, is_active)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
           RETURNING id, code, name, category, snomed_cpt_code AS "snomedCptCode", specialty_name AS "specialtyName",
                     default_duration_minutes AS "defaultDurationMinutes", base_price::float AS "basePrice", description, status, is_active AS "isActive"`,
      existingId
        ? [code, name, dto.category || 'OUTPATIENT', dto.snomedCptCode || null, dto.specialtyName || null, dto.defaultDurationMinutes || 30, Number(dto.basePrice || 0), dto.description || null, status, isActive, tenantId, existingId]
        : [id, tenantId, code, name, dto.category || 'OUTPATIENT', dto.snomedCptCode || null, dto.specialtyName || null, dto.defaultDurationMinutes || 30, Number(dto.basePrice || 0), dto.description || null, status, isActive],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Procedure '${existingId}' not found`);
    return res.rows[0] as unknown as ProcedureCatalogItem;
  }

  async deleteProcedureCatalog(tenantId: string, id: string) {
    const cur = await this.dbService.query<{ code: string }>(`SELECT code FROM cln_procedures_catalog WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    if (cur.rows[0]) {
      const used = await this.dbService.query<{ cnt: string }>(`SELECT COUNT(*)::text AS cnt FROM cln_procedures WHERE tenant_id = $1 AND UPPER(procedure_code) = UPPER($2)`, [tenantId, cur.rows[0].code], tenantId);
      if (Number(used.rows[0]?.cnt || 0) > 0) {
        throw new ConflictException(`Procedure '${cur.rows[0].code}' is referenced by clinical encounters. Deactivate it instead.`);
      }
    }
    return this.guards.safeDeleteByTenant(tenantId, 'cln_procedures_catalog', id, 'Procedure');
  }

  async listUoms(tenantId: string): Promise<UomMasterItem[]> {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, uom_code AS "uomCode", uom_name AS "uomName", is_integer AS "isInteger",
              description, status, is_active AS "isActive", is_global_shared AS "isGlobalShared"
       FROM cat_uoms
       WHERE tenant_id = $1 OR (is_global_shared = true AND tenant_id = 'system')
       ORDER BY uom_name ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows as unknown as UomMasterItem[];
  }

  async upsertUom(tenantId: string, dto: UpsertUomDto, existingId?: string): Promise<UomMasterItem> {
    const code = normalizeUpper(dto.uomCode);
    const id = existingId || `uom_${crypto.randomBytes(6).toString('hex')}`;
    const status: MasterLifecycleStatus = dto.status || 'Active';
    const isActive = status === 'Active';
    const res = await this.dbService.query<Record<string, unknown>>(
      existingId
        ? `UPDATE cat_uoms SET uom_code = $1, uom_name = $2, is_integer = $3, description = $4, status = $5, is_active = $6, updated_at = NOW()
           WHERE tenant_id = $7 AND id = $8
           RETURNING id, uom_code AS "uomCode", uom_name AS "uomName", is_integer AS "isInteger", description, status, is_active AS "isActive", is_global_shared AS "isGlobalShared"`
        : `INSERT INTO cat_uoms (id, tenant_id, uom_code, uom_name, is_integer, description, status, is_active, is_global_shared)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
           ON CONFLICT (tenant_id, uom_code) DO UPDATE
           SET uom_name = EXCLUDED.uom_name, is_integer = EXCLUDED.is_integer, description = EXCLUDED.description, status = EXCLUDED.status, is_active = EXCLUDED.is_active, updated_at = NOW()
           RETURNING id, uom_code AS "uomCode", uom_name AS "uomName", is_integer AS "isInteger", description, status, is_active AS "isActive", is_global_shared AS "isGlobalShared"`,
      existingId
        ? [code, dto.uomName.trim(), dto.isInteger ?? true, dto.description || null, status, isActive, tenantId, existingId]
        : [id, tenantId, code, dto.uomName.trim(), dto.isInteger ?? true, dto.description || null, status, isActive, tenantId === 'system'],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`UOM '${existingId}' not found`);
    return res.rows[0] as unknown as UomMasterItem;
  }

  async deleteUom(tenantId: string, id: string) {
    const cur = await this.dbService.query<{ uom_code: string; tenant_id: string }>(`SELECT uom_code, tenant_id FROM cat_uoms WHERE id = $1`, [id], tenantId);
    if (!cur.rows[0]) throw new NotFoundException(`UOM '${id}' not found`);
    if (cur.rows[0].tenant_id !== tenantId) {
      throw new ConflictException('Platform-shared units cannot be deleted by tenant organizations.');
    }
    const used = await this.dbService.query<{ cnt: string }>(
      `SELECT (
         (SELECT COUNT(*) FROM cln_pharmacy_items WHERE tenant_id = $1 AND UPPER(uom) = UPPER($2)) +
         (SELECT COUNT(*) FROM cln_lab_tests WHERE tenant_id = $1 AND UPPER(COALESCE(uom_code, units, '')) = UPPER($2))
       )::text AS cnt`,
      [tenantId, cur.rows[0].uom_code],
      tenantId,
    );
    if (Number(used.rows[0]?.cnt || 0) > 0) {
      throw new ConflictException(`UOM '${cur.rows[0].uom_code}' is used by medications or lab tests. Deactivate it instead.`);
    }
    return this.guards.safeDeleteByTenant(tenantId, 'cat_uoms', id, 'Unit of Measurement');
  }

  async listLabReferenceRanges(tenantId: string, labTestId?: string): Promise<LabReferenceRangeItem[]> {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT r.id, r.lab_test_id AS "labTestId", t.test_name AS "testName", t.test_code AS "testCode",
              r.age_group AS "ageGroup", r.sex, r.min_age_years AS "minAgeYears", r.max_age_years AS "maxAgeYears",
              r.min_value::float AS "minValue", r.max_value::float AS "maxValue",
              r.critical_low::float AS "criticalLow", r.critical_high::float AS "criticalHigh",
              r.unit, r.reference_text AS "referenceText", r.status, r.is_active AS "isActive"
       FROM cln_lab_reference_ranges r
       JOIN cln_lab_tests t ON t.id = r.lab_test_id
       WHERE r.tenant_id = $1 AND ($2::text IS NULL OR r.lab_test_id = $2)
       ORDER BY t.test_name ASC, r.age_group ASC`,
      [tenantId, labTestId || null],
      tenantId,
    );
    return res.rows as unknown as LabReferenceRangeItem[];
  }

  async upsertLabReferenceRange(tenantId: string, dto: UpsertLabReferenceRangeDto, existingId?: string): Promise<LabReferenceRangeItem> {
    const id = existingId || `lrr_${crypto.randomBytes(6).toString('hex')}`;
    const status: MasterLifecycleStatus = dto.status || 'Active';
    const isActive = status === 'Active';
    const res = await this.dbService.query<Record<string, unknown>>(
      existingId
        ? `UPDATE cln_lab_reference_ranges
           SET lab_test_id = $1, age_group = $2, sex = $3, min_age_years = $4, max_age_years = $5,
               min_value = $6, max_value = $7, critical_low = $8, critical_high = $9, unit = $10,
               reference_text = $11, status = $12, is_active = $13, updated_at = NOW()
           WHERE tenant_id = $14 AND id = $15
           RETURNING id, lab_test_id AS "labTestId", age_group AS "ageGroup", sex, min_age_years AS "minAgeYears",
                     max_age_years AS "maxAgeYears", min_value::float AS "minValue", max_value::float AS "maxValue",
                     critical_low::float AS "criticalLow", critical_high::float AS "criticalHigh", unit,
                     reference_text AS "referenceText", status, is_active AS "isActive"`
        : `INSERT INTO cln_lab_reference_ranges
             (id, tenant_id, lab_test_id, age_group, sex, min_age_years, max_age_years, min_value, max_value, critical_low, critical_high, unit, reference_text, status, is_active)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
           RETURNING id, lab_test_id AS "labTestId", age_group AS "ageGroup", sex, min_age_years AS "minAgeYears",
                     max_age_years AS "maxAgeYears", min_value::float AS "minValue", max_value::float AS "maxValue",
                     critical_low::float AS "criticalLow", critical_high::float AS "criticalHigh", unit,
                     reference_text AS "referenceText", status, is_active AS "isActive"`,
      existingId
        ? [dto.labTestId, dto.ageGroup.trim().toUpperCase(), dto.sex, dto.minAgeYears ?? null, dto.maxAgeYears ?? null, dto.minValue ?? null, dto.maxValue ?? null, dto.criticalLow ?? null, dto.criticalHigh ?? null, dto.unit || null, dto.referenceText || null, status, isActive, tenantId, existingId]
        : [id, tenantId, dto.labTestId, dto.ageGroup.trim().toUpperCase(), dto.sex, dto.minAgeYears ?? null, dto.maxAgeYears ?? null, dto.minValue ?? null, dto.maxValue ?? null, dto.criticalLow ?? null, dto.criticalHigh ?? null, dto.unit || null, dto.referenceText || null, status, isActive],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Reference range '${existingId}' not found`);
    return res.rows[0] as unknown as LabReferenceRangeItem;
  }

  async deleteLabReferenceRange(tenantId: string, id: string) {
    return this.guards.safeDeleteByTenant(tenantId, 'cln_lab_reference_ranges', id, 'Lab Reference Range');
  }
}
