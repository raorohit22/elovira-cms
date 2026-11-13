import { ClinicMemoryStore } from '../../shared/clinic-memory.store';
import { Injectable, BadRequestException, Optional, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { DiagnosisRecord } from '../../clinic.types';
import { AddDiagnosisDto } from '../../dtos/clinic.dtos';
import { ReferenceDataService } from '../../../../modules/reference-data/reference-data.service';

@Injectable()
export class DiagnosesService {
  private readonly logger = new Logger(DiagnosesService.name);
  private readonly memoryDiagnoses = new Map<string, DiagnosisRecord>();

  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly memory?: ClinicMemoryStore,
    @Optional() private readonly refDataService?: ReferenceDataService,
  ) {}

  async addDiagnosis(tenantId: string, encounterId: string, dto: AddDiagnosisDto): Promise<DiagnosisRecord> {
    if (this.repository) {
      const enc = await this.repository.findEncounterById(tenantId, encounterId);
      if (enc?.status === 'FINALIZED') {
        throw new BadRequestException('Cannot add diagnosis to a finalized encounter');
      }
    } else if (this.memory) {
      const enc = this.memory.encounters.get(encounterId);
      if (enc?.status === 'FINALIZED') {
        throw new BadRequestException('Cannot add diagnosis to a finalized encounter');
      }
    }

    let patientId = 'patient_unknown';
    if (this.repository) {
      const enc = await this.repository.findEncounterById(tenantId, encounterId);
      if (enc) patientId = enc.patientId;
    }
    const id = `dx_${crypto.randomBytes(8).toString('hex')}`;
    const record: DiagnosisRecord = {
      id,
      tenantId,
      patientId,
      encounterId,
      icd10Code: dto.icd10Code.trim(),
      diagnosisName: dto.diagnosisName.trim(),
      ranking: (dto.ranking || 'PRIMARY') as any,
      certainty: (dto.certainty || 'CONFIRMED') as any,
      notes: dto.notes?.trim(),
      createdAt: new Date(),
    };

    if (this.repository) {
      await this.repository.addDiagnosis(record);
    } else {
      (this.memory ? this.memory.diagnoses : this.memoryDiagnoses).set(id, record);
    }

    this.logger.log(`[DiagnosesService] Attached diagnosis ${record.icd10Code} to encounter ${encounterId}`);
    return record;
  }

  async listDiagnoses(tenantId: string, encounterId: string): Promise<DiagnosisRecord[]> {
    if (this.repository) {
      return this.repository.listDiagnosesForEncounter(tenantId, encounterId);
    }
    return Array.from((this.memory ? this.memory.diagnoses : this.memoryDiagnoses).values()).filter((d) => d.tenantId === tenantId && d.encounterId === encounterId);
  }
}
