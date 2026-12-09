import { ClinicMemoryStore } from '../../shared/clinic-memory.store';
import { Injectable, ConflictException, NotFoundException, Optional, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { AppointmentRecord } from '../../clinic.types';
import { NumberingService } from '../../../../modules/numbering/numbering.service';
import { JobQueueService } from '../../../../modules/jobs/job-queue.service';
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
          startTime: record.startTime,
        },
        { priority: 1, attempts: 3 },
        'notifications',
      ).catch((err) => this.logger.warn(`[AppointmentsService] Failed to enqueue reminder: ${err.message}`));
    }
    this.logger.log(`[AppointmentsService] Created appointment ${record.appointmentNumber} for patient ${record.patientId}`);
    return record;
  }

  async getAppointment(tenantId: string, id: string): Promise<AppointmentRecord> {
    if (this.repository) {
      const appt = await this.repository.findAppointmentById(tenantId, id);
      if (!appt) throw new NotFoundException(`Appointment '${id}' not found`);
      return appt;
    }
    const appt = (this.memory ? this.memory.appointments : this.memoryAppointments).get(id);
    if (!appt || appt.tenantId !== tenantId) {
      throw new NotFoundException(`Appointment '${id}' not found`);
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

    if (this.repository) {
      return this.repository.updateAppointment(tenantId, id, updated);
    }
    (this.memory ? this.memory.appointments : this.memoryAppointments).set(id, updated);
    return updated;
  }

  async cancelAppointment(tenantId: string, id: string, reason: string): Promise<boolean> {
    if (this.repository) {
      return this.repository.updateAppointmentStatus(tenantId, id, 'CANCELLED', reason);
    }
    const appt = (this.memory ? this.memory.appointments : this.memoryAppointments).get(id);
    if (!appt || appt.tenantId !== tenantId) {
      throw new NotFoundException(`Appointment '${id}' not found`);
    }
    appt.status = 'CANCELLED';
    appt.cancellationReason = reason;
    appt.updatedAt = new Date();
    return true;
  }

  async listAppointments(
    tenantId: string,
    filter: { patientId?: string; practitionerId?: string; date?: string },
  ): Promise<AppointmentRecord[]> {
    if (this.repository) {
      return this.repository.listAppointments(tenantId, filter);
    }
    return Array.from((this.memory ? this.memory.appointments : this.memoryAppointments).values()).filter((a) => {
      if (a.tenantId !== tenantId) return false;
      if (filter.patientId && a.patientId !== filter.patientId) return false;
      if (filter.practitionerId && a.practitionerId !== filter.practitionerId) return false;
      return true;
    });
  }
}
