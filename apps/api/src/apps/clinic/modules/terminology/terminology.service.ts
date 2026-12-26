/**
 * @fileoverview Clinical Terminology, Code Systems & Concept Mapping (Module 28)
 * @module apps/clinic/modules/terminology/terminology.service
 */

import { BadRequestException, ConflictException, Injectable, Logger, NotFoundException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../../../infrastructure/database/database.service';
import { AuditService } from '../../../../modules/audit/audit.service';
import { ReferenceDataService } from '../../../../modules/reference-data/reference-data.service';
import { ReferenceItemRecord } from '../../../../modules/reference-data/reference-data.types';
import { ClinicRepository } from '../../repositories/clinic.repository';

export interface TerminologyConceptDto {
  code: string;
  systemCode?: string;
  displayName: string;
  conceptClass?: string;
  parentCode?: string;
  description?: string;
  status?: 'Active' | 'Inactive' | 'Archived';
}

export interface TerminologyConceptView {
  id: string;
  tenantId: string;
  code: string;
  systemCode: string;
  displayName: string;
  label: string;
  conceptClass: string;
  parentCode?: string | null;
  description?: string | null;
  status: string;
  isActive: boolean;
  isGlobalShared: boolean;
}

@Injectable()
export class TerminologyService {
  private readonly logger = new Logger(TerminologyService.name);

  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly refDataService?: ReferenceDataService,
    @Optional() private readonly dbService?: DatabaseService,
    @Optional() private readonly auditService?: AuditService,
  ) {}

  async ensureStandardMedicalCodeSystems(tenantId: string): Promise<void> {
    if (!this.refDataService) return;
    const systems = [
      { code: 'ICD10', name: 'International Classification of Diseases, 10th Revision (ICD-10-CM)', description: 'Standardized diagnosis classification codes' },
      { code: 'LOINC', name: 'Logical Observation Identifiers Names and Codes (LOINC)', description: 'Standard laboratory diagnostic observation codes' },
      { code: 'RXNORM', name: 'RxNorm Clinical Drug Terminology', description: 'Normalized clinical medication identifiers' },
    ];
    for (const sys of systems) {
      try {
        await this.refDataService.createTable(tenantId, sys);
      } catch (_) {
        // Ignore existing table errors so initialization stays idempotent
      }
    }
  }

  async registerConcept(
    tenantId: string,
    systemCode: 'ICD10' | 'LOINC' | 'RXNORM' | string,
    code: string,
    display: string,
    metadata?: Record<string, unknown>,
  ): Promise<ReferenceItemRecord | null> {
    if (this.dbService?.getPool?.()) {
      await this.upsertConceptInDb(tenantId, { code, systemCode, displayName: display, description: String(metadata?.description || '') });
    }
    if (!this.refDataService) return null;
    await this.ensureStandardMedicalCodeSystems(tenantId);
    return this.refDataService.upsertItem(tenantId, systemCode, { code, label: display, metadata: metadata || {} });
  }

  async getConcept(tenantId: string, systemCode: string, code: string): Promise<ReferenceItemRecord | undefined> {
    if (!this.refDataService) return undefined;
    const items = await this.refDataService.getItems(tenantId, systemCode);
    return items.find((i) => i.code === code);
  }

  async listConcepts(tenantId: string, systemCode = 'ICD10'): Promise<ReferenceItemRecord[]> {
    if (this.dbService?.getPool?.()) {
      const dbRows = await this.listCatalogConcepts(tenantId, systemCode);
      if (dbRows.length > 0) {
        return dbRows.map((c) => ({
          id: c.id,
          tableId: c.systemCode,
          tableCode: c.systemCode,
          tenantId: c.tenantId,
          code: c.code,
          label: c.displayName,
          description: c.description ?? undefined,
          sortOrder: 0,
          metadata: { conceptClass: c.conceptClass, description: c.description },
          status: (c.status as 'Active' | 'Inactive' | 'Archived') || (c.isActive ? 'Active' : 'Inactive'),
          isActive: c.isActive,
          isGlobalShared: c.isGlobalShared,
          createdAt: new Date(),
          updatedAt: new Date(),
        }));
      }
    }
    if (!this.refDataService) return [];
    await this.ensureStandardMedicalCodeSystems(tenantId);
    return this.refDataService.getItems(tenantId, systemCode);
  }

  /** Lists terminology concepts (ICD-10, SNOMED, LOINC, RxNorm) supporting shared system baselines. */
  async listCatalogConcepts(tenantId: string, systemCode?: string, search?: string): Promise<TerminologyConceptView[]> {
    if (!this.dbService?.getPool?.()) return [];
    const params: unknown[] = [tenantId];
    const clauses: string[] = [];
    if (systemCode && systemCode.toUpperCase() !== 'ALL') {
      const norm = systemCode.toUpperCase();
      clauses.push(norm === 'ICD10' || norm === 'ICD-10' ? `UPPER(code_system) IN ('ICD10', 'ICD-10', 'ICD-10-CM')` : `UPPER(code_system) = $${params.push(norm)}`);
    }
    if (search?.trim()) {
      const q = `%${search.trim()}%`;
      clauses.push(`(concept_code ILIKE $${params.push(q)} OR display_name ILIKE $${params.push(q)} OR COALESCE(description, '') ILIKE $${params.push(q)})`);
    }
    const whereExtra = clauses.length > 0 ? `AND ${clauses.join(' AND ')}` : '';
    const res = await this.dbService.query<TerminologyConceptView>(
      `SELECT id, tenant_id AS "tenantId", concept_code AS code, code_system AS "systemCode",
              display_name AS "displayName", display_name AS label, concept_class AS "conceptClass",
              parent_code AS "parentCode", description, COALESCE(status, CASE WHEN is_active THEN 'Active' ELSE 'Inactive' END) AS status,
              is_active AS "isActive", is_global_shared AS "isGlobalShared"
       FROM (
         SELECT DISTINCT ON (UPPER(code_system), UPPER(concept_code)) *
         FROM cln_terminology_concepts
         WHERE (tenant_id = $1 OR (is_global_shared = true AND tenant_id = 'system')) ${whereExtra}
         ORDER BY UPPER(code_system), UPPER(concept_code), (CASE WHEN tenant_id = $1 THEN 0 ELSE 1 END) ASC
       ) c
       ORDER BY code_system ASC, concept_code ASC`,
      params,
      tenantId,
    );
    return res.rows;
  }

  async createCatalogConcept(tenantId: string, dto: TerminologyConceptDto, actorId = 'system'): Promise<TerminologyConceptView> {
    if (!this.dbService?.getPool?.()) throw new NotFoundException('Database unavailable');
    const code = (dto?.code || '').trim().toUpperCase();
    const displayName = (dto?.displayName || '').trim();
    if (!code || !displayName) {
      throw new BadRequestException('Both terminology code and displayName are required');
    }
    const systemCode = (dto.systemCode || 'ICD-10').trim().toUpperCase();
    const dup = await this.dbService.query<{ id: string }>(
      `SELECT id FROM cln_terminology_concepts WHERE tenant_id = $1 AND UPPER(concept_code) = $2 AND UPPER(code_system) = $3 LIMIT 1`,
      [tenantId, code, systemCode],
      tenantId,
    );
    if (dup.rows[0]) throw new ConflictException(`Terminology code '${code}' already exists in ${systemCode}`);
    const saved = await this.upsertConceptInDb(tenantId, dto);
    await this.auditService?.log({ actorId, action: 'master.terminology.created', resource: 'cln_terminology_concepts', resourceId: saved.id, explicitTenantId: tenantId, afterState: { code, systemCode, displayName: saved.displayName } });
    return saved;
  }

  async updateCatalogConcept(tenantId: string, id: string, dto: Partial<TerminologyConceptDto>, actorId = 'system'): Promise<TerminologyConceptView> {
    if (!this.dbService?.getPool?.()) throw new NotFoundException('Database unavailable');
    const status = dto.status;
    const isActive = status ? status === 'Active' : undefined;
    const res = await this.dbService.query<TerminologyConceptView>(
      `UPDATE cln_terminology_concepts
       SET concept_code = COALESCE($1, concept_code), code_system = COALESCE($2, code_system),
           display_name = COALESCE($3, display_name), concept_class = COALESCE($4, concept_class),
           parent_code = COALESCE($5, parent_code), description = COALESCE($6, description),
           status = COALESCE($7, status), is_active = COALESCE($8, is_active), updated_at = NOW()
       WHERE tenant_id = $9 AND id = $10
       RETURNING id, tenant_id AS "tenantId", concept_code AS code, code_system AS "systemCode", display_name AS "displayName", display_name AS label, concept_class AS "conceptClass", parent_code AS "parentCode", description, status, is_active AS "isActive", is_global_shared AS "isGlobalShared"`,
      [dto.code?.trim().toUpperCase() ?? null, dto.systemCode?.trim().toUpperCase() ?? null, dto.displayName?.trim() ?? null, dto.conceptClass?.trim().toUpperCase() ?? null, dto.parentCode ?? null, dto.description ?? null, status ?? null, isActive ?? null, tenantId, id],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Terminology concept '${id}' not found in tenant`);
    await this.auditService?.log({ actorId, action: 'master.terminology.updated', resource: 'cln_terminology_concepts', resourceId: id, explicitTenantId: tenantId, afterState: dto as Record<string, unknown> });
    return res.rows[0];
  }

  async deleteCatalogConcept(tenantId: string, id: string, actorId = 'system') {
    if (!this.dbService?.getPool?.()) throw new NotFoundException('Database unavailable');
    const cur = await this.dbService.query<{ concept_code: string; display_name: string; tenant_id: string }>(
      `SELECT concept_code, display_name, tenant_id FROM cln_terminology_concepts WHERE id = $1 AND (tenant_id = $2 OR (is_global_shared = true AND tenant_id = 'system'))`,
      [id, tenantId],
      tenantId,
    );
    if (!cur.rows[0]) throw new NotFoundException(`Terminology concept '${id}' not found`);
    if (cur.rows[0].tenant_id !== tenantId) throw new ConflictException(`Platform-shared terminology '${cur.rows[0].concept_code}' cannot be deleted by tenant`);
    const used = await this.dbService.query<{ cnt: string }>(`SELECT COUNT(*)::text AS cnt FROM cln_diagnoses WHERE tenant_id = $1 AND UPPER(icd10_code) = UPPER($2)`, [tenantId, cur.rows[0].concept_code], tenantId);
    if (Number(used.rows[0]?.cnt || 0) > 0) throw new ConflictException(`Diagnosis '${cur.rows[0].concept_code}' is recorded on patient encounters. Deactivate instead.`);
    await this.dbService.query(`DELETE FROM cln_terminology_concepts WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    await this.auditService?.log({ actorId, action: 'master.terminology.deleted', resource: 'cln_terminology_concepts', resourceId: id, explicitTenantId: tenantId, beforeState: cur.rows[0] });
    return { deleted: true, id };
  }

  private async upsertConceptInDb(tenantId: string, dto: TerminologyConceptDto): Promise<TerminologyConceptView> {
    const id = `term_${crypto.randomBytes(6).toString('hex')}`;
    const code = dto.code.trim().toUpperCase();
    const systemCode = (dto.systemCode || 'ICD-10').trim().toUpperCase();
    const status = dto.status || 'Active';
    const isActive = status === 'Active';
    const res = await this.dbService!.query<TerminologyConceptView>(
      `INSERT INTO cln_terminology_concepts (id, tenant_id, concept_code, code_system, display_name, concept_class, parent_code, description, status, is_active, is_global_shared)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       ON CONFLICT (tenant_id, concept_code, code_system) DO UPDATE
       SET display_name = EXCLUDED.display_name, concept_class = EXCLUDED.concept_class, description = EXCLUDED.description, status = EXCLUDED.status, is_active = EXCLUDED.is_active, updated_at = NOW()
       RETURNING id, tenant_id AS "tenantId", concept_code AS code, code_system AS "systemCode", display_name AS "displayName", display_name AS label, concept_class AS "conceptClass", parent_code AS "parentCode", description, status, is_active AS "isActive", is_global_shared AS "isGlobalShared"`,
      [id, tenantId, code, systemCode, dto.displayName.trim(), (dto.conceptClass || 'DIAGNOSIS').toUpperCase(), dto.parentCode || null, dto.description || null, status, isActive, tenantId === 'system'],
      tenantId,
    );
    return res.rows[0];
  }
}
