import { ClinicMemoryStore } from '../../shared/clinic-memory.store';
import { Injectable, BadRequestException, Optional, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { ObservationRecord } from '../../clinic.types';
import { RecordVitalsDto } from '../../dtos/clinic.dtos';

@Injectable()
export class VitalsService {
  private readonly logger = new Logger(VitalsService.name);
  private readonly memoryVitals = new Map<string, ObservationRecord>();

  constructor(@Optional() private readonly repository?: ClinicRepository, @Optional() private readonly memory?: ClinicMemoryStore) {}

  async recordVitals(
    tenantId: string,
    patientId: string,
    dto: RecordVitalsDto,
    encounterId?: string,
  ): Promise<ObservationRecord> {
    if (dto.bpSystolic && dto.bpDiastolic && dto.bpSystolic <= dto.bpDiastolic) {
      throw new BadRequestException('Systolic blood pressure must be greater than diastolic blood pressure');
    }

    let bmi: number | undefined = undefined;
    if (dto.heightCm && dto.weightKg && dto.heightCm > 0) {
      const heightM = dto.heightCm / 100.0;
      bmi = Math.round((dto.weightKg / (heightM * heightM)) * 100) / 100;
    }

    const id = `obs_${crypto.randomBytes(8).toString('hex')}`;
    const record: ObservationRecord = {
      id,
      tenantId,
      patientId,
      encounterId,
      bpSystolic: dto.bpSystolic,
      bpDiastolic: dto.bpDiastolic,
      pulseRate: dto.pulseRate,
      temperatureCelsius: dto.temperatureCelsius,
      respiratoryRate: dto.respiratoryRate,
      spo2Percent: dto.spo2Percent,
      heightCm: dto.heightCm,
      weightKg: dto.weightKg,
      bmi,
      notes: dto.notes?.trim(),
      recordedAt: new Date(),
      createdAt: new Date(),
    };

    if (this.repository) {
      await this.repository.recordObservations(record);
    } else {
      (this.memory ? this.memory.vitals : this.memoryVitals).set(id, record);
    }

    this.logger.log(`[VitalsService] Recorded vitals for patient ${patientId} (BMI: ${record.bmi})`);
    return record;
  }

  async getVitalsHistory(tenantId: string, patientId: string): Promise<ObservationRecord[]> {
    if (this.repository) {
      return this.repository.getObservationsForPatient(tenantId, patientId);
    }
    return Array.from((this.memory ? this.memory.vitals : this.memoryVitals).values()).filter((o) => o.tenantId === tenantId && o.patientId === patientId);
  }
}
