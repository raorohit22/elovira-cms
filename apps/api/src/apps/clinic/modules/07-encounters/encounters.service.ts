import { ClinicMemoryStore } from '../../shared/clinic-memory.store';
import { Injectable, NotFoundException, ConflictException, Optional, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { EncounterRecord } from '../../clinic.types';
import { NumberingService } from '../../../../modules/numbering/numbering.service';
import { AuditService } from '../../../../modules/audit/audit.service';
import { EventBusService } from '../../../../modules/events/event-bus.service';
import { CreateEncounterDto, UpdateEncounterDto } from '../../dtos/clinic.dtos';

@Injectable()
export class EncountersService {
  private readonly logger = new Logger(EncountersService.name);
  private readonly memoryEncounters = new Map<string, EncounterRecord>();

  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly memory?: ClinicMemoryStore,
    @Optional() private readonly numberingService?: NumberingService,
    @Optional() private readonly auditService?: AuditService,
    @Optional() private readonly eventBus?: EventBusService,
  ) {}

  async startEncounter(tenantId: string, dto: CreateEncounterDto): Promise<EncounterRecord> {
    let branchId = dto.branchId || 'branch_main';
    if (this.repository) {
      branchId = await this.repository.ensureBranch(tenantId, branchId);
    }

    // Sequential Atomic Identification via Core NumberingService (Enterprise Standard)
    const encNum = this.numberingService
      ? await this.numberingService.generateNextNumber(tenantId, 'ENC')
      : `ENC-${Date.now().toString().slice(-6)}`;
    const id = `enc_${crypto.randomBytes(8).toString('hex')}`;

    const record: EncounterRecord = {
      id,
      tenantId,
      encounterNumber: encNum,
      patientId: dto.patientId,
      practitionerId: dto.practitionerId,
      appointmentId: dto.appointmentId,
      branchId,
      encounterType: dto.encounterType || 'CONSULTATION',
      startTime: new Date(),
      chiefComplaint: dto.chiefComplaint.trim(),
      historyOfPresentIllness: dto.historyOfPresentIllness?.trim(),
      examinationNotes: dto.examinationNotes?.trim(),
      assessmentNotes: dto.assessmentNotes?.trim(),
      clinicalPlan: dto.clinicalPlan?.trim(),
      status: 'IN_PROGRESS',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.repository) {
      await this.repository.createEncounter(record);
    } else {
      (this.memory ? this.memory.encounters : this.memoryEncounters).set(id, record);
    }

    if (this.auditService) {
      await this.auditService.log({
        actorId: dto.practitionerId,
        action: 'clinic.encounter.started',
        resource: 'encounter',
        resourceId: record.id,
        explicitTenantId: tenantId,
        details: { encounterNumber: record.encounterNumber, patientId: record.patientId, chiefComplaint: record.chiefComplaint },
      });
    }
    this.logger.log(`[EncountersService] Started encounter ${record.encounterNumber} for patient ${record.patientId}`);
    return record;
  }

  async getEncounter(tenantId: string, id: string): Promise<EncounterRecord> {
    if (this.repository) {
      const enc = await this.repository.findEncounterById(tenantId, id);
      if (!enc) throw new NotFoundException(`Encounter '${id}' not found`);
      return enc;
    }
    const enc = (this.memory ? this.memory.encounters : this.memoryEncounters).get(id);
    if (!enc || enc.tenantId !== tenantId) throw new NotFoundException(`Encounter '${id}' not found`);
    return enc;
  }

  async listEncounters(
    tenantId: string,
    filter?: { patientId?: string; practitionerId?: string; status?: string },
  ): Promise<EncounterRecord[]> {
    if (this.repository) {
      return this.repository.listEncounters(tenantId, filter);
    }
    return Array.from((this.memory ? this.memory.encounters : this.memoryEncounters).values()).filter((enc) => {
      if (enc.tenantId !== tenantId) return false;
      if (filter?.patientId && enc.patientId !== filter.patientId) return false;
      if (filter?.practitionerId && enc.practitionerId !== filter.practitionerId) return false;
      if (filter?.status && enc.status !== filter.status) return false;
      return true;
    });
  }

  async updateEncounter(
    tenantId: string,
    id: string,
    dto: UpdateEncounterDto,
  ): Promise<EncounterRecord> {
    const existing = await this.getEncounter(tenantId, id);
    if (existing.status !== 'IN_PROGRESS') {
      throw new ConflictException(`Encounter '${id}' is locked (${existing.status}) and cannot be edited`);
    }

    const updated: EncounterRecord = {
      ...existing,
      chiefComplaint: dto.chiefComplaint !== undefined ? dto.chiefComplaint.trim() : existing.chiefComplaint,
      historyOfPresentIllness:
        dto.historyOfPresentIllness !== undefined
          ? dto.historyOfPresentIllness.trim()
          : existing.historyOfPresentIllness,
      examinationNotes:
        dto.examinationNotes !== undefined ? dto.examinationNotes.trim() : existing.examinationNotes,
      assessmentNotes:
        dto.assessmentNotes !== undefined ? dto.assessmentNotes.trim() : existing.assessmentNotes,
      clinicalPlan: dto.clinicalPlan !== undefined ? dto.clinicalPlan.trim() : existing.clinicalPlan,
      updatedAt: new Date(),
    };

    if (this.repository) {
      await this.repository.updateEncounter(tenantId, id, updated);
    } else {
      (this.memory ? this.memory.encounters : this.memoryEncounters).set(id, updated);
    }
    return updated;
  }

  async finalizeEncounter(tenantId: string, id: string): Promise<boolean> {
    if (this.repository) {
      const res = await this.repository.finalizeEncounter(tenantId, id);
      if (this.auditService) {
        await this.auditService.log({
          actorId: 'practitioner_system',
          action: 'clinic.encounter.finalized',
          resource: 'encounter',
          resourceId: id,
          explicitTenantId: tenantId,
          beforeState: { status: 'IN_PROGRESS' },
          afterState: { status: 'FINALIZED' },
        });
      }
      if (this.eventBus) {
        this.eventBus.publish('clinic.encounter.finalized', { encounterId: id }, tenantId).catch((err) =>
          this.logger.warn(`Failed to emit encounter finalized event: ${err.message}`),
        );
      }
      return res;
    }
    const enc = await this.getEncounter(tenantId, id);
    enc.status = 'FINALIZED';
    enc.endTime = new Date();
    enc.updatedAt = new Date();
    if (this.auditService) {
      await this.auditService.log({
        actorId: 'practitioner_system',
        action: 'clinic.encounter.finalized',
        resource: 'encounter',
        resourceId: id,
        explicitTenantId: tenantId,
        beforeState: { status: 'IN_PROGRESS' },
        afterState: { status: 'FINALIZED' },
      });
    }
    return true;
  }
}
