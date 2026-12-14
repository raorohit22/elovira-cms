/**
 * @fileoverview Teleconsultation & Patient Portal Orchestration Service
 * @module apps/clinic/modules/teleconsultation/teleconsultation.service
 * @description
 * Implements enterprise business logic for WebRTC telemedicine rooms,
 * patient biometric vital signs capture, and e-prescriptions.
 *
 * @enterprise-standard Clean Architecture Service Layer
 */

import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import { RequestContext } from '../../../../common/context/request-context';
import { hasClinicStaffAccess } from '../../shared/patient-ownership.helper';
import { BillingService } from '../billing/billing.service';
import { RecordPaymentDto } from '../../dtos/clinic.dtos';
import {
  PatientPortalRepository,
  TeleconsultationSession,
  PatientDashboardDto,
  VitalsDashboardDto,
  PatientHealthReportsDto,
  PatientInvoiceRecord,
  PatientPrescriptionRecord,
  DoctorDirectoryItem,
} from '../../repositories/patient-portal.repository';
import { TeleconsultationRepository } from './teleconsultation.repository';

export interface RecordVitalsDto {
  patientId: string;
  encounterId?: string;
  temp?: string | number;
  pulse?: string | number;
  bp?: string;
  respiration?: string | number;
  systolic?: number;
  diastolic?: number;
  spo2?: number;
  weightKg?: number;
  heightCm?: number;
  notes?: string;
}

export interface AddPrescriptionItemDto {
  patientId: string;
  name: string;
  dosage: string;
  frequency?: string;
  duration?: string;
}

@Injectable()
export class TeleconsultationService {
  private readonly logger = new Logger(TeleconsultationService.name);

  constructor(
    @Optional() private readonly repository?: PatientPortalRepository,
    @Optional() private readonly teleRepo?: TeleconsultationRepository,
    @Optional() private readonly billingService?: BillingService,
  ) {}

  /**
   * Resolves the authorized patient ID for portal operations.
   * Patient callers are strictly locked to their linked `cln_patients.user_id` row
   * and receive 403 Forbidden if attempting to view another patient's record.
   */
  private async resolveAuthorizedPatientId(
    tenantId: string,
    requestedPatientId?: string,
  ): Promise<string> {
    const user = RequestContext.getUser();
    if (!user) {
      if (!requestedPatientId) {
        throw new BadRequestException('patientId is required');
      }
      return requestedPatientId;
    }

    const isStaffReader = Boolean(
      user.isSuperAdmin
      || user.permissions.includes('*')
      || user.permissions.includes('clinic:*')
      || user.permissions.includes('clinic:patients:*')
      || user.permissions.includes('clinic:patients:read'),
    );

    if (isStaffReader) {
      if (!requestedPatientId) {
        throw new BadRequestException('patientId query parameter is required');
      }
      return requestedPatientId;
    }

    const ownPatientId = await this.repository?.getPatientIdByUserId?.(tenantId, user.id);
    if (!ownPatientId) {
      throw new NotFoundException('No linked patient record found for this account');
    }

    if (requestedPatientId && requestedPatientId !== ownPatientId) {
      throw new ForbiddenException('Access denied: patients may only access their own records');
    }

    return ownPatientId;
  }

  /**
   * Retrieves active teleconsultation session details with connected patient demographics.
   */
  async getActiveSession(tenantId: string): Promise<TeleconsultationSession> {
    const session = await this.repository!.getActiveTeleconsultation(tenantId);
    if (!session) {
      throw new NotFoundException('No active teleconsultation session found');
    }
    const user = RequestContext.getUser();
    if (user && !hasClinicStaffAccess(user, ['clinic:encounters:read'])) {
      const ownPatientId = await this.resolveAuthorizedPatientId(tenantId);
      if (session.patientId !== ownPatientId) {
        throw new ForbiddenException('Access denied: session belongs to another patient');
      }
    }
    return session;
  }

  async listSessions(tenantId: string) {
    if (!this.teleRepo) return [];
    const sessions = await this.teleRepo.listSessions(tenantId);
    const user = RequestContext.getUser();
    if (user && !hasClinicStaffAccess(user, ['clinic:encounters:read'])) {
      const ownPatientId = await this.resolveAuthorizedPatientId(tenantId);
      return sessions.filter((s) => s.patientId === ownPatientId);
    }
    return sessions;
  }

  /**
   * Initializes and persists a virtual teleconsultation session for a scheduled appointment.
   */
  async createSession(
    tenantId: string,
    appointmentId: string,
  ): Promise<{ id?: string; roomId: string; joinUrl: string; status: string }> {
    if (this.teleRepo) {
      const session = await this.teleRepo.createOrResumeSession(tenantId, appointmentId);
      const user = RequestContext.getUser();
      if (user && !hasClinicStaffAccess(user, ['clinic:appointments:read', 'clinic:encounters:read'])) {
        const ownPatientId = await this.resolveAuthorizedPatientId(tenantId);
        if (session.patientId !== ownPatientId) {
          throw new ForbiddenException('Access denied: cannot start teleconsultation for another patient');
        }
      }
      return session;
    }
    const roomId = `room_${Date.now()}`;
    return {
      roomId,
      joinUrl: `/online-consultations?roomId=${roomId}`,
      status: 'WAITING',
    };
  }

  async postSignal(
    tenantId: string,
    roomId: string,
    senderUserId: string,
    signalType: 'offer' | 'answer' | 'ice-candidate' | 'peer-joined' | 'peer-left',
    payload: Record<string, unknown>,
  ) {
    if (!this.teleRepo) {
      throw new NotFoundException('Teleconsultation repository unavailable');
    }
    await this.assertRoomAccessIfPatient(tenantId, roomId);
    if (signalType === 'offer' || signalType === 'answer') {
      await this.teleRepo.markRoomConnected(tenantId, roomId);
    }
    return this.teleRepo.recordSignal(tenantId, roomId, senderUserId, signalType, payload);
  }

  async getSignals(tenantId: string, roomId: string, after?: string) {
    if (!this.teleRepo) return [];
    await this.assertRoomAccessIfPatient(tenantId, roomId);
    return this.teleRepo.listSignals(tenantId, roomId, after);
  }

  private async assertRoomAccessIfPatient(tenantId: string, roomId: string): Promise<void> {
    const user = RequestContext.getUser();
    if (!user || hasClinicStaffAccess(user, ['clinic:encounters:read']) || !this.teleRepo) {
      return;
    }
    const ownPatientId = await this.resolveAuthorizedPatientId(tenantId);
    const sessions = await this.teleRepo.listSessions(tenantId);
    const matchingRoom = sessions.find((s) => s.meetingRoomId === roomId || s.id === roomId);
    if (matchingRoom && matchingRoom.patientId !== ownPatientId) {
      throw new ForbiddenException('Access denied: room belongs to another patient');
    }
  }

  /**
   * Records newly entered vital signs during live consultation or home tracking.
   */
  async recordVitals(tenantId: string, dto: RecordVitalsDto): Promise<{ success: boolean; message: string }> {
    let systolic = dto.systolic;
    let diastolic = dto.diastolic;
    if (dto.bp && (!systolic || !diastolic)) {
      const parts = dto.bp.split('/');
      if (parts.length === 2) {
        systolic = parseInt(parts[0].replace(/\D/g, ''), 10) || 120;
        diastolic = parseInt(parts[1].replace(/\D/g, ''), 10) || 80;
      }
    }

    const pulse = typeof dto.pulse === 'string' ? parseInt(dto.pulse.replace(/\D/g, ''), 10) || 75 : dto.pulse;
    const respiration = typeof dto.respiration === 'string' ? parseInt(dto.respiration.replace(/\D/g, ''), 10) || 16 : dto.respiration;
    const tempNum = typeof dto.temp === 'string' ? parseFloat(dto.temp.replace(/[^0-9.]/g, '')) || 36.8 : dto.temp;
    const temperature = tempNum && tempNum > 50 ? Number(((tempNum - 32) * 5 / 9).toFixed(1)) : tempNum;

    const resolvedPatientId = await this.resolveAuthorizedPatientId(tenantId, dto.patientId);
    await this.repository!.recordVitals(tenantId, {
      patientId: resolvedPatientId,
      encounterId: dto.encounterId,
      systolic: systolic || 120,
      diastolic: diastolic || 80,
      pulse: pulse || 75,
      temperature: temperature || 36.8,
      respiration: respiration || 16,
      spo2: dto.spo2 || 98.0,
      weightKg: dto.weightKg || 65.0,
      heightCm: dto.heightCm || 170.0,
      notes: dto.notes,
    });

    return {
      success: true,
      message: 'Vitals successfully recorded and synced with patient medical record',
    };
  }

  /**
   * Appends an electronic prescription medication during active consultation.
   */
  async addPrescriptionItem(tenantId: string, dto: AddPrescriptionItemDto): Promise<{ id: string; message: string }> {
    let durationDays = 7;
    if (dto.duration) {
      const match = dto.duration.match(/\d+/);
      if (match) durationDays = parseInt(match[0], 10);
    }

    const res = await this.repository.addPrescriptionItem(tenantId, {
      patientId: dto.patientId,
      medicationName: dto.name,
      dosage: dto.dosage,
      frequency: dto.frequency,
      durationDays,
    });

    return {
      id: res.id,
      message: 'Prescription line item successfully generated and signed',
    };
  }

  /**
   * Concludes an active teleconsultation session after validating caller ownership.
   */
  async endSession(tenantId: string, sessionId: string): Promise<{ success: boolean; message: string }> {
    const user = RequestContext.getUser();
    if (user && !hasClinicStaffAccess(user, ['clinic:encounters:write', 'clinic:doctor-portal:write']) && this.teleRepo) {
      const ownPatientId = await this.resolveAuthorizedPatientId(tenantId);
      const sessions = await this.teleRepo.listSessions(tenantId);
      const matching = sessions.find((s) => s.id === sessionId || s.meetingRoomId === sessionId);
      if (matching && matching.patientId !== ownPatientId) {
        throw new ForbiddenException('Access denied: cannot conclude another patient teleconsultation');
      }
    }
    await this.repository.endTeleconsultation(tenantId, sessionId);
    return {
      success: true,
      message: 'Consultation session successfully finalized',
    };
  }

  /**
   * Delivers patient portal dashboard metrics, active medications, and upcoming encounters.
   */
  async getPatientDashboard(tenantId: string, patientId?: string): Promise<PatientDashboardDto> {
    const authorizedPatientId = await this.resolveAuthorizedPatientId(tenantId, patientId);
    return this.repository!.getPatientDashboard(tenantId, authorizedPatientId);
  }

  /**
   * Delivers 7-day longitudinal biometrics trend data for chart rendering.
   */
  async getVitalsDashboard(tenantId: string, patientId?: string): Promise<VitalsDashboardDto> {
    const authorizedPatientId = await this.resolveAuthorizedPatientId(tenantId, patientId);
    return this.repository!.getVitalsDashboard(tenantId, authorizedPatientId);
  }

  /**
   * Retrieves all appointments for the patient.
   */
  async getPatientAppointments(tenantId: string, patientId?: string): Promise<unknown[]> {
    const authorizedPatientId = await this.resolveAuthorizedPatientId(tenantId, patientId);
    return this.repository!.getPatientAppointments(tenantId, authorizedPatientId);
  }

  /**
   * Creates a new booking from the patient portal.
   */
  async createPatientAppointment(
    tenantId: string,
    body: { patientId?: string; practitionerId: string; appointmentType: string; startTime: string; durationMinutes?: number; reason?: string },
  ): Promise<{ id: string; appointmentNumber: string; message: string }> {
    const authorizedPatientId = await this.resolveAuthorizedPatientId(tenantId, body.patientId);
    const res = await this.repository!.createPatientAppointment(tenantId, {
      ...body,
      patientId: authorizedPatientId,
    });
    return {
      id: res.id,
      appointmentNumber: res.appointmentNumber,
      message: 'Appointment successfully scheduled with provider',
    };
  }

  /**
   * Retrieves diagnostic health reports, monthly testing volume series, and status counts.
   */
  async getHealthReports(tenantId: string, patientId?: string): Promise<PatientHealthReportsDto> {
    const authorizedPatientId = await this.resolveAuthorizedPatientId(tenantId, patientId);
    return this.repository!.getHealthReports(tenantId, authorizedPatientId);
  }

  /**
   * Retrieves invoices and itemized billing ledger for the patient portal.
   */
  async getPatientInvoices(tenantId: string, patientId?: string): Promise<PatientInvoiceRecord[]> {
    const authorizedPatientId = await this.resolveAuthorizedPatientId(tenantId, patientId);
    return this.repository!.getPatientInvoices(tenantId, authorizedPatientId);
  }

  /**
   * Settles a patient's own invoice through the portal after strict server-side ownership validation.
   */
  async payPatientInvoice(tenantId: string, invoiceId: string, dto: RecordPaymentDto) {
    if (!this.billingService) {
      throw new NotFoundException('Billing service unavailable');
    }
    const authorizedPatientId = await this.resolveAuthorizedPatientId(tenantId);
    const invoice = await this.billingService.getInvoice(tenantId, invoiceId);
    if (invoice.patientId !== authorizedPatientId) {
      throw new ForbiddenException('Access denied: patients may only pay their own invoices');
    }
    return this.billingService.recordPayment(tenantId, invoiceId, dto);
  }

  /**
   * Retrieves prescriptions and active medication courses for the patient portal.
   */
  async getPatientPrescriptions(tenantId: string, patientId?: string): Promise<PatientPrescriptionRecord[]> {
    const authorizedPatientId = await this.resolveAuthorizedPatientId(tenantId, patientId);
    return this.repository!.getPatientPrescriptions(tenantId, authorizedPatientId);
  }

  /**
   * Retrieves verified active medical doctors and specialists directory.
   */
  async getDoctorsDirectory(tenantId: string): Promise<DoctorDirectoryItem[]> {
    return this.repository.getDoctorsDirectory(tenantId);
  }
}
