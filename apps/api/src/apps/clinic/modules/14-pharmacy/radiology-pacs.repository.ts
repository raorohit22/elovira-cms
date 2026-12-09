/**
 * @fileoverview PostgreSQL Radiology Information System (RIS) & PACS DICOM Metadata Repository
 * @module apps/clinic/modules/14-pharmacy/radiology-pacs.repository
 */

import { Injectable, NotFoundException } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../../../infrastructure/database/database.service';
import type { DicomStudyMetadata } from './dicom-parser.helper';

@Injectable()
export class RadiologyPacsRepository {
  constructor(private readonly dbService: DatabaseService) {}

  async createOrder(
    tenantId: string,
    dto: {
      patientId: string;
      orderingPhysicianId?: string;
      orderingPhysicianName?: string;
      modality: string;
      bodyPartExamined: string;
      clinicalHistory?: string;
      urgency?: string;
      procedureName?: string;
    },
  ) {
    const patRes = await this.dbService.query<{ id: string; mrn: string; first_name: string; last_name: string }>(
      `SELECT id, mrn, first_name, last_name FROM cln_patients WHERE tenant_id = $1 AND id = $2 LIMIT 1`,
      [tenantId, dto.patientId],
      tenantId,
    );
    if (patRes.rows.length === 0) {
      throw new NotFoundException(`Patient '${dto.patientId}' not found`);
    }

    const pat = patRes.rows[0];
    const id = `rad_${crypto.randomBytes(8).toString('hex')}`;
    const seq = Date.now().toString().slice(-6);
    const orderNumber = `RAD-2026-${seq}`;
    const accessionNumber = `ACC-${seq}`;
    const procedureName = dto.procedureName || `${dto.bodyPartExamined} ${dto.modality}`;

    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO his_radiology_orders (
         id, tenant_id, branch_id, order_number, accession_number,
         patient_id, patient_name, patient_mrn, ordering_physician_id, ordering_physician_name,
         modality, procedure_code, procedure_name, body_part_examined, clinical_history, urgency, status
       ) VALUES ($1, $2, 'branch_main', $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, 'ORDERED')
       RETURNING *`,
      [
        id,
        tenantId,
        orderNumber,
        accessionNumber,
        pat.id,
        `${pat.first_name} ${pat.last_name}`.trim(),
        pat.mrn,
        dto.orderingPhysicianId || 'prac_01',
        dto.orderingPhysicianName || 'Attending Physician',
        dto.modality,
        `${dto.modality.toUpperCase().replace(/[^A-Z0-9]/g, '')}-01`,
        procedureName,
        dto.bodyPartExamined,
        dto.clinicalHistory || 'Diagnostic workup',
        (dto.urgency || 'ROUTINE').toUpperCase(),
      ],
      tenantId,
    );
    return res.rows[0];
  }

  async updateStatus(tenantId: string, orderId: string, status: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE his_radiology_orders SET status = $1, updated_at = NOW() WHERE tenant_id = $2 AND id = $3 RETURNING *`,
      [status.toUpperCase(), tenantId, orderId],
      tenantId,
    );
    if (res.rows.length === 0) throw new NotFoundException(`Radiology order '${orderId}' not found`);
    return res.rows[0];
  }

  async submitReport(
    tenantId: string,
    orderId: string,
    report: { findings: string; impression: string; reportedBy?: string },
  ) {
    const payload = {
      findings: report.findings,
      impression: report.impression,
      reportedBy: report.reportedBy || 'Radiologist',
      reportedAt: new Date().toISOString(),
    };
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE his_radiology_orders
       SET report_json = $1, status = 'REPORTED', updated_at = NOW()
       WHERE tenant_id = $2 AND id = $3
       RETURNING *`,
      [JSON.stringify(payload), tenantId, orderId],
      tenantId,
    );
    if (res.rows.length === 0) throw new NotFoundException(`Radiology order '${orderId}' not found`);
    return res.rows[0];
  }

  async attachStudy(
    tenantId: string,
    orderId: string,
    fileId: string,
    metadata: DicomStudyMetadata,
  ) {
    const studyUid = metadata.studyInstanceUid || `1.2.826.0.1.3680043.10.${Date.now()}`;
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE his_radiology_orders
       SET study_file_id = $1,
           dicom_study_uid = $2,
           dicom_metadata_json = $3,
           dicom_study_json = $3,
           status = CASE WHEN status = 'ORDERED' THEN 'COMPLETED' ELSE status END,
           updated_at = NOW()
       WHERE tenant_id = $4 AND id = $5
       RETURNING *`,
      [fileId, studyUid, JSON.stringify({ ...metadata, studyInstanceUid: studyUid }), tenantId, orderId],
      tenantId,
    );
    if (res.rows.length === 0) throw new NotFoundException(`Radiology order '${orderId}' not found`);
    return res.rows[0];
  }

  async findOrder(tenantId: string, orderId: string): Promise<Record<string, unknown>> {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT * FROM his_radiology_orders WHERE tenant_id = $1 AND id = $2 LIMIT 1`,
      [tenantId, orderId],
      tenantId,
    );
    if (res.rows.length === 0) throw new NotFoundException(`Radiology order '${orderId}' not found`);
    return res.rows[0];
  }
}
