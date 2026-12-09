/**
 * @fileoverview Nursing Clinical Notes & Critical Alerts PostgreSQL Repository
 * @module apps/clinic/modules/33-workspace/nursing-ops.repository
 */

import { Injectable, NotFoundException } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../../../infrastructure/database/database.service';

@Injectable()
export class NursingOpsRepository {
  constructor(private readonly dbService: DatabaseService) {}

  async listNursingNotes(tenantId: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, patient_id AS "patientId", patient_name AS "patientName", bed_label AS "patientBed",
              note_type AS type, author_name AS author, content AS summary, shift, status,
              TO_CHAR(created_at, 'DD Mon YYYY, HH12:MI AM') AS time
       FROM cln_nursing_notes WHERE tenant_id = $1 ORDER BY created_at DESC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async createNursingNote(tenantId: string, dto: Record<string, unknown>) {
    const id = `nnote_${crypto.randomBytes(6).toString('hex')}`;
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO cln_nursing_notes (id, tenant_id, patient_id, patient_name, bed_label, note_type, author_id, author_name, content, shift, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       RETURNING id, patient_id AS "patientId", patient_name AS "patientName", bed_label AS "patientBed",
                 note_type AS type, author_name AS author, content AS summary, shift, status,
                 TO_CHAR(created_at, 'DD Mon YYYY, HH12:MI AM') AS time`,
      [
        id, tenantId, dto.patientId ? String(dto.patientId) : null, String(dto.patientName || 'Patient'),
        String(dto.patientBed || `${dto.patientName || 'Patient'} · Ward A`), String(dto.type || 'Assessment'),
        dto.authorId ? String(dto.authorId) : null, String(dto.author || 'Registered Nurse'),
        String(dto.summary || dto.content || ''), String(dto.shift || 'Morning'), String(dto.status || 'Finalized'),
      ],
      tenantId,
    );
    return res.rows[0];
  }

  async deleteNursingNote(tenantId: string, id: string) {
    await this.dbService.query(`DELETE FROM cln_nursing_notes WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }

  async listCriticalAlerts(tenantId: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, title, message, severity, category, patient_id AS "patientId",
              patient_name AS "patientName", mrn, location AS bed, is_acknowledged AS "isAcknowledged",
              acknowledged_by AS "acknowledgedBy", TO_CHAR(created_at, 'HH12:MI AM') AS time
       FROM his_critical_alerts WHERE tenant_id = $1 ORDER BY is_acknowledged ASC, created_at DESC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async acknowledgeAlert(tenantId: string, id: string, actorName: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE his_critical_alerts SET is_acknowledged = true, acknowledged_by = $1, acknowledged_at = NOW(), updated_at = NOW()
       WHERE tenant_id = $2 AND id = $3 RETURNING id, is_acknowledged AS "isAcknowledged", acknowledged_by AS "acknowledgedBy"`,
      [actorName, tenantId, id],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Alert '${id}' not found`);
    return res.rows[0];
  }
}
