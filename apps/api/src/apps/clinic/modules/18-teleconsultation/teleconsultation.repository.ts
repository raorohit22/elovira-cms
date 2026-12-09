/**
 * @fileoverview PostgreSQL Teleconsultation Session & WebRTC Signaling Repository
 * @module apps/clinic/modules/18-teleconsultation/teleconsultation.repository
 */

import { Injectable, NotFoundException } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../../../infrastructure/database/database.service';

export interface TeleconsultationListItem {
  id: string;
  appointmentId: string;
  patientId: string;
  patientName: string;
  practitionerId: string;
  doctorName: string;
  meetingRoomId: string;
  joinUrl: string;
  sessionStatus: string;
  startedAt: string | null;
  endedAt: string | null;
  createdAt: string;
}

export interface TeleconsultationSignalRecord {
  id: string;
  roomId: string;
  senderUserId: string;
  signalType: 'offer' | 'answer' | 'ice-candidate' | 'peer-joined' | 'peer-left';
  payload: Record<string, unknown>;
  createdAt: string;
}

@Injectable()
export class TeleconsultationRepository {
  constructor(private readonly dbService: DatabaseService) {}

  async listSessions(tenantId: string): Promise<TeleconsultationListItem[]> {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT t.*, p.first_name AS p_first, p.last_name AS p_last,
              pr.first_name AS d_first, pr.last_name AS d_last
       FROM cln_teleconsultations t
       LEFT JOIN cln_patients p ON t.patient_id = p.id
       LEFT JOIN cln_practitioners pr ON t.practitioner_id = pr.id
       WHERE t.tenant_id = $1
       ORDER BY t.created_at DESC
       LIMIT 50`,
      [tenantId],
      tenantId,
    );
    return res.rows.map((r) => ({
      id: String(r.id),
      appointmentId: String(r.appointment_id),
      patientId: String(r.patient_id),
      patientName: `${r.p_first || ''} ${r.p_last || ''}`.trim() || String(r.patient_id),
      practitionerId: String(r.practitioner_id),
      doctorName: r.d_first ? `Dr. ${r.d_first} ${r.d_last || ''}`.trim() : String(r.practitioner_id),
      meetingRoomId: String(r.meeting_room_id),
      joinUrl: String(r.join_url),
      sessionStatus: String(r.session_status),
      startedAt: r.started_at ? String(r.started_at) : null,
      endedAt: r.ended_at ? String(r.ended_at) : null,
      createdAt: String(r.created_at),
    }));
  }

  async createOrResumeSession(
    tenantId: string,
    appointmentId: string,
  ): Promise<{ id: string; roomId: string; joinUrl: string; status: string; patientId: string; practitionerId: string }> {
    const existing = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, meeting_room_id, join_url, session_status, patient_id, practitioner_id
       FROM cln_teleconsultations
       WHERE tenant_id = $1 AND appointment_id = $2 AND session_status IN ('SCHEDULED', 'WAITING', 'CONNECTED')
       LIMIT 1`,
      [tenantId, appointmentId],
      tenantId,
    );
    if (existing.rows.length > 0) {
      const r = existing.rows[0];
      return {
        id: String(r.id),
        roomId: String(r.meeting_room_id),
        joinUrl: String(r.join_url),
        status: String(r.session_status),
        patientId: String(r.patient_id),
        practitionerId: String(r.practitioner_id),
      };
    }

    const apptRes = await this.dbService.query<{ patient_id: string; practitioner_id: string }>(
      `SELECT patient_id, practitioner_id FROM cln_appointments WHERE tenant_id = $1 AND id = $2 LIMIT 1`,
      [tenantId, appointmentId],
      tenantId,
    );
    if (apptRes.rows.length === 0) {
      throw new NotFoundException(`Appointment '${appointmentId}' not found`);
    }

    const { patient_id: patientId, practitioner_id: practitionerId } = apptRes.rows[0];
    const id = `tele_${crypto.randomBytes(8).toString('hex')}`;
    const roomId = `room_${crypto.randomBytes(6).toString('hex')}`;
    const joinUrl = `/online-consultations?roomId=${roomId}`;

    await this.dbService.query(
      `INSERT INTO cln_teleconsultations
        (id, tenant_id, appointment_id, patient_id, practitioner_id, meeting_room_id, join_url, session_status, started_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'WAITING', NOW())`,
      [id, tenantId, appointmentId, patientId, practitionerId, roomId, joinUrl],
      tenantId,
    );

    return { id, roomId, joinUrl, status: 'WAITING', patientId, practitionerId };
  }

  async markRoomConnected(tenantId: string, roomId: string): Promise<void> {
    await this.dbService.query(
      `UPDATE cln_teleconsultations
       SET session_status = 'CONNECTED', started_at = COALESCE(started_at, NOW()), updated_at = NOW()
       WHERE tenant_id = $1 AND (meeting_room_id = $2 OR id = $2) AND session_status IN ('SCHEDULED', 'WAITING')`,
      [tenantId, roomId],
      tenantId,
    );
  }

  async recordSignal(
    tenantId: string,
    roomId: string,
    senderUserId: string,
    signalType: TeleconsultationSignalRecord['signalType'],
    payload: Record<string, unknown>,
  ): Promise<TeleconsultationSignalRecord> {
    const id = `sig_${crypto.randomBytes(8).toString('hex')}`;
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO cln_teleconsultation_signals (id, tenant_id, room_id, sender_user_id, signal_type, payload_json)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [id, tenantId, roomId, senderUserId, signalType, JSON.stringify(payload || {})],
      tenantId,
    );
    const r = res.rows[0];
    return {
      id: String(r.id),
      roomId: String(r.room_id),
      senderUserId: String(r.sender_user_id),
      signalType: String(r.signal_type) as TeleconsultationSignalRecord['signalType'],
      payload: (r.payload_json as Record<string, unknown>) || {},
      createdAt: String(r.created_at),
    };
  }

  async listSignals(tenantId: string, roomId: string, afterIso?: string): Promise<TeleconsultationSignalRecord[]> {
    const params: unknown[] = [tenantId, roomId];
    let sql = `SELECT * FROM cln_teleconsultation_signals WHERE tenant_id = $1 AND room_id = $2`;
    if (afterIso) {
      sql += ` AND created_at > $3`;
      params.push(afterIso);
    }
    sql += ` ORDER BY created_at ASC LIMIT 200`;
    const res = await this.dbService.query<Record<string, unknown>>(sql, params, tenantId);
    return res.rows.map((r) => ({
      id: String(r.id),
      roomId: String(r.room_id),
      senderUserId: String(r.sender_user_id),
      signalType: String(r.signal_type) as TeleconsultationSignalRecord['signalType'],
      payload: (r.payload_json as Record<string, unknown>) || {},
      createdAt: String(r.created_at),
    }));
  }
}
