/**
 * @fileoverview PostgreSQL Kiosk Check-In & Non-PHI Waiting Room Display Repository
 * @module apps/clinic/modules/queue/public-queue.repository
 */

import { ForbiddenException, Injectable } from '@nestjs/common';
import { DatabaseService } from '../../../../infrastructure/database/database.service';

export interface PublicDisplayTicket {
  tokenNumber: string;
  displayLabel: string;
  status: string;
  priority: string;
  roomNumber: string;
  checkInTime: string;
}

@Injectable()
export class PublicQueueRepository {
  constructor(private readonly dbService: DatabaseService) {}

  /** Verifies that the requested kiosk tenant partition exists and is active. */
  async assertTenantActive(tenantId: string): Promise<string> {
    const clean = (tenantId || '').trim();
    if (!clean) {
      throw new ForbiddenException('Active tenant partition is required for queue kiosk access');
    }
    const res = await this.dbService.query<{ id: string; is_active: boolean }>(
      `SELECT id, is_active FROM tenants WHERE id = $1 LIMIT 1`,
      [clean],
    );
    if (!res.rows[0] || !res.rows[0].is_active) {
      throw new ForbiddenException('Target clinic partition is unavailable for public kiosk access');
    }
    return clean;
  }

  async listPublicBranches(tenantId: string): Promise<Array<{ id: string; name: string; city: string | null }>> {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, name, address FROM cln_branches WHERE tenant_id = $1 AND is_active = true ORDER BY name ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows.map((r) => ({
      id: String(r.id),
      name: String(r.name || 'Main Clinic'),
      city: r.address ? String(r.address) : null,
    }));
  }

  async findPatientAndContextForKiosk(
    tenantId: string,
    mrnOrPhone: string,
  ): Promise<{ patientId: string; practitionerId: string; appointmentId?: string } | null> {
    const trimmed = mrnOrPhone.trim();
    const digitsOnly = trimmed.replace(/\D/g, '');
    const patRes = await this.dbService.query<{ id: string }>(
      `SELECT id FROM cln_patients
       WHERE tenant_id = $1 AND is_active = true
         AND (UPPER(mrn) = UPPER($2) OR ($3 <> '' AND REGEXP_REPLACE(COALESCE(phone, ''), '[^0-9]', '', 'g') LIKE '%' || $3))
       LIMIT 1`,
      [tenantId, trimmed, digitsOnly.slice(-7)],
      tenantId,
    );
    if (patRes.rows.length === 0) return null;
    const patientId = patRes.rows[0].id;

    const apptRes = await this.dbService.query<{ id: string; practitioner_id: string }>(
      `SELECT id, practitioner_id FROM cln_appointments
       WHERE tenant_id = $1 AND patient_id = $2 AND status IN ('SCHEDULED', 'CONFIRMED')
       ORDER BY start_time ASC LIMIT 1`,
      [tenantId, patientId],
      tenantId,
    );
    if (apptRes.rows.length > 0) {
      return {
        patientId,
        practitionerId: apptRes.rows[0].practitioner_id,
        appointmentId: apptRes.rows[0].id,
      };
    }

    const docRes = await this.dbService.query<{ id: string }>(
      `SELECT id FROM cln_practitioners WHERE tenant_id = $1 AND is_active = true ORDER BY created_at ASC LIMIT 1`,
      [tenantId],
      tenantId,
    );
    if (docRes.rows.length === 0) return null;
    return { patientId, practitionerId: docRes.rows[0].id };
  }

  async getPublicDisplayBoard(tenantId: string, branchId: string) {
    const branchRes = await this.dbService.query<{ name: string }>(
      `SELECT name FROM cln_branches WHERE tenant_id = $1 AND id = $2 LIMIT 1`,
      [tenantId, branchId],
      tenantId,
    );
    const branchName = branchRes.rows[0]?.name || 'Main Clinic Reception';

    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT q.token_number, q.status, q.priority, q.room_number, q.check_in_time,
              p.first_name, p.last_name
       FROM cln_queue_entries q
       LEFT JOIN cln_patients p ON q.patient_id = p.id
       WHERE q.tenant_id = $1 AND ($2 = 'all' OR q.branch_id = $2)
         AND q.status IN ('WAITING', 'CALLED', 'IN_CONSULTATION')
       ORDER BY CASE q.priority WHEN 'EMERGENCY' THEN 1 WHEN 'URGENT' THEN 2 ELSE 3 END, q.check_in_time ASC
       LIMIT 30`,
      [tenantId, branchId],
      tenantId,
    );

    const tickets: PublicDisplayTicket[] = res.rows.map((r) => {
      const firstInitial = r.first_name ? `${String(r.first_name).charAt(0)}.` : 'P.';
      const lastInitial = r.last_name ? `${String(r.last_name).charAt(0)}.` : '';
      return {
        tokenNumber: String(r.token_number),
        displayLabel: `${firstInitial} ${lastInitial}`.trim(),
        status: String(r.status),
        priority: String(r.priority || 'NORMAL'),
        roomNumber: String(r.room_number || 'Counter 1'),
        checkInTime: new Date(String(r.check_in_time)).toISOString(),
      };
    });

    const nowServing = tickets.filter((t) => t.status === 'CALLED' || t.status === 'IN_CONSULTATION');
    const upNext = tickets.filter((t) => t.status === 'WAITING');

    return {
      branchId,
      branchName,
      nowServing,
      upNext,
      stats: {
        waiting: upNext.length,
        serving: nowServing.length,
        averageWaitMinutes: Math.max(5, upNext.length * 6),
      },
      updatedAt: new Date().toISOString(),
    };
  }
}
