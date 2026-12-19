/**
 * @fileoverview Clinic Management System PostgreSQL Repository (Clean Architecture Port Adapter)
 * @module modules/clinic/repositories/clinic.repository
 * @description
 * High-performance enterprise repository adapter executing parameterized SQL against PostgreSQL 17:
 * - Row-Level Security (RLS) forced on every query via DatabaseService
 * - Intelligent Query Routing: SELECT queries routed to Read Replicas
 * - Fail-fast database checks: throws DatabaseConnectionException (HTTP 503) if DB is down
 * - Automatic error translation via mapPostgresError() (e.g. 23505 -> ConflictException)
 *
 * @enterprise-standard Clean Architecture / Hexagonal Ports & Adapters Standard
 */

import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import { BasePostgresRepository } from '../../../infrastructure/database/base.postgres.repository';
import {
  PatientRecord,
  PractitionerRecord,
  AppointmentRecord,
  QueueEntryRecord,
  EncounterRecord,
  ObservationRecord,
  MedicalHistoryRecord,
  AllergyRecord,
  DiagnosisRecord,
  PrescriptionRecord,
  PrescriptionItemRecord,
  PharmacyItemRecord,
  PharmacyBatchRecord,
  LabTestRecord,
  LabOrderRecord,
  ProcedureRecord,
  InvoiceRecord,
  InvoiceItemRecord,
  InvoicePaymentRecord,
  FormDefinitionRecord,
  FormSubmissionRecord,
  FollowUpRecord,
  ClinicDashboardMetrics,
  DocumentRecord,
  PatientConsentRecord,
} from '../clinic.types';

@Injectable()
export class ClinicRepository extends BasePostgresRepository<PatientRecord> {
  protected readonly tableName = 'cln_patients';

  constructor(dbService: DatabaseService) {
    super(dbService, ClinicRepository.name);
  }

  // ==========================================================================
  // Base CRUD Implementation
  // ==========================================================================

  async findById(id: string, tenantId?: string): Promise<PatientRecord | null> {
    const res = await this.executeQuery<any>(
      `SELECT * FROM cln_patients WHERE id = $1 ${tenantId ? 'AND tenant_id = $2' : ''}`,
      tenantId ? [id, tenantId] : [id],
      tenantId,
    );
    return res.rows.length > 0 ? this.mapPatientRow(res.rows[0]) : null;
  }

  async create(entity: Partial<PatientRecord>, tenantId?: string): Promise<PatientRecord> {
    const p = entity as PatientRecord;
    await this.executeQuery(
      `INSERT INTO cln_patients (
        id, tenant_id, mrn, national_id, first_name, last_name, date_of_birth,
        gender, blood_group, phone, email, address, city, postal_code,
        emergency_contact_name, emergency_contact_phone, emergency_contact_relation,
        is_active, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)`,
      [
        p.id, p.tenantId, p.mrn, p.nationalId || null, p.firstName, p.lastName, p.dateOfBirth,
        p.gender, p.bloodGroup || null, p.phone, p.email || null, p.address || null, p.city || null, p.postalCode || null,
        p.emergencyContactName || null, p.emergencyContactPhone || null, p.emergencyContactRelation || null,
        p.isActive, p.createdAt, p.updatedAt,
      ],
      p.tenantId,
    );
    return p;
  }

  async update(id: string, entity: Partial<PatientRecord>, tenantId?: string): Promise<PatientRecord> {
    const existing = await this.findById(id, tenantId);
    if (!existing) throw new Error(`Patient ${id} not found`);
    const u: PatientRecord = { ...existing, ...entity, updatedAt: new Date() };
    await this.executeQuery(
      `UPDATE cln_patients SET
        first_name = $1, last_name = $2, date_of_birth = $3, gender = $4, blood_group = $5,
        phone = $6, email = $7, address = $8, city = $9, postal_code = $10,
        emergency_contact_name = $11, emergency_contact_phone = $12,
        emergency_contact_relation = $13, is_active = $14, updated_at = $15
       WHERE id = $16 ${tenantId ? 'AND tenant_id = $17' : ''}`,
      tenantId
        ? [
            u.firstName, u.lastName, u.dateOfBirth, u.gender, u.bloodGroup || null,
            u.phone, u.email || null, u.address || null, u.city || null, u.postalCode || null,
            u.emergencyContactName || null, u.emergencyContactPhone || null,
            u.emergencyContactRelation || null, u.isActive, u.updatedAt, id, tenantId,
          ]
        : [
            u.firstName, u.lastName, u.dateOfBirth, u.gender, u.bloodGroup || null,
            u.phone, u.email || null, u.address || null, u.city || null, u.postalCode || null,
            u.emergencyContactName || null, u.emergencyContactPhone || null,
            u.emergencyContactRelation || null, u.isActive, u.updatedAt, id,
          ],
      tenantId,
    );
    return u;
  }

  async delete(id: string, tenantId?: string): Promise<boolean> {
    const res = await this.executeQuery(
      `UPDATE cln_patients SET is_active = false, updated_at = $1
       WHERE id = $2 ${tenantId ? 'AND tenant_id = $3' : ''}`,
      tenantId ? [new Date(), id, tenantId] : [new Date(), id],
      tenantId,
    );
    return (res.rowCount ?? 0) > 0;
  }

  async findAll(filter?: Record<string, unknown>, tenantId?: string): Promise<PatientRecord[]> {
    const conditions = ['is_active = true'];
    const params: unknown[] = [];
    let pIdx = 1;
    if (tenantId) {
      conditions.push(`tenant_id = $${pIdx++}`);
      params.push(tenantId);
    }
    const res = await this.executeQuery<any>(
      `SELECT * FROM cln_patients WHERE ${conditions.join(' AND ')} ORDER BY created_at DESC LIMIT 100`,
      params,
      tenantId,
    );
    return res.rows.map(this.mapPatientRow);
  }

  // ==========================================================================
  // Patient Registration & Search
  // ==========================================================================

  async findPatientByMrn(tenantId: string, mrn: string): Promise<PatientRecord | null> {
    const res = await this.executeQuery<any>(
      `SELECT * FROM cln_patients WHERE tenant_id = $1 AND mrn = $2`,
      [tenantId, mrn],
      tenantId,
    );
    return res.rows.length > 0 ? this.mapPatientRow(res.rows[0]) : null;
  }

  async findPatientIdByUserId(tenantId: string, userId: string): Promise<string | null> {
    const res = await this.executeQuery<{ id: string }>(
      `SELECT id FROM cln_patients WHERE tenant_id = $1 AND user_id = $2 LIMIT 1`,
      [tenantId, userId],
      tenantId,
    );
    return res.rows[0]?.id || null;
  }

  async searchPatients(tenantId: string, query: string): Promise<PatientRecord[]> {
    const clean = `%${query.trim().toLowerCase()}%`;
    const res = await this.executeQuery<any>(
      `SELECT * FROM cln_patients
       WHERE tenant_id = $1 AND is_active = true AND (
         LOWER(first_name) LIKE $2 OR
         LOWER(last_name) LIKE $2 OR
         LOWER(mrn) LIKE $2 OR
         phone LIKE $2
       )
       ORDER BY last_name ASC LIMIT 50`,
      [tenantId, clean],
      tenantId,
    );
    return res.rows.map(this.mapPatientRow);
  }

  // ==========================================================================
  // Practitioners & Schedules
  // ==========================================================================

  async createPractitioner(record: PractitionerRecord): Promise<PractitionerRecord> {
    await this.executeQuery(
      `INSERT INTO cln_practitioners (
        id, tenant_id, user_id, license_number, first_name, last_name, specialty,
        phone, email, consultation_fee, default_branch_id, is_active, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
      [
        record.id, record.tenantId, record.userId || null, record.licenseNumber,
        record.firstName, record.lastName, record.specialty, record.phone || null,
        record.email || null, record.consultationFee, record.defaultBranchId || null,
        record.isActive, record.createdAt, record.updatedAt,
      ],
      record.tenantId,
    );
    return record;
  }

  async findPractitionerById(tenantId: string, id: string): Promise<PractitionerRecord | null> {
    const res = await this.executeQuery<any>(
      `SELECT * FROM cln_practitioners WHERE tenant_id = $1 AND id = $2`,
      [tenantId, id],
      tenantId,
    );
    if (res.rows.length === 0) return null;
    const r = res.rows[0];
    return {
      id: r.id,
      tenantId: r.tenant_id,
      userId: r.user_id,
      licenseNumber: r.license_number,
      firstName: r.first_name,
      lastName: r.last_name,
      specialty: r.specialty,
      phone: r.phone,
      email: r.email,
      consultationFee: Number(r.consultation_fee),
      defaultBranchId: r.default_branch_id,
      isActive: r.is_active,
      createdAt: new Date(r.created_at),
      updatedAt: new Date(r.updated_at),
    };
  }

  async listPractitioners(tenantId: string): Promise<PractitionerRecord[]> {
    const res = await this.executeQuery<any>(
      `SELECT * FROM cln_practitioners WHERE tenant_id = $1 AND is_active = true ORDER BY last_name ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows.map((r) => ({
      id: r.id,
      tenantId: r.tenant_id,
      userId: r.user_id,
      licenseNumber: r.license_number,
      firstName: r.first_name,
      lastName: r.last_name,
      specialty: r.specialty,
      phone: r.phone,
      email: r.email,
      consultationFee: Number(r.consultation_fee),
      defaultBranchId: r.default_branch_id,
      isActive: r.is_active,
      createdAt: new Date(r.created_at),
      updatedAt: new Date(r.updated_at),
    }));
  }

  async updatePractitioner(
    tenantId: string,
    id: string,
    patch: Partial<PractitionerRecord>,
  ): Promise<PractitionerRecord | null> {
    const existing = await this.findPractitionerById(tenantId, id);
    if (!existing) return null;
    const u: PractitionerRecord = { ...existing, ...patch, updatedAt: new Date() };
    await this.executeQuery(
      `UPDATE cln_practitioners SET
         license_number = $1, first_name = $2, last_name = $3, specialty = $4,
         phone = $5, email = $6, consultation_fee = $7, default_branch_id = $8,
         is_active = $9, updated_at = $10
       WHERE tenant_id = $11 AND id = $12`,
      [
        u.licenseNumber, u.firstName, u.lastName, u.specialty,
        u.phone || null, u.email || null, u.consultationFee, u.defaultBranchId || null,
        u.isActive, u.updatedAt, tenantId, id,
      ],
      tenantId,
    );
    return u;
  }

  async archivePractitioner(tenantId: string, id: string): Promise<boolean> {
    const res = await this.executeQuery(
      `UPDATE cln_practitioners SET is_active = false, updated_at = $1 WHERE tenant_id = $2 AND id = $3`,
      [new Date(), tenantId, id],
      tenantId,
    );
    return (res.rowCount ?? 0) > 0;
  }

  // ==========================================================================
  // Appointments
  // ==========================================================================

  async createAppointment(record: AppointmentRecord): Promise<AppointmentRecord> {
    await this.executeQuery(
      `INSERT INTO cln_appointments (
        id, tenant_id, appointment_number, patient_id, practitioner_id, branch_id,
        appointment_type, start_time, end_time, duration_minutes, status, reason,
        cancellation_reason, notes, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)`,
      [
        record.id, record.tenantId, record.appointmentNumber, record.patientId,
        record.practitionerId, record.branchId, record.appointmentType,
        record.startTime, record.endTime, record.durationMinutes, record.status,
        record.reason || null, record.cancellationReason || null, record.notes || null,
        record.createdAt, record.updatedAt,
      ],
      record.tenantId,
    );
    return record;
  }

  async findAppointmentById(tenantId: string, id: string): Promise<AppointmentRecord | null> {
    const res = await this.executeQuery<any>(
      `SELECT * FROM cln_appointments WHERE tenant_id = $1 AND id = $2`,
      [tenantId, id],
      tenantId,
    );
    if (res.rows.length === 0) return null;
    const r = res.rows[0];
    return {
      id: r.id,
      tenantId: r.tenant_id,
      appointmentNumber: r.appointment_number,
      patientId: r.patient_id,
      practitionerId: r.practitioner_id,
      branchId: r.branch_id,
      appointmentType: r.appointment_type,
      startTime: new Date(r.start_time),
      endTime: new Date(r.end_time),
      durationMinutes: r.duration_minutes,
      status: r.status,
      reason: r.reason,
      cancellationReason: r.cancellation_reason,
      notes: r.notes,
      createdAt: new Date(r.created_at),
      updatedAt: new Date(r.updated_at),
    };
  }

  async listAppointments(tenantId: string, filter?: { patientId?: string; practitionerId?: string; date?: string }): Promise<AppointmentRecord[]> {
    const conditions = ['a.tenant_id = $1'];
    const params: unknown[] = [tenantId];
    let pIdx = 2;

    if (filter?.patientId) {
      conditions.push(`a.patient_id = $${pIdx++}`);
      params.push(filter.patientId);
    }
    if (filter?.practitionerId) {
      conditions.push(`a.practitioner_id = $${pIdx++}`);
      params.push(filter.practitionerId);
    }
    if (filter?.date) {
      conditions.push(`DATE(a.start_time) = $${pIdx++}`);
      params.push(filter.date);
    }

    const res = await this.executeQuery<any>(
      `SELECT a.*,
              p.first_name AS patient_first_name, p.last_name AS patient_last_name,
              pr.first_name AS doc_first_name, pr.last_name AS doc_last_name, pr.specialty AS doc_specialty
       FROM cln_appointments a
       LEFT JOIN cln_patients p ON a.patient_id = p.id
       LEFT JOIN cln_practitioners pr ON a.practitioner_id = pr.id
       WHERE ${conditions.join(' AND ')}
       ORDER BY a.start_time ASC`,
      params,
      tenantId,
    );

    return res.rows.map((r) => ({
      id: r.id,
      tenantId: r.tenant_id,
      appointmentNumber: r.appointment_number,
      patientId: r.patient_id,
      practitionerId: r.practitioner_id,
      branchId: r.branch_id,
      appointmentType: r.appointment_type,
      startTime: new Date(r.start_time),
      endTime: new Date(r.end_time),
      durationMinutes: r.duration_minutes,
      status: r.status,
      reason: r.reason,
      cancellationReason: r.cancellation_reason,
      notes: r.notes,
      patientName: r.patient_first_name ? `${r.patient_first_name} ${r.patient_last_name}` : undefined,
      doctorName: r.doc_first_name ? `Dr. ${r.doc_first_name} ${r.doc_last_name}` : undefined,
      doctorSpecialty: r.doc_specialty || undefined,
      createdAt: new Date(r.created_at),
      updatedAt: new Date(r.updated_at),
    }));
  }

  async updateAppointmentStatus(tenantId: string, id: string, status: string, cancellationReason?: string): Promise<boolean> {
    const res = await this.executeQuery(
      `UPDATE cln_appointments
       SET status = $1, cancellation_reason = $2, updated_at = $3
       WHERE tenant_id = $4 AND id = $5`,
      [status, cancellationReason || null, new Date(), tenantId, id],
      tenantId,
    );
    return (res.rowCount ?? 0) > 0;
  }

  async updateAppointment(tenantId: string, id: string, updated: AppointmentRecord): Promise<AppointmentRecord> {
    await this.executeQuery(
      `UPDATE cln_appointments SET
         practitioner_id = $1, branch_id = $2, appointment_type = $3,
         start_time = $4, end_time = $5, duration_minutes = $6,
         status = $7, reason = $8, notes = $9, updated_at = $10
       WHERE tenant_id = $11 AND id = $12`,
      [
        updated.practitionerId, updated.branchId, updated.appointmentType,
        updated.startTime, updated.endTime, updated.durationMinutes,
        updated.status, updated.reason || null, updated.notes || null,
        updated.updatedAt, tenantId, id,
      ],
      tenantId,
    );
    return updated;
  }

  // ==========================================================================
  // Queue & Token Management
  // ==========================================================================

  async getNextTokenNumber(tenantId: string, branchId: string): Promise<string> {
    const today = new Date().toISOString().slice(0, 10);
    const res = await this.executeQuery<{ count: string }>(
      `SELECT COUNT(*) as count FROM cln_queue_entries
       WHERE tenant_id = $1 AND DATE(check_in_time) = $2`,
      [tenantId, today],
      tenantId,
    );
    const nextSeq = Number(res.rows[0]?.count || 0) + 1;
    return `A-${String(nextSeq).padStart(3, '0')}`;
  }

  async createQueueEntry(record: QueueEntryRecord): Promise<QueueEntryRecord> {
    await this.executeQuery(
      `INSERT INTO cln_queue_entries (
        id, tenant_id, token_number, appointment_id, patient_id, practitioner_id,
        branch_id, status, priority, check_in_time, room_number, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
      [
        record.id, record.tenantId, record.tokenNumber, record.appointmentId || null,
        record.patientId, record.practitionerId, record.branchId, record.status,
        record.priority, record.checkInTime, record.roomNumber || null,
        record.createdAt, record.updatedAt,
      ],
      record.tenantId,
    );
    return record;
  }

  async listQueueEntries(tenantId: string, practitionerId?: string): Promise<QueueEntryRecord[]> {
    const conditions = ['q.tenant_id = $1', 'q.status IN (\'WAITING\', \'CALLED\', \'IN_CONSULTATION\')'];
    const params: unknown[] = [tenantId];
    if (practitionerId) {
      conditions.push('q.practitioner_id = $2');
      params.push(practitionerId);
    }
    const res = await this.executeQuery<any>(
      `SELECT q.*,
              p.first_name AS patient_first_name, p.last_name AS patient_last_name, p.phone AS patient_phone,
              pr.first_name AS doc_first_name, pr.last_name AS doc_last_name, pr.specialty AS doc_specialty
       FROM cln_queue_entries q
       LEFT JOIN cln_patients p ON q.patient_id = p.id
       LEFT JOIN cln_practitioners pr ON q.practitioner_id = pr.id
       WHERE ${conditions.join(' AND ')}
       ORDER BY CASE q.priority WHEN 'EMERGENCY' THEN 1 WHEN 'URGENT' THEN 2 ELSE 3 END, q.check_in_time ASC`,
      params,
      tenantId,
    );
    return res.rows.map((r) => ({
      id: r.id,
      tenantId: r.tenant_id,
      tokenNumber: r.token_number,
      appointmentId: r.appointment_id,
      patientId: r.patient_id,
      practitionerId: r.practitioner_id,
      branchId: r.branch_id,
      status: r.status,
      priority: r.priority,
      checkInTime: new Date(r.check_in_time),
      calledTime: r.called_time ? new Date(r.called_time) : undefined,
      completedTime: r.completed_time ? new Date(r.completed_time) : undefined,
      roomNumber: r.room_number,
      patientName: r.patient_first_name ? `${r.patient_first_name} ${r.patient_last_name}` : undefined,
      patientPhone: r.patient_phone || undefined,
      doctorName: r.doc_first_name ? `Dr. ${r.doc_first_name} ${r.doc_last_name}` : undefined,
      doctorSpecialty: r.doc_specialty || undefined,
      createdAt: new Date(r.created_at),
      updatedAt: new Date(r.updated_at),
    }));
  }

  async getQueueStats(tenantId: string): Promise<{ totalWaiting: number; totalServing: number; averageWaitMinutes: number }> {
    const res = await this.executeQuery<{ total_waiting: number; total_serving: number }>(
      `SELECT
         COUNT(*) FILTER (WHERE status = 'WAITING')::int AS total_waiting,
         COUNT(*) FILTER (WHERE status = 'IN_CONSULTATION')::int AS total_serving
       FROM cln_queue_entries
       WHERE tenant_id = $1`,
      [tenantId],
      tenantId,
    );
    const row = res.rows[0];
    return {
      totalWaiting: row?.total_waiting ?? 0,
      totalServing: row?.total_serving ?? 0,
      averageWaitMinutes: 15,
    };
  }

  async updateQueueStatus(tenantId: string, id: string, status: string): Promise<boolean> {
    const now = new Date();
    const extraTimeSql =
      status === 'CALLED'
        ? ', called_time = $2'
        : status === 'COMPLETED'
          ? ', completed_time = $2'
          : '';
    const res = await this.executeQuery(
      `UPDATE cln_queue_entries
       SET status = $1, updated_at = $2${extraTimeSql}
       WHERE tenant_id = $3 AND id = $4`,
      [status, now, tenantId, id],
      tenantId,
    );
    return (res.rowCount ?? 0) > 0;
  }

  // ==========================================================================
  // Clinical Encounters
  // ==========================================================================

  async createEncounter(record: EncounterRecord): Promise<EncounterRecord> {
    await this.executeQuery(
      `INSERT INTO cln_encounters (
        id, tenant_id, encounter_number, patient_id, practitioner_id, appointment_id,
        branch_id, encounter_type, start_time, chief_complaint, history_of_present_illness,
        examination_notes, assessment_notes, clinical_plan, status, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)`,
      [
        record.id, record.tenantId, record.encounterNumber, record.patientId,
        record.practitionerId, record.appointmentId || null, record.branchId,
        record.encounterType, record.startTime, record.chiefComplaint,
        record.historyOfPresentIllness || null, record.examinationNotes || null,
        record.assessmentNotes || null, record.clinicalPlan || null, record.status,
        record.createdAt, record.updatedAt,
      ],
      record.tenantId,
    );
    return record;
  }

  async findEncounterById(tenantId: string, id: string): Promise<EncounterRecord | null> {
    const res = await this.executeQuery<any>(
      `SELECT * FROM cln_encounters WHERE tenant_id = $1 AND id = $2`,
      [tenantId, id],
      tenantId,
    );
    if (res.rows.length === 0) return null;
    const r = res.rows[0];
    return {
      id: r.id,
      tenantId: r.tenant_id,
      encounterNumber: r.encounter_number,
      patientId: r.patient_id,
      practitionerId: r.practitioner_id,
      appointmentId: r.appointment_id,
      branchId: r.branch_id,
      encounterType: r.encounter_type,
      startTime: new Date(r.start_time),
      endTime: r.end_time ? new Date(r.end_time) : undefined,
      chiefComplaint: r.chief_complaint,
      historyOfPresentIllness: r.history_of_present_illness,
      examinationNotes: r.examination_notes,
      assessmentNotes: r.assessment_notes,
      clinicalPlan: r.clinical_plan,
      status: r.status,
      finalizedAt: r.finalized_at ? new Date(r.finalized_at) : undefined,
      createdAt: new Date(r.created_at),
      updatedAt: new Date(r.updated_at),
    };
  }

  async listEncountersForPatient(tenantId: string, patientId: string): Promise<EncounterRecord[]> {
    const res = await this.executeQuery<any>(
      `SELECT * FROM cln_encounters WHERE tenant_id = $1 AND patient_id = $2 ORDER BY start_time DESC`,
      [tenantId, patientId],
      tenantId,
    );
    return res.rows.map((r) => ({
      id: r.id,
      tenantId: r.tenant_id,
      encounterNumber: r.encounter_number,
      patientId: r.patient_id,
      practitionerId: r.practitioner_id,
      appointmentId: r.appointment_id,
      branchId: r.branch_id,
      encounterType: r.encounter_type,
      startTime: new Date(r.start_time),
      endTime: r.end_time ? new Date(r.end_time) : undefined,
      chiefComplaint: r.chief_complaint,
      historyOfPresentIllness: r.history_of_present_illness,
      examinationNotes: r.examination_notes,
      assessmentNotes: r.assessment_notes,
      clinicalPlan: r.clinical_plan,
      status: r.status,
      finalizedAt: r.finalized_at ? new Date(r.finalized_at) : undefined,
      createdAt: new Date(r.created_at),
      updatedAt: new Date(r.updated_at),
    }));
  }

  async listEncounters(
    tenantId: string,
    filter?: { patientId?: string; practitionerId?: string; status?: string },
  ): Promise<EncounterRecord[]> {
    const conditions = ['tenant_id = $1'];
    const params: unknown[] = [tenantId];
    let pIdx = 2;
    if (filter?.patientId) {
      conditions.push(`patient_id = $${pIdx++}`);
      params.push(filter.patientId);
    }
    if (filter?.practitionerId) {
      conditions.push(`practitioner_id = $${pIdx++}`);
      params.push(filter.practitionerId);
    }
    if (filter?.status) {
      conditions.push(`status = $${pIdx++}`);
      params.push(filter.status);
    }
    const res = await this.executeQuery<any>(
      `SELECT * FROM cln_encounters WHERE ${conditions.join(' AND ')} ORDER BY start_time DESC LIMIT 100`,
      params,
      tenantId,
    );
    return res.rows.map((r) => ({
      id: r.id,
      tenantId: r.tenant_id,
      encounterNumber: r.encounter_number,
      patientId: r.patient_id,
      practitionerId: r.practitioner_id,
      appointmentId: r.appointment_id,
      branchId: r.branch_id,
      encounterType: r.encounter_type,
      startTime: new Date(r.start_time),
      endTime: r.end_time ? new Date(r.end_time) : undefined,
      chiefComplaint: r.chief_complaint,
      historyOfPresentIllness: r.history_of_present_illness,
      examinationNotes: r.examination_notes,
      assessmentNotes: r.assessment_notes,
      clinicalPlan: r.clinical_plan,
      status: r.status,
      finalizedAt: r.finalized_at ? new Date(r.finalized_at) : undefined,
      createdAt: new Date(r.created_at),
      updatedAt: new Date(r.updated_at),
    }));
  }

  async updateEncounter(tenantId: string, id: string, patch: EncounterRecord): Promise<boolean> {
    const res = await this.executeQuery(
      `UPDATE cln_encounters SET
         chief_complaint = $1,
         history_of_present_illness = $2,
         examination_notes = $3,
         assessment_notes = $4,
         clinical_plan = $5,
         updated_at = $6
       WHERE tenant_id = $7 AND id = $8 AND status = 'IN_PROGRESS'`,
      [
        patch.chiefComplaint,
        patch.historyOfPresentIllness || null,
        patch.examinationNotes || null,
        patch.assessmentNotes || null,
        patch.clinicalPlan || null,
        patch.updatedAt,
        tenantId,
        id,
      ],
      tenantId,
    );
    return (res.rowCount ?? 0) > 0;
  }

  async finalizeEncounter(tenantId: string, id: string): Promise<boolean> {
    const now = new Date();
    const res = await this.executeQuery(
      `UPDATE cln_encounters
       SET status = 'FINALIZED', finalized_at = $1, end_time = $1, updated_at = $1
       WHERE tenant_id = $2 AND id = $3 AND status = 'IN_PROGRESS'`,
      [now, tenantId, id],
      tenantId,
    );
    return (res.rowCount ?? 0) > 0;
  }

  // ==========================================================================
  // Vitals & Observations
  // ==========================================================================

  async recordObservations(record: ObservationRecord): Promise<ObservationRecord> {
    await this.executeQuery(
      `INSERT INTO cln_observations (
        id, tenant_id, encounter_id, patient_id, bp_systolic, bp_diastolic,
        pulse_rate, temperature_celsius, respiratory_rate, spo2_percent,
        height_cm, weight_kg, bmi, notes, recorded_at, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)`,
      [
        record.id, record.tenantId, record.encounterId || null, record.patientId,
        record.bpSystolic || null, record.bpDiastolic || null, record.pulseRate || null,
        record.temperatureCelsius || null, record.respiratoryRate || null,
        record.spo2Percent || null, record.heightCm || null, record.weightKg || null,
        record.bmi || null, record.notes || null, record.recordedAt, record.createdAt,
      ],
      record.tenantId,
    );
    return record;
  }

  async getObservationsForPatient(tenantId: string, patientId: string): Promise<ObservationRecord[]> {
    const res = await this.executeQuery<any>(
      `SELECT * FROM cln_observations WHERE tenant_id = $1 AND patient_id = $2 ORDER BY recorded_at DESC`,
      [tenantId, patientId],
      tenantId,
    );
    return res.rows.map((r) => ({
      id: r.id,
      tenantId: r.tenant_id,
      encounterId: r.encounter_id,
      patientId: r.patient_id,
      bpSystolic: r.bp_systolic,
      bpDiastolic: r.bp_diastolic,
      pulseRate: r.pulse_rate,
      temperatureCelsius: r.temperature_celsius ? Number(r.temperature_celsius) : undefined,
      respiratoryRate: r.respiratory_rate,
      spo2Percent: r.spo2_percent ? Number(r.spo2_percent) : undefined,
      heightCm: r.height_cm ? Number(r.height_cm) : undefined,
      weightKg: r.weight_kg ? Number(r.weight_kg) : undefined,
      bmi: r.bmi ? Number(r.bmi) : undefined,
      notes: r.notes,
      recordedAt: new Date(r.recorded_at),
      createdAt: new Date(r.created_at),
    }));
  }

  // ==========================================================================
  // Diagnoses
  // ==========================================================================

  async addDiagnosis(record: DiagnosisRecord): Promise<DiagnosisRecord> {
    await this.executeQuery(
      `INSERT INTO cln_diagnoses (
        id, tenant_id, encounter_id, patient_id, icd10_code, diagnosis_name, ranking, certainty, notes, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        record.id, record.tenantId, record.encounterId, record.patientId,
        record.icd10Code, record.diagnosisName, record.ranking, record.certainty,
        record.notes || null, record.createdAt,
      ],
      record.tenantId,
    );
    return record;
  }

  async listDiagnosesForEncounter(tenantId: string, encounterId: string): Promise<DiagnosisRecord[]> {
    const res = await this.executeQuery<any>(
      `SELECT * FROM cln_diagnoses WHERE tenant_id = $1 AND encounter_id = $2 ORDER BY ranking ASC`,
      [tenantId, encounterId],
      tenantId,
    );
    return res.rows.map((r) => ({
      id: r.id,
      tenantId: r.tenant_id,
      encounterId: r.encounter_id,
      patientId: r.patient_id,
      icd10Code: r.icd10_code,
      diagnosisName: r.diagnosis_name,
      ranking: r.ranking,
      certainty: r.certainty,
      notes: r.notes,
      createdAt: new Date(r.created_at),
    }));
  }

  // ==========================================================================
  // Prescriptions
  // ==========================================================================

  async createPrescription(record: PrescriptionRecord): Promise<PrescriptionRecord> {
    await this.executeQuery(
      `INSERT INTO cln_prescriptions (
        id, tenant_id, prescription_number, encounter_id, patient_id, practitioner_id, status, notes, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        record.id, record.tenantId, record.prescriptionNumber, record.encounterId,
        record.patientId, record.practitionerId, record.status, record.notes || null,
        record.createdAt, record.updatedAt,
      ],
      record.tenantId,
    );

    if (record.items && record.items.length > 0) {
      for (const it of record.items) {
        await this.executeQuery(
          `INSERT INTO cln_prescription_items (
            id, tenant_id, prescription_id, medication_id, medication_name, dosage,
            dose_unit, route, frequency, duration_days, quantity, instructions, refills_allowed, created_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
          [
            it.id, record.tenantId, record.id, it.medicationId, it.medicationName,
            it.dosage, it.doseUnit, it.route, it.frequency, it.durationDays,
            it.quantity, it.instructions || null, it.refillsAllowed, it.createdAt,
          ],
          record.tenantId,
        );
      }
    }
    return record;
  }

  async listPrescriptionsForPatient(tenantId: string, patientId: string): Promise<PrescriptionRecord[]> {
    const res = await this.executeQuery<any>(
      `SELECT * FROM cln_prescriptions WHERE tenant_id = $1 AND patient_id = $2 ORDER BY created_at DESC`,
      [tenantId, patientId],
      tenantId,
    );
    const list: PrescriptionRecord[] = [];
    for (const r of res.rows) {
      const itemsRes = await this.executeQuery<any>(
        `SELECT * FROM cln_prescription_items WHERE tenant_id = $1 AND prescription_id = $2`,
        [tenantId, r.id],
        tenantId,
      );
      list.push({
        id: r.id,
        tenantId: r.tenant_id,
        prescriptionNumber: r.prescription_number,
        encounterId: r.encounter_id,
        patientId: r.patient_id,
        practitionerId: r.practitioner_id,
        status: r.status,
        notes: r.notes,
        items: itemsRes.rows.map((it) => ({
          id: it.id,
          tenantId: it.tenant_id,
          prescriptionId: it.prescription_id,
          medicationId: it.medication_id,
          medicationName: it.medication_name,
          dosage: it.dosage,
          doseUnit: it.dose_unit,
          route: it.route,
          frequency: it.frequency,
          durationDays: it.duration_days,
          quantity: Number(it.quantity),
          instructions: it.instructions,
          refillsAllowed: it.refills_allowed,
          createdAt: new Date(it.created_at),
        })),
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      });
    }
    return list;
  }

  async findPrescriptionById(tenantId: string, prescriptionId: string): Promise<PrescriptionRecord | null> {
    const res = await this.executeQuery<any>(
      `SELECT * FROM cln_prescriptions WHERE tenant_id = $1 AND id = $2 LIMIT 1`,
      [tenantId, prescriptionId],
      tenantId,
    );
    const r = res.rows[0];
    if (!r) return null;
    const itemsRes = await this.executeQuery<any>(
      `SELECT * FROM cln_prescription_items WHERE tenant_id = $1 AND prescription_id = $2`,
      [tenantId, r.id],
      tenantId,
    );
    return {
      id: r.id,
      tenantId: r.tenant_id,
      prescriptionNumber: r.prescription_number,
      encounterId: r.encounter_id,
      patientId: r.patient_id,
      practitionerId: r.practitioner_id,
      status: r.status,
      notes: r.notes,
      items: itemsRes.rows.map((it) => ({
        id: it.id,
        tenantId: it.tenant_id,
        prescriptionId: it.prescription_id,
        medicationId: it.medication_id,
        medicationName: it.medication_name,
        dosage: it.dosage,
        doseUnit: it.dose_unit,
        route: it.route,
        frequency: it.frequency,
        durationDays: it.duration_days,
        quantity: Number(it.quantity),
        instructions: it.instructions,
        refillsAllowed: it.refills_allowed,
        createdAt: new Date(it.created_at),
      })),
      createdAt: new Date(r.created_at),
      updatedAt: new Date(r.updated_at),
    };
  }

  // ==========================================================================
  // Laboratory Orders & Results
  // ==========================================================================

  async createLabOrder(record: LabOrderRecord): Promise<LabOrderRecord> {
    await this.executeQuery(
      `INSERT INTO cln_lab_orders (
        id, tenant_id, order_number, encounter_id, patient_id, test_id, practitioner_id, status, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        record.id, record.tenantId, record.orderNumber, record.encounterId,
        record.patientId, record.testId, record.practitionerId, record.status,
        record.createdAt, record.updatedAt,
      ],
      record.tenantId,
    );
    return record;
  }

  async enterLabResult(
    tenantId: string,
    id: string,
    resultValue: string,
    resultNumeric?: number,
    interpretation?: string,
    notes?: string,
  ): Promise<boolean> {
    const res = await this.executeQuery(
      `UPDATE cln_lab_orders
       SET result_value = $1, result_numeric = $2, result_interpretation = $3,
           result_notes = $4, status = 'RESULT_ENTERED', updated_at = $5
       WHERE tenant_id = $6 AND id = $7`,
      [resultValue, resultNumeric || null, interpretation || null, notes || null, new Date(), tenantId, id],
      tenantId,
    );
    return (res.rowCount ?? 0) > 0;
  }

  async verifyLabOrder(tenantId: string, id: string, verifiedBy: string): Promise<boolean> {
    const res = await this.executeQuery(
      `UPDATE cln_lab_orders
       SET status = 'VERIFIED', verified_by = $1, verified_at = $2, updated_at = $2
       WHERE tenant_id = $3 AND id = $4`,
      [verifiedBy, new Date(), tenantId, id],
      tenantId,
    );
    return (res.rowCount ?? 0) > 0;
  }

  async listLabOrdersForPatient(tenantId: string, patientId: string): Promise<LabOrderRecord[]> {
    const res = await this.executeQuery<any>(
      `SELECT o.*, t.test_name
       FROM cln_lab_orders o
       JOIN cln_lab_tests t ON t.id = o.test_id
       WHERE o.tenant_id = $1 AND o.patient_id = $2
       ORDER BY o.created_at DESC`,
      [tenantId, patientId],
      tenantId,
    );
    return res.rows.map((r) => ({
      id: r.id,
      tenantId: r.tenant_id,
      orderNumber: r.order_number,
      encounterId: r.encounter_id,
      patientId: r.patient_id,
      testId: r.test_id,
      practitionerId: r.practitioner_id,
      status: r.status,
      specimenCollectedAt: r.specimen_collected_at ? new Date(r.specimen_collected_at) : undefined,
      resultValue: r.result_value,
      resultNumeric: r.result_numeric ? Number(r.result_numeric) : undefined,
      resultInterpretation: r.result_interpretation,
      resultNotes: r.result_notes,
      verifiedBy: r.verified_by,
      verifiedAt: r.verified_at ? new Date(r.verified_at) : undefined,
      testName: r.test_name,
      createdAt: new Date(r.created_at),
      updatedAt: new Date(r.updated_at),
    }));
  }

  async findLabOrderById(tenantId: string, labOrderId: string): Promise<LabOrderRecord | null> {
    const res = await this.executeQuery<any>(
      `SELECT o.*, t.test_name
       FROM cln_lab_orders o
       LEFT JOIN cln_lab_tests t ON t.id = o.test_id
       WHERE o.tenant_id = $1 AND o.id = $2
       LIMIT 1`,
      [tenantId, labOrderId],
      tenantId,
    );
    const r = res.rows[0];
    if (!r) return null;
    return {
      id: r.id,
      tenantId: r.tenant_id,
      orderNumber: r.order_number,
      encounterId: r.encounter_id,
      patientId: r.patient_id,
      testId: r.test_id,
      practitionerId: r.practitioner_id,
      status: r.status,
      specimenCollectedAt: r.specimen_collected_at ? new Date(r.specimen_collected_at) : undefined,
      resultValue: r.result_value,
      resultNumeric: r.result_numeric ? Number(r.result_numeric) : undefined,
      resultInterpretation: r.result_interpretation,
      resultNotes: r.result_notes,
      verifiedBy: r.verified_by,
      verifiedAt: r.verified_at ? new Date(r.verified_at) : undefined,
      testName: r.test_name,
      createdAt: new Date(r.created_at),
      updatedAt: new Date(r.updated_at),
    };
  }

  async listAllLabTests(tenantId: string): Promise<any[]> {
    const res = await this.executeQuery<any>(
      `SELECT * FROM cln_lab_tests WHERE tenant_id = $1 ORDER BY test_name ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows.map((r) => ({
      id: r.id,
      testCode: r.test_code,
      name: r.test_name,
      testName: r.test_name,
      category: r.category,
      specimenType: r.specimen_type,
      normalRangeText: r.normal_range_text,
      price: parseFloat(r.price),
      turnaroundHours: r.turnaround_hours,
      isActive: r.is_active,
    }));
  }

  async listAllLabOrders(tenantId: string): Promise<any[]> {
    const res = await this.executeQuery<any>(
      `SELECT o.*, t.test_name, t.category,
              p.first_name as patient_first, p.last_name as patient_last, p.mrn as patient_mrn,
              pr.first_name as doc_first, pr.last_name as doc_last
       FROM cln_lab_orders o
       JOIN cln_lab_tests t ON t.id = o.test_id
       LEFT JOIN cln_patients p ON p.id = o.patient_id
       LEFT JOIN cln_practitioners pr ON pr.id = o.practitioner_id
       WHERE o.tenant_id = $1
       ORDER BY o.created_at DESC`,
      [tenantId],
      tenantId,
    );
    return res.rows.map((r) => ({
      id: r.id,
      orderNumber: r.order_number,
      patientId: r.patient_id,
      patientName: r.patient_first ? `${r.patient_first} ${r.patient_last}` : 'Unknown Patient',
      patientMrn: r.patient_mrn || '',
      practitionerId: r.practitioner_id,
      doctorName: r.doc_first ? `Dr. ${r.doc_first} ${r.doc_last}` : 'Practitioner',
      testId: r.test_id,
      testName: r.test_name,
      category: r.category,
      status: r.status,
      resultValue: r.result_value,
      resultNumeric: r.result_numeric ? Number(r.result_numeric) : undefined,
      resultInterpretation: r.result_interpretation,
      resultNotes: r.result_notes,
      verifiedBy: r.verified_by,
      verifiedAt: r.verified_at,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));
  }

  async listPharmacyStock(tenantId: string): Promise<any[]> {
    const res = await this.executeQuery<any>(
      `SELECT i.*, COALESCE(b.batch_number, 'LOT-STD') as batch_number, b.expiry_date
       FROM cln_pharmacy_items i
       LEFT JOIN cln_pharmacy_batches b ON i.id = b.pharmacy_item_id
       WHERE i.tenant_id = $1
       ORDER BY i.item_name ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows.map((r) => ({
      id: r.id,
      itemCode: r.item_code,
      name: r.item_name,
      itemName: r.item_name,
      genericName: r.generic_name,
      category: r.dosage_form,
      dosageForm: r.dosage_form,
      strength: r.strength,
      unitPrice: parseFloat(r.unit_price),
      currentStock: parseFloat(r.current_stock),
      reorderLevel: parseFloat(r.reorder_level),
      batchNumber: r.batch_number,
      expiryDate: r.expiry_date,
      status: parseFloat(r.current_stock) <= parseFloat(r.reorder_level) ? 'LOW_STOCK' : 'AVAILABLE',
      isActive: r.is_active,
    }));
  }

  async listAllInvoices(tenantId: string): Promise<InvoiceRecord[]> {
    const res = await this.executeQuery<any>(
      `SELECT i.*, p.first_name, p.last_name, p.mrn, p.email
       FROM cln_invoices i
       LEFT JOIN cln_patients p ON i.patient_id = p.id
       WHERE i.tenant_id = $1
       ORDER BY i.created_at DESC`,
      [tenantId],
      tenantId,
    );
    return res.rows.map((r) => ({
      id: r.id,
      tenantId: r.tenant_id,
      invoiceNumber: r.invoice_number,
      patientId: r.patient_id,
      patientName: r.first_name ? `${r.first_name} ${r.last_name}` : 'Unknown Patient',
      patientMrn: r.mrn || '',
      encounterId: r.encounter_id,
      subtotal: parseFloat(r.subtotal),
      discountAmount: parseFloat(r.discount_amount),
      taxAmount: parseFloat(r.tax_amount),
      totalAmount: parseFloat(r.total_amount),
      paidAmount: parseFloat(r.paid_amount),
      balanceAmount: parseFloat(r.balance_amount),
      status: r.status,
      dueDate: r.due_date,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));
  }

  // ==========================================================================
  // Billing & Invoices
  // ==========================================================================

  async findInvoiceById(tenantId: string, invoiceId: string): Promise<InvoiceRecord | null> {
    const res = await this.executeQuery<any>(
      `SELECT i.*, p.first_name, p.last_name, p.mrn
       FROM cln_invoices i
       LEFT JOIN cln_patients p ON i.patient_id = p.id
       WHERE i.tenant_id = $1 AND i.id = $2 LIMIT 1`,
      [tenantId, invoiceId],
      tenantId,
    );
    if (res.rows.length === 0) return null;
    const r = res.rows[0];
    const itemsRes = await this.executeQuery<any>(
      `SELECT * FROM cln_invoice_items WHERE tenant_id = $1 AND invoice_id = $2 ORDER BY created_at ASC`,
      [tenantId, invoiceId],
      tenantId,
    );
    return {
      id: r.id,
      tenantId: r.tenant_id,
      invoiceNumber: r.invoice_number,
      patientId: r.patient_id,
      patientName: r.first_name ? `${r.first_name} ${r.last_name}` : 'Unknown Patient',
      patientMrn: r.mrn || '',
      encounterId: r.encounter_id,
      subtotal: parseFloat(r.subtotal),
      discountAmount: parseFloat(r.discount_amount),
      taxAmount: parseFloat(r.tax_amount),
      totalAmount: parseFloat(r.total_amount),
      paidAmount: parseFloat(r.paid_amount),
      balanceAmount: parseFloat(r.balance_amount),
      status: r.status,
      dueDate: r.due_date,
      items: itemsRes.rows.map((it: any) => ({
        id: it.id,
        tenantId: it.tenant_id,
        invoiceId: it.invoice_id,
        itemType: it.item_type,
        itemCode: it.item_code,
        description: it.description,
        quantity: Number(it.quantity),
        unitPrice: parseFloat(it.unit_price),
        amount: parseFloat(it.amount),
        totalAmount: parseFloat(it.amount),
        createdAt: new Date(it.created_at),
      })),
      createdAt: new Date(r.created_at),
      updatedAt: new Date(r.updated_at),
    };
  }

  async createInvoice(record: InvoiceRecord & { countryCode?: string; hsnSacCode?: string; taxBreakdown?: unknown }): Promise<InvoiceRecord> {
    await this.executeQuery(
      `INSERT INTO cln_invoices (
        id, tenant_id, invoice_number, patient_id, encounter_id, subtotal, discount_amount,
        tax_amount, total_amount, paid_amount, balance_amount, status, due_date,
        country_code, hsn_sac_code, tax_breakdown, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)`,
      [
        record.id, record.tenantId, record.invoiceNumber, record.patientId,
        record.encounterId || null, record.subtotal, record.discountAmount,
        record.taxAmount, record.totalAmount, record.paidAmount, record.balanceAmount,
        record.status, record.dueDate || null,
        record.countryCode || null, record.hsnSacCode || null,
        JSON.stringify(record.taxBreakdown || []),
        record.createdAt, record.updatedAt,
      ],
      record.tenantId,
    );

    if (record.items && record.items.length > 0) {
      for (const it of record.items) {
        await this.executeQuery(
          `INSERT INTO cln_invoice_items (
            id, tenant_id, invoice_id, item_type, item_code, description, quantity, unit_price, amount, created_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [
            it.id, record.tenantId, record.id, it.itemType, it.itemCode,
            it.description, it.quantity, it.unitPrice, it.amount, it.createdAt,
          ],
          record.tenantId,
        );
      }
    }
    return record;
  }

  async recordPayment(record: InvoicePaymentRecord): Promise<InvoicePaymentRecord> {
    await this.executeQuery(
      `INSERT INTO cln_invoice_payments (
        id, tenant_id, invoice_id, payment_number, payment_method, amount, payment_date,
        transaction_reference, receipt_number, is_refund, notes, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
      [
        record.id, record.tenantId, record.invoiceId, record.paymentNumber,
        record.paymentMethod, record.amount, record.paymentDate,
        record.transactionReference || null, record.receiptNumber || null,
        record.isRefund, record.notes || null, record.createdAt,
      ],
      record.tenantId,
    );

    // Update invoice paid & balance
    await this.executeQuery(
      `UPDATE cln_invoices
       SET paid_amount = paid_amount + $1,
           balance_amount = total_amount - (paid_amount + $1),
           status = CASE WHEN total_amount - (paid_amount + $1) <= 0 THEN 'PAID' ELSE 'PARTIALLY_PAID' END,
           updated_at = $2
       WHERE tenant_id = $3 AND id = $4`,
      [record.amount, new Date(), record.tenantId, record.invoiceId],
      record.tenantId,
    );

    return record;
  }

  async listInvoicesForPatient(tenantId: string, patientId: string): Promise<InvoiceRecord[]> {
    const res = await this.executeQuery<any>(
      `SELECT * FROM cln_invoices WHERE tenant_id = $1 AND patient_id = $2 ORDER BY created_at DESC`,
      [tenantId, patientId],
      tenantId,
    );
    return res.rows.map((r) => ({
      id: r.id,
      tenantId: r.tenant_id,
      invoiceNumber: r.invoice_number,
      patientId: r.patient_id,
      encounterId: r.encounter_id,
      subtotal: Number(r.subtotal),
      discountAmount: Number(r.discount_amount),
      taxAmount: Number(r.tax_amount),
      totalAmount: Number(r.total_amount),
      paidAmount: Number(r.paid_amount),
      balanceAmount: Number(r.balance_amount),
      status: r.status,
      dueDate: r.due_date,
      createdAt: new Date(r.created_at),
      updatedAt: new Date(r.updated_at),
    }));
  }

  // ==========================================================================
  // Dashboard Aggregations
  // ==========================================================================

  async getDashboardMetrics(tenantId: string): Promise<ClinicDashboardMetrics> {
    const today = new Date().toISOString().slice(0, 10);

    const [apptRes, queueRes, consultRes, revRes, labRes, followRes] = await Promise.all([
      this.executeQuery<{ count: string }>(
        `SELECT COUNT(*) as count FROM cln_appointments WHERE tenant_id = $1 AND DATE(start_time) = $2`,
        [tenantId, today],
        tenantId,
      ),
      this.executeQuery<{ count: string }>(
        `SELECT COUNT(*) as count FROM cln_queue_entries WHERE tenant_id = $1 AND status = 'WAITING'`,
        [tenantId],
        tenantId,
      ),
      this.executeQuery<{ active: string; completed: string }>(
        `SELECT
           COUNT(CASE WHEN status = 'IN_PROGRESS' THEN 1 END) as active,
           COUNT(CASE WHEN status = 'FINALIZED' AND DATE(start_time) = $2 THEN 1 END) as completed
         FROM cln_encounters WHERE tenant_id = $1`,
        [tenantId, today],
        tenantId,
      ),
      this.executeQuery<{ today_rev: string; outstanding: string }>(
        `SELECT
           COALESCE(SUM(CASE WHEN DATE(payment_date) = $2 THEN amount ELSE 0 END), 0) as today_rev
         FROM cln_invoice_payments WHERE tenant_id = $1 AND is_refund = false`,
        [tenantId, today],
        tenantId,
      ),
      this.executeQuery<{ count: string }>(
        `SELECT COUNT(*) as count FROM cln_lab_orders WHERE tenant_id = $1 AND status IN ('ORDERED', 'SPECIMEN_COLLECTED', 'PROCESSING')`,
        [tenantId],
        tenantId,
      ),
      this.executeQuery<{ count: string }>(
        `SELECT COUNT(*) as count FROM cln_followups WHERE tenant_id = $1 AND status = 'PENDING'`,
        [tenantId],
        tenantId,
      ),
    ]);

    const outInvoices = await this.executeQuery<{ outstanding: string }>(
      `SELECT COALESCE(SUM(balance_amount), 0) as outstanding FROM cln_invoices WHERE tenant_id = $1 AND status IN ('UNPAID', 'PARTIALLY_PAID')`,
      [tenantId],
      tenantId,
    );

    return {
      todayAppointmentsCount: Number(apptRes.rows[0]?.count || 0),
      waitingPatientsCount: Number(queueRes.rows[0]?.count || 0),
      activeConsultationsCount: Number(consultRes.rows[0]?.active || 0),
      completedConsultationsCount: Number(consultRes.rows[0]?.completed || 0),
      todayRevenueAmount: Number(revRes.rows[0]?.today_rev || 0),
      outstandingInvoicesAmount: Number(outInvoices.rows[0]?.outstanding || 0),
      pendingLabOrdersCount: Number(labRes.rows[0]?.count || 0),
      pendingFollowupsCount: Number(followRes.rows[0]?.count || 0),
      timestamp: new Date().toISOString(),
    };
  }


  // ==========================================================================
  // Master Reference Data & Seed Helpers
  // ==========================================================================

  async ensureBranch(tenantId: string, branchId: string = 'branch_main', name: string = 'Main Clinic'): Promise<string> {
    const scopedId = `${tenantId}_${branchId}`;
    await this.executeQuery(
      `INSERT INTO cln_branches (id, tenant_id, code, name, is_active)
       VALUES ($1, $2, $3, $4, true)
       ON CONFLICT (id) DO NOTHING`,
      [scopedId, tenantId, branchId, name],
      tenantId,
    );
    return scopedId;
  }

  async ensureLabTest(
    tenantId: string,
    testId: string = 'test_esr',
    code: string = 'ESR',
    name: string = 'Erythrocyte Sedimentation Rate',
    price: number = 25.0,
  ): Promise<string> {
    const scopedId = `${tenantId}_${testId}`;
    await this.executeQuery(
      `INSERT INTO cln_lab_tests (id, tenant_id, test_code, test_name, price)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (id) DO NOTHING`,
      [scopedId, tenantId, code, name, price],
      tenantId,
    );
    return scopedId;
  }

  // ==========================================================================
  // Row Mapping Utility
  // ==========================================================================


  // ==========================================================================
  // 21. Clinical Documents & Attachments
  // ==========================================================================

  async createDocument(record: DocumentRecord): Promise<DocumentRecord> {
    await this.executeQuery(
      `INSERT INTO cln_documents (
        id, tenant_id, patient_id, encounter_id, document_name,
        document_category, file_path, file_size_bytes, mime_type, uploaded_by, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [
        record.id, record.tenantId, record.patientId, record.encounterId || null,
        record.documentName, record.documentCategory, record.filePath,
        record.fileSizeBytes, record.mimeType, record.uploadedBy, record.createdAt,
      ],
      record.tenantId,
    );
    return record;
  }

  async listDocumentsForPatient(tenantId: string, patientId: string): Promise<DocumentRecord[]> {
    const res = await this.executeQuery<any>(
      `SELECT * FROM cln_documents WHERE tenant_id = $1 AND patient_id = $2 ORDER BY created_at DESC`,
      [tenantId, patientId],
      tenantId,
    );
    return res.rows.map((r: any) => ({
      id: r.id,
      tenantId: r.tenant_id,
      patientId: r.patient_id,
      encounterId: r.encounter_id,
      documentName: r.document_name,
      documentCategory: r.document_category,
      filePath: r.file_path,
      fileSizeBytes: Number(r.file_size_bytes),
      mimeType: r.mime_type,
      uploadedBy: r.uploaded_by,
      createdAt: new Date(r.created_at),
    }));
  }

  async findDocumentById(tenantId: string, docId: string): Promise<DocumentRecord | null> {
    const res = await this.executeQuery<any>(
      `SELECT * FROM cln_documents WHERE tenant_id = $1 AND id = $2 LIMIT 1`,
      [tenantId, docId],
      tenantId,
    );
    if (res.rows.length === 0) return null;
    const r = res.rows[0];
    return {
      id: r.id,
      tenantId: r.tenant_id,
      patientId: r.patient_id,
      encounterId: r.encounter_id,
      documentName: r.document_name,
      documentCategory: r.document_category,
      filePath: r.file_path,
      fileSizeBytes: Number(r.file_size_bytes),
      mimeType: r.mime_type,
      uploadedBy: r.uploaded_by,
      createdAt: new Date(r.created_at),
    };
  }

  async listRecentDocuments(tenantId: string, limit = 50): Promise<
    Array<DocumentRecord & { patientName: string; patientMrn?: string }>
  > {
    const res = await this.executeQuery<any>(
      `SELECT d.*, p.first_name, p.last_name, p.mrn
       FROM cln_documents d
       JOIN cln_patients p ON d.patient_id = p.id
       WHERE d.tenant_id = $1
       ORDER BY d.created_at DESC
       LIMIT $2`,
      [tenantId, limit],
      tenantId,
    );
    return res.rows.map((r: any) => ({
      id: r.id,
      tenantId: r.tenant_id,
      patientId: r.patient_id,
      encounterId: r.encounter_id,
      documentName: r.document_name,
      documentCategory: r.document_category,
      filePath: r.file_path,
      fileSizeBytes: Number(r.file_size_bytes),
      mimeType: r.mime_type,
      uploadedBy: r.uploaded_by,
      createdAt: new Date(r.created_at),
      patientName: `${r.first_name || ''} ${r.last_name || ''}`.trim() || 'Unknown Patient',
      patientMrn: r.mrn || undefined,
    }));
  }

  // ==========================================================================
  // 27. Patient Consents & Privacy Directives
  // ==========================================================================

  async createPatientConsent(record: PatientConsentRecord): Promise<PatientConsentRecord> {
    await this.executeQuery(
      `INSERT INTO cln_patient_consents (
        id, tenant_id, patient_id, consent_type, granted, ip_address, notes, valid_until, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        record.id, record.tenantId, record.patientId, record.consentType,
        record.granted, record.ipAddress || null, record.notes || null,
        record.validUntil || null, record.createdAt, record.updatedAt,
      ],
      record.tenantId,
    );
    return record;
  }

  async listConsentsForPatient(tenantId: string, patientId: string): Promise<PatientConsentRecord[]> {
    const res = await this.executeQuery<any>(
      `SELECT * FROM cln_patient_consents WHERE tenant_id = $1 AND patient_id = $2 ORDER BY created_at DESC`,
      [tenantId, patientId],
      tenantId,
    );
    return res.rows.map((r: any) => ({
      id: r.id,
      tenantId: r.tenant_id,
      patientId: r.patient_id,
      consentType: r.consent_type,
      granted: r.granted,
      ipAddress: r.ip_address,
      notes: r.notes,
      validUntil: r.valid_until ? new Date(r.valid_until) : undefined,
      createdAt: new Date(r.created_at),
      updatedAt: new Date(r.updated_at),
    }));
  }

  async listFormDefinitions(tenantId: string): Promise<any[]> {
    const res = await this.executeQuery<any>(
      `SELECT id, tenant_id, form_code, form_name, specialty, version, schema_json, is_active, created_at, updated_at
       FROM cln_form_definitions
       WHERE tenant_id = $1 AND is_active = true
       ORDER BY form_name ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows.map((r: any) => ({
      id: r.id,
      tenantId: r.tenant_id,
      formCode: r.form_code,
      formName: r.form_name,
      specialty: r.specialty,
      version: r.version,
      schema: r.schema_json,
      isActive: r.is_active,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));
  }

  async listFormSubmissions(tenantId: string, patientId?: string): Promise<any[]> {
    const params: any[] = [tenantId];
    let query = `
      SELECT
        s.id, s.tenant_id, s.form_definition_id, fd.form_code, fd.form_name,
        s.encounter_id, s.patient_id, s.version_snapshot, s.answers_json,
        s.submitted_by, s.created_at
      FROM cln_form_submissions s
      JOIN cln_form_definitions fd ON s.form_definition_id = fd.id
      WHERE s.tenant_id = $1
    `;
    if (patientId) {
      params.push(patientId);
      query += ` AND s.patient_id = $2`;
    }
    query += ` ORDER BY s.created_at DESC`;
    const res = await this.executeQuery<any>(query, params, tenantId);
    return res.rows.map((r: any) => ({
      id: r.id,
      tenantId: r.tenant_id,
      formDefinitionId: r.form_definition_id,
      formCode: r.form_code,
      formName: r.form_name,
      encounterId: r.encounter_id,
      patientId: r.patient_id,
      versionSnapshot: r.version_snapshot,
      answers: r.answers_json,
      submittedBy: r.submitted_by,
      createdAt: r.created_at,
    }));
  }

  async createFormSubmission(tenantId: string, data: {
    id: string;
    formDefinitionId: string;
    encounterId?: string;
    patientId: string;
    versionSnapshot?: number;
    answers: Record<string, unknown>;
    submittedBy?: string;
  }): Promise<any> {
    const res = await this.executeQuery<any>(
      `INSERT INTO cln_form_submissions (
         id, tenant_id, form_definition_id, encounter_id, patient_id, version_snapshot, answers_json, submitted_by
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        data.id,
        tenantId,
        data.formDefinitionId,
        data.encounterId || 'enc_001',
        data.patientId,
        data.versionSnapshot || 1,
        JSON.stringify(data.answers || {}),
        data.submittedBy || data.patientId,
      ],
      tenantId,
    );
    return res.rows[0];
  }

  private mapPatientRow(r: any): PatientRecord {
    return {
      id: r.id,
      tenantId: r.tenant_id,
      mrn: r.mrn,
      nationalId: r.national_id,
      firstName: r.first_name,
      lastName: r.last_name,
      dateOfBirth: r.date_of_birth instanceof Date ? r.date_of_birth.toISOString().slice(0, 10) : String(r.date_of_birth),
      gender: r.gender,
      bloodGroup: r.blood_group,
      phone: r.phone,
      email: r.email,
      address: r.address,
      city: r.city,
      postalCode: r.postal_code,
      emergencyContactName: r.emergency_contact_name,
      emergencyContactPhone: r.emergency_contact_phone,
      emergencyContactRelation: r.emergency_contact_relation,
      isActive: r.is_active,
      createdAt: new Date(r.created_at),
      updatedAt: new Date(r.updated_at),
    };
  }
}
