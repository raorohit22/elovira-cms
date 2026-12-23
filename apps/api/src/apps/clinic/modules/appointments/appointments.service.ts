import { ClinicMemoryStore } from '../../shared/clinic-memory.store';
import { Injectable, ConflictException, ForbiddenException, NotFoundException, Optional, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import { RequestContext } from '../../../../common/context/request-context';
import {
  hasClinicStaffAccess,
  resolveOwnPatientRecordId,
} from '../../shared/patient-ownership.helper';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { AppointmentRecord } from '../../clinic.types';
import { NumberingService } from '../../../../modules/numbering/numbering.service';
import { JobQueueService } from '../../../../modules/jobs/job-queue.service';
import { EventBusService } from '../../../../modules/events/event-bus.service';
import {
  CreateAppointmentDto,
  UpdateAppointmentDto,
} from '../../dtos/clinic.dtos';

@Injectable()
export class AppointmentsService {
  private readonly logger = new Logger(AppointmentsService.name);
  private readonly memoryAppointments = new Map<string, AppointmentRecord>();

  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly memory?: ClinicMemoryStore,
    @Optional() private readonly numberingService?: NumberingService,
    @Optional() private readonly jobQueue?: JobQueueService,
    @Optional() private readonly eventBus?: EventBusService,
  ) {}

  async createAppointment(tenantId: string, dto: CreateAppointmentDto): Promise<AppointmentRecord> {
    const start = new Date(dto.startTime);
    const duration = dto.durationMinutes || 15;
    const end = new Date(start.getTime() + duration * 60 * 1000);

    if (this.repository) {
      const existing = await this.repository.listAppointments(tenantId, {
        practitionerId: dto.practitionerId,
      });
      const collision = existing.find(
        (a) => a.status !== 'CANCELLED' && start < a.endTime && end > a.startTime,
      );
      if (collision) {
        throw new ConflictException('Doctor is already booked for this requested consultation time slot');
      }
    } else {
      for (const a of (this.memory ? this.memory.appointments : this.memoryAppointments).values()) {
        if (
          a.tenantId === tenantId &&
          a.practitionerId === dto.practitionerId &&
          a.status !== 'CANCELLED' &&
          start < a.endTime &&
          end > a.startTime
        ) {
          throw new ConflictException('Doctor is already booked for this requested consultation time slot');
        }
      }
    }

    let branchId = dto.branchId || 'branch_main';
    if (this.repository) {
      branchId = await this.repository.ensureBranch(tenantId, branchId);
    }

    // Sequential Atomic Identification via Core NumberingService (Enterprise Standard)
    const apptNum = this.numberingService
      ? await this.numberingService.generateNextNumber(tenantId, 'APT')
      : `APT-${Date.now().toString().slice(-6)}`;
    const id = `apt_${crypto.randomBytes(8).toString('hex')}`;

    const record: AppointmentRecord = {
      id,
      tenantId,
      appointmentNumber: apptNum,
      patientId: dto.patientId,
      practitionerId: dto.practitionerId,
      branchId,
      appointmentType: dto.appointmentType || 'CONSULTATION',
      startTime: start,
      endTime: end,
      durationMinutes: duration,
      status: 'SCHEDULED',
      reason: dto.reason?.trim(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.repository) {
      await this.repository.createAppointment(record);
    } else {
      (this.memory ? this.memory.appointments : this.memoryAppointments).set(id, record);
    }

    if (this.jobQueue) {
      this.jobQueue.enqueue(
        'clinic.appointment.reminder',
        {
          tenantId,
          appointmentId: record.id,
          appointmentNumber: record.appointmentNumber,
          patientId: record.patientId,
          practitionerId: record.practitionerId,
          startTime: record.startTime,
        },
        { priority: 1, attempts: 3 },
        'notifications',
      ).catch((err) => this.logger.warn(`[AppointmentsService] Failed to enqueue reminder: ${err.message}`));
    }
    this.eventBus?.publish(
      'clinic.appointment.created',
      {
        appointmentId: record.id,
        appointmentNumber: record.appointmentNumber,
        patientId: record.patientId,
        practitionerId: record.practitionerId,
        branchId: record.branchId,
        startTime: record.startTime.toISOString(),
        status: record.status,
      },
      tenantId,
    ).catch((err) => this.logger.warn(`[AppointmentsService] EventBus publish failed: ${err.message}`));
    this.logger.log(`[AppointmentsService] Created appointment ${record.appointmentNumber} for patient ${record.patientId}`);
    return record;
  }

  async getAppointment(tenantId: string, id: string): Promise<AppointmentRecord> {
    const appt = this.repository
      ? await this.repository.findAppointmentById(tenantId, id)
      : (this.memory ? this.memory.appointments : this.memoryAppointments).get(id);

    if (!appt || appt.tenantId !== tenantId) {
      throw new NotFoundException(`Appointment '${id}' not found`);
    }

    const user = RequestContext.getUser();
    if (user && !hasClinicStaffAccess(user, ['clinic:appointments:read'])) {
      const ownPatientId = await resolveOwnPatientRecordId(user, tenantId, this.repository);
      if (appt.patientId !== ownPatientId) {
        throw new ForbiddenException('Access denied: patients may only view their own appointments');
      }
    }

    return appt;
  }

  async updateAppointment(
    tenantId: string,
    id: string,
    dto: UpdateAppointmentDto,
  ): Promise<AppointmentRecord> {
    const existing = await this.getAppointment(tenantId, id);
    const practitionerId = dto.practitionerId ?? existing.practitionerId;
    const duration = dto.durationMinutes ?? existing.durationMinutes;
    const start = dto.startTime ? new Date(dto.startTime) : existing.startTime;
    const end = new Date(start.getTime() + duration * 60 * 1000);

    if (dto.startTime || dto.durationMinutes || dto.practitionerId) {
      const candidates = await this.listAppointments(tenantId, { practitionerId });
      const collision = candidates.find(
        (a) => a.id !== id && a.status !== 'CANCELLED' && start < a.endTime && end > a.startTime,
      );
      if (collision) {
        throw new ConflictException('Doctor is already booked for this requested consultation time slot');
      }
    }

    const updated: AppointmentRecord = {
      ...existing,
      practitionerId,
      branchId: dto.branchId ?? existing.branchId,
      appointmentType: dto.appointmentType ?? existing.appointmentType,
      startTime: start,
      endTime: end,
      durationMinutes: duration,
      status: dto.status ?? existing.status,
      reason: dto.reason !== undefined ? dto.reason.trim() : existing.reason,
      notes: dto.notes !== undefined ? dto.notes.trim() : existing.notes,
      updatedAt: new Date(),
    };

    const saved = this.repository
      ? await this.repository.updateAppointment(tenantId, id, updated)
      : (() => {
          (this.memory ? this.memory.appointments : this.memoryAppointments).set(id, updated);
          return updated;
        })();

    this.eventBus?.publish(
      'clinic.appointment.rescheduled',
      {
        appointmentId: saved.id,
        appointmentNumber: saved.appointmentNumber,
        patientId: saved.patientId,
        practitionerId: saved.practitionerId,
        branchId: saved.branchId,
        startTime: saved.startTime instanceof Date ? saved.startTime.toISOString() : String(saved.startTime),
        status: saved.status,
      },
      tenantId,
    ).catch((err) => this.logger.warn(`[AppointmentsService] Update event error: ${err.message}`));

    return saved;
  }

  async cancelAppointment(tenantId: string, id: string, reason: string): Promise<boolean> {
    const existing = await this.getAppointment(tenantId, id).catch(() => null);
    let ok = false;
    if (this.repository) {
      ok = await this.repository.updateAppointmentStatus(tenantId, id, 'CANCELLED', reason);
    } else {
      const appt = (this.memory ? this.memory.appointments : this.memoryAppointments).get(id);
      if (!appt || appt.tenantId !== tenantId) {
        throw new NotFoundException(`Appointment '${id}' not found`);
      }
      appt.status = 'CANCELLED';
      appt.cancellationReason = reason;
      appt.updatedAt = new Date();
      ok = true;
    }

    if (ok) {
      this.eventBus?.publish(
        'clinic.appointment.cancelled',
        {
          appointmentId: id,
          appointmentNumber: existing?.appointmentNumber,
          patientId: existing?.patientId,
          practitionerId: existing?.practitionerId,
          branchId: existing?.branchId,
          status: 'CANCELLED',
        },
        tenantId,
      ).catch((err) => this.logger.warn(`[AppointmentsService] Cancel event error: ${err.message}`));
    }
    return ok;
  }

  async listAppointments(
    tenantId: string,
    filter: { patientId?: string; practitionerId?: string; date?: string },
  ): Promise<AppointmentRecord[]> {
    const effectiveFilter = { ...filter };
    const user = RequestContext.getUser();
    if (user && !hasClinicStaffAccess(user, ['clinic:appointments:read'])) {
      const ownPatientId = await resolveOwnPatientRecordId(user, tenantId, this.repository);
      if (effectiveFilter.patientId && effectiveFilter.patientId !== ownPatientId) {
        throw new ForbiddenException('Access denied: patients may only query their own appointments');
      }
      effectiveFilter.patientId = ownPatientId;
    }

    if (this.repository) {
      return this.repository.listAppointments(tenantId, effectiveFilter);
    }
    return Array.from((this.memory ? this.memory.appointments : this.memoryAppointments).values()).filter((a) => {
      if (a.tenantId !== tenantId) return false;
      if (effectiveFilter.patientId && a.patientId !== effectiveFilter.patientId) return false;
      if (effectiveFilter.practitionerId && a.practitionerId !== effectiveFilter.practitionerId) return false;
      return true;
    });
  }
}
