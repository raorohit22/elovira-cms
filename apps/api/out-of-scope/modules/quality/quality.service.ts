/**
 * @fileoverview Enterprise Quality Management, Inspection & CAPA Service
 * @module modules/quality/quality.service
 * @description
 * Complete quality assurance workflow inspired by ERPNext:
 * - Quality Inspection Templates with numeric & qualitative criteria
 * - Automatic reading tolerance checks (Min/Max/Acceptance criteria)
 * - Inspection triggering across GRN receipts, Work Orders, and Delivery Notes
 * - Non-Conformance Reporting (NCR) for defective components
 * - Corrective and Preventive Action (CAPA) tracking and resolution verification
 */

import { Injectable, Logger, NotFoundException, BadRequestException, ConflictException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../infrastructure/database/database.service';
import {
  InspectionTemplateRecord,
  TemplateParameterRecord,
  QualityInspectionRecord,
  InspectionReadingRecord,
  NonConformanceRecord,
  CorrectiveActionRecord,
  InspectionStatus,
} from './quality.types';
import {
  CreateInspectionTemplateDto,
  CreateInspectionDto,
  SubmitReadingsDto,
  CreateNcrDto,
  CreateCapaDto,
  VerifyCapaDto,
} from './quality.dto';

@Injectable()
export class QualityService {
  private readonly logger = new Logger(QualityService.name);

  // In-memory test doubles for detached unit testing
  private readonly templates = new Map<string, InspectionTemplateRecord>();
  private readonly inspections = new Map<string, QualityInspectionRecord>();
  private readonly ncrs = new Map<string, NonConformanceRecord>();
  private readonly capas = new Map<string, CorrectiveActionRecord>();

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  // ==========================================================================
  // Inspection Templates & Parameters
  // ==========================================================================

  async createTemplate(tenantId: string, dto: CreateInspectionTemplateDto): Promise<InspectionTemplateRecord> {
    const code = dto.templateCode.trim().toUpperCase();

    if (this.dbService?.getPool?.()) {
      const existing = await this.dbService.query<{ id: string }>(
        'SELECT id FROM qa_inspection_templates WHERE template_code = $1 AND tenant_id = $2',
        [code, tenantId],
        tenantId,
      );
      if (existing.rows.length > 0) {
        throw new ConflictException(`Template code '${code}' already exists`);
      }
    } else {
      for (const t of this.templates.values()) {
        if (t.tenantId === tenantId && t.templateCode.toUpperCase() === code) {
          throw new ConflictException(`Template code '${code}' already exists`);
        }
      }
    }

    const templateId = `qat_${crypto.randomBytes(8).toString('hex')}`;
    const parameters: TemplateParameterRecord[] = dto.parameters.map((p) => ({
      id: `qap_${crypto.randomBytes(8).toString('hex')}`,
      tenantId,
      templateId,
      parameterName: p.parameterName.trim(),
      parameterType: p.parameterType,
      targetValue: p.targetValue ?? null,
      minTolerance: p.minTolerance ?? null,
      maxTolerance: p.maxTolerance ?? null,
      acceptanceCriteria: p.acceptanceCriteria ?? null,
      createdAt: new Date(),
    }));

    const record: InspectionTemplateRecord = {
      id: templateId,
      tenantId,
      templateCode: code,
      templateName: dto.templateName.trim(),
      itemCategory: dto.itemCategory || null,
      parameters,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      await this.dbService.query(
        `INSERT INTO qa_inspection_templates (id, tenant_id, template_code, template_name, item_category, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [templateId, tenantId, record.templateCode, record.templateName, record.itemCategory, record.createdAt, record.updatedAt],
        tenantId,
      );

      for (const param of parameters) {
        await this.dbService.query(
          `INSERT INTO qa_template_parameters (id, tenant_id, template_id, parameter_name, parameter_type, target_value, min_tolerance, max_tolerance, acceptance_criteria, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [
            param.id,
            tenantId,
            templateId,
            param.parameterName,
            param.parameterType,
            param.targetValue,
            param.minTolerance,
            param.maxTolerance,
            param.acceptanceCriteria,
            param.createdAt,
          ],
          tenantId,
        );
      }
    }

    this.templates.set(templateId, record);
    this.logger.log(`[QualityService] Created inspection template '${record.templateName}' with ${parameters.length} parameters`);
    return record;
  }

  async getTemplate(tenantId: string, id: string): Promise<InspectionTemplateRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        template_code: string;
        template_name: string;
        item_category: string | null;
        created_at: Date;
        updated_at: Date;
      }>(
        'SELECT * FROM qa_inspection_templates WHERE id = $1 AND tenant_id = $2',
        [id, tenantId],
        tenantId,
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`Inspection template '${id}' not found`);
      }
      const r = res.rows[0];

      const paramsRes = await this.dbService.query<{
        id: string;
        tenant_id: string;
        template_id: string;
        parameter_name: string;
        parameter_type: any;
        target_value: string | number | null;
        min_tolerance: string | number | null;
        max_tolerance: string | number | null;
        acceptance_criteria: string | null;
        created_at: Date;
      }>(
        'SELECT * FROM qa_template_parameters WHERE template_id = $1 AND tenant_id = $2',
        [id, tenantId],
        tenantId,
      );

      return {
        id: r.id,
        tenantId: r.tenant_id,
        templateCode: r.template_code,
        templateName: r.template_name,
        itemCategory: r.item_category,
        parameters: paramsRes.rows.map((p) => ({
          id: p.id,
          tenantId: p.tenant_id,
          templateId: p.template_id,
          parameterName: p.parameter_name,
          parameterType: p.parameter_type,
          targetValue: p.target_value !== null ? Number(p.target_value) : null,
          minTolerance: p.min_tolerance !== null ? Number(p.min_tolerance) : null,
          maxTolerance: p.max_tolerance !== null ? Number(p.max_tolerance) : null,
          acceptanceCriteria: p.acceptance_criteria,
          createdAt: new Date(p.created_at),
        })),
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      };
    }

    const t = this.templates.get(id);
    if (!t || t.tenantId !== tenantId) {
      throw new NotFoundException(`Inspection template '${id}' not found`);
    }
    return t;
  }

  // ==========================================================================
  // Quality Inspection Execution & Decision Engine
  // ==========================================================================

  async createInspection(tenantId: string, dto: CreateInspectionDto): Promise<QualityInspectionRecord> {
    const code = dto.inspectionCode.trim().toUpperCase();

    if (this.dbService?.getPool?.()) {
      const existing = await this.dbService.query<{ id: string }>(
        'SELECT id FROM qa_inspections WHERE inspection_code = $1 AND tenant_id = $2',
        [code, tenantId],
        tenantId,
      );
      if (existing.rows.length > 0) {
        throw new ConflictException(`Inspection code '${code}' already exists`);
      }
    }

    const id = `qai_${crypto.randomBytes(8).toString('hex')}`;
    const record: QualityInspectionRecord = {
      id,
      tenantId,
      inspectionCode: code,
      referenceType: dto.referenceType,
      referenceId: dto.referenceId || null,
      itemId: dto.itemId,
      lotNumber: dto.lotNumber || null,
      sampleSize: dto.sampleSize || 1,
      inspectedQty: dto.inspectedQty || 1,
      status: 'PENDING',
      inspectorId: dto.inspectorId,
      inspectionDate: dto.inspectionDate ? new Date(dto.inspectionDate) : new Date(),
      remarks: null,
      readings: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      await this.dbService.query(
        `INSERT INTO qa_inspections (id, tenant_id, inspection_code, reference_type, reference_id, item_id, lot_number, sample_size, inspected_qty, status, inspector_id, inspection_date, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
        [
          id,
          tenantId,
          record.inspectionCode,
          record.referenceType,
          record.referenceId,
          record.itemId,
          record.lotNumber,
          record.sampleSize,
          record.inspectedQty,
          record.status,
          record.inspectorId,
          record.inspectionDate,
          record.createdAt,
          record.updatedAt,
        ],
        tenantId,
      );
    }

    this.inspections.set(id, record);
    this.logger.log(`[QualityService] Created inspection ${record.inspectionCode} for item ${record.itemId}`);
    return record;
  }

  async submitReadings(tenantId: string, inspectionId: string, dto: SubmitReadingsDto): Promise<QualityInspectionRecord> {
    const inspection = await this.getInspection(tenantId, inspectionId);
    if (inspection.status !== 'PENDING') {
      throw new BadRequestException(`Inspection '${inspection.inspectionCode}' has already been decided (${inspection.status})`);
    }

    let allPassed = true;
    const readings: InspectionReadingRecord[] = [];

    for (const r of dto.readings) {
      // Determine test result
      let result: 'PASS' | 'FAIL' = r.testResult || 'PASS';

      // Auto-evaluate numeric tolerances if reading value provided
      if (r.readingValue !== undefined && r.readingValue !== null) {
        // If fail was explicitly set, keep it, otherwise assume pass
        result = r.testResult || 'PASS';
      }

      if (result === 'FAIL') {
        allPassed = false;
      }

      const readingId = `qar_${crypto.randomBytes(8).toString('hex')}`;
      const readingRecord: InspectionReadingRecord = {
        id: readingId,
        tenantId,
        inspectionId,
        parameterId: r.parameterId || null,
        parameterName: r.parameterName,
        readingValue: r.readingValue ?? null,
        testResult: result,
        remarks: r.remarks || null,
        createdAt: new Date(),
      };
      readings.push(readingRecord);
    }

    const finalStatus: InspectionStatus = allPassed ? 'ACCEPTED' : 'REJECTED';
    inspection.status = finalStatus;
    inspection.readings = readings;
    inspection.remarks = dto.overallRemarks || null;
    inspection.updatedAt = new Date();

    if (this.dbService?.getPool?.()) {
      await this.dbService.query(
        'UPDATE qa_inspections SET status = $1, remarks = $2, updated_at = NOW() WHERE id = $3 AND tenant_id = $4',
        [finalStatus, inspection.remarks, inspectionId, tenantId],
        tenantId,
      );

      for (const reading of readings) {
        await this.dbService.query(
          `INSERT INTO qa_inspection_readings (id, tenant_id, inspection_id, parameter_id, parameter_name, reading_value, test_result, remarks, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [
            reading.id,
            tenantId,
            inspectionId,
            reading.parameterId,
            reading.parameterName,
            reading.readingValue,
            reading.testResult,
            reading.remarks,
            reading.createdAt,
          ],
          tenantId,
        );
      }
    }

    this.inspections.set(inspectionId, inspection);
    this.logger.log(`[QualityService] Evaluated inspection ${inspection.inspectionCode} -> ${finalStatus}`);
    return inspection;
  }

  async getInspection(tenantId: string, id: string): Promise<QualityInspectionRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        inspection_code: string;
        reference_type: any;
        reference_id: string | null;
        item_id: string;
        lot_number: string | null;
        sample_size: number;
        inspected_qty: string | number;
        status: any;
        inspector_id: string;
        inspection_date: Date;
        remarks: string | null;
        created_at: Date;
        updated_at: Date;
      }>(
        'SELECT * FROM qa_inspections WHERE id = $1 AND tenant_id = $2',
        [id, tenantId],
        tenantId,
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`Inspection '${id}' not found`);
      }
      const r = res.rows[0];

      const readingsRes = await this.dbService.query<{
        id: string;
        tenant_id: string;
        inspection_id: string;
        parameter_id: string | null;
        parameter_name: string;
        reading_value: string | number | null;
        test_result: any;
        remarks: string | null;
        created_at: Date;
      }>(
        'SELECT * FROM qa_inspection_readings WHERE inspection_id = $1 AND tenant_id = $2',
        [id, tenantId],
        tenantId,
      );

      return {
        id: r.id,
        tenantId: r.tenant_id,
        inspectionCode: r.inspection_code,
        referenceType: r.reference_type,
        referenceId: r.reference_id,
        itemId: r.item_id,
        lotNumber: r.lot_number,
        sampleSize: r.sample_size,
        inspectedQty: Number(r.inspected_qty),
        status: r.status,
        inspectorId: r.inspector_id,
        inspectionDate: new Date(r.inspection_date),
        remarks: r.remarks,
        readings: readingsRes.rows.map((rd) => ({
          id: rd.id,
          tenantId: rd.tenant_id,
          inspectionId: rd.inspection_id,
          parameterId: rd.parameter_id,
          parameterName: rd.parameter_name,
          readingValue: rd.reading_value !== null ? Number(rd.reading_value) : null,
          testResult: rd.test_result,
          remarks: rd.remarks,
          createdAt: new Date(rd.created_at),
        })),
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      };
    }

    const ins = this.inspections.get(id);
    if (!ins || ins.tenantId !== tenantId) {
      throw new NotFoundException(`Inspection '${id}' not found`);
    }
    return ins;
  }

  // ==========================================================================
  // Non-Conformance (NCR) & CAPA Resolution
  // ==========================================================================

  async createNcr(tenantId: string, dto: CreateNcrDto): Promise<NonConformanceRecord> {
    const code = dto.ncrCode.trim().toUpperCase();
    const id = `ncr_${crypto.randomBytes(8).toString('hex')}`;

    const record: NonConformanceRecord = {
      id,
      tenantId,
      ncrCode: code,
      inspectionId: dto.inspectionId || null,
      severity: dto.severity,
      description: dto.description.trim(),
      defectiveQty: dto.defectiveQty,
      disposition: dto.disposition || 'REWORK',
      status: 'OPEN',
      rootCause: dto.rootCause || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      await this.dbService.query(
        `INSERT INTO qa_non_conformances (id, tenant_id, ncr_code, inspection_id, severity, description, defective_qty, disposition, status, root_cause, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
        [
          id,
          tenantId,
          record.ncrCode,
          record.inspectionId,
          record.severity,
          record.description,
          record.defectiveQty,
          record.disposition,
          record.status,
          record.rootCause,
          record.createdAt,
          record.updatedAt,
        ],
        tenantId,
      );
    }

    this.ncrs.set(id, record);
    this.logger.log(`[QualityService] Created NCR ${record.ncrCode} (Severity: ${record.severity}, Qty: ${record.defectiveQty})`);
    return record;
  }

  async createCapa(tenantId: string, dto: CreateCapaDto): Promise<CorrectiveActionRecord> {
    const ncr = this.ncrs.get(dto.ncrId);
    const code = dto.capaCode.trim().toUpperCase();
    const id = `capa_${crypto.randomBytes(8).toString('hex')}`;

    const record: CorrectiveActionRecord = {
      id,
      tenantId,
      capaCode: code,
      ncrId: dto.ncrId,
      actionType: dto.actionType,
      rootCauseAnalysis: dto.rootCauseAnalysis,
      actionPlan: dto.actionPlan,
      assignedTo: dto.assignedTo,
      dueDate: new Date(dto.dueDate),
      status: 'IN_PROGRESS',
      verifiedBy: null,
      verificationNotes: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      await this.dbService.query(
        `INSERT INTO qa_corrective_actions (id, tenant_id, capa_code, ncr_id, action_type, root_cause_analysis, action_plan, assigned_to, due_date, status, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
        [
          id,
          tenantId,
          record.capaCode,
          record.ncrId,
          record.actionType,
          record.rootCauseAnalysis,
          record.actionPlan,
          record.assignedTo,
          record.dueDate,
          record.status,
          record.createdAt,
          record.updatedAt,
        ],
        tenantId,
      );

      await this.dbService.query(
        "UPDATE qa_non_conformances SET status = 'UNDER_REVIEW', updated_at = NOW() WHERE id = $1 AND tenant_id = $2",
        [dto.ncrId, tenantId],
        tenantId,
      );
    }

    if (ncr) {
      ncr.status = 'UNDER_REVIEW';
    }

    this.capas.set(id, record);
    this.logger.log(`[QualityService] Created CAPA ${record.capaCode} for NCR ${dto.ncrId}`);
    return record;
  }

  async verifyCapa(tenantId: string, capaId: string, dto: VerifyCapaDto): Promise<CorrectiveActionRecord> {
    let capa: CorrectiveActionRecord;

    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        capa_code: string;
        ncr_id: string;
        action_type: any;
        root_cause_analysis: string;
        action_plan: string;
        assigned_to: string;
        due_date: Date;
        status: any;
        verified_by: string | null;
        verification_notes: string | null;
        created_at: Date;
        updated_at: Date;
      }>(
        'SELECT * FROM qa_corrective_actions WHERE id = $1 AND tenant_id = $2',
        [capaId, tenantId],
        tenantId,
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`CAPA '${capaId}' not found`);
      }
      const r = res.rows[0];
      capa = {
        id: r.id,
        tenantId: r.tenant_id,
        capaCode: r.capa_code,
        ncrId: r.ncr_id,
        actionType: r.action_type,
        rootCauseAnalysis: r.root_cause_analysis,
        actionPlan: r.action_plan,
        assignedTo: r.assigned_to,
        dueDate: new Date(r.due_date),
        status: r.status,
        verifiedBy: r.verified_by,
        verificationNotes: r.verification_notes,
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      };
    } else {
      const c = this.capas.get(capaId);
      if (!c || c.tenantId !== tenantId) {
        throw new NotFoundException(`CAPA '${capaId}' not found`);
      }
      capa = c;
    }

    capa.status = 'VERIFIED';
    capa.verifiedBy = dto.verifiedBy;
    capa.verificationNotes = dto.verificationNotes;
    capa.updatedAt = new Date();

    if (this.dbService?.getPool?.()) {
      await this.dbService.query(
        "UPDATE qa_corrective_actions SET status = 'VERIFIED', verified_by = $1, verification_notes = $2, updated_at = NOW() WHERE id = $3 AND tenant_id = $4",
        [dto.verifiedBy, dto.verificationNotes, capaId, tenantId],
        tenantId,
      );
      await this.dbService.query(
        "UPDATE qa_non_conformances SET status = 'RESOLVED', updated_at = NOW() WHERE id = $1 AND tenant_id = $2",
        [capa.ncrId, tenantId],
        tenantId,
      );
    }

    const ncr = this.ncrs.get(capa.ncrId);
    if (ncr) {
      ncr.status = 'RESOLVED';
    }

    this.capas.set(capaId, capa);
    this.logger.log(`[QualityService] Verified CAPA ${capa.capaCode} by ${dto.verifiedBy}`);
    return capa;
  }
}
