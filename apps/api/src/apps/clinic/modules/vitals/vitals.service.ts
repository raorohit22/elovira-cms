import { ClinicMemoryStore } from '../../shared/clinic-memory.store';
import { Injectable, BadRequestException, Optional, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { ObservationRecord } from '../../clinic.types';
import { RecordVitalsDto } from '../../dtos/clinic.dtos';
import { DatabaseService } from '../../../../infrastructure/database/database.service';
import { EventBusService } from '../../../../modules/events/event-bus.service';

@Injectable()
export class VitalsService {
  private readonly logger = new Logger(VitalsService.name);
  private readonly memoryVitals = new Map<string, ObservationRecord>();

  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly memory?: ClinicMemoryStore,
    @Optional() private readonly dbService?: DatabaseService,
    @Optional() private readonly eventBus?: EventBusService,
  ) {}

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

    const criticalIndicators: string[] = [];
    if (record.bpSystolic && (record.bpSystolic >= 180 || record.bpSystolic <= 80)) criticalIndicators.push('BP Systolic');
    if (record.bpDiastolic && record.bpDiastolic >= 120) criticalIndicators.push('BP Diastolic');
    if (record.spo2Percent && record.spo2Percent < 90) criticalIndicators.push('SpO2');
    if (record.pulseRate && (record.pulseRate >= 130 || record.pulseRate <= 40)) criticalIndicators.push('Pulse');
    if (record.temperatureCelsius && record.temperatureCelsius >= 39.5) criticalIndicators.push('Temperature');

    if (criticalIndicators.length > 0) {
      const alertId = `calrt_${crypto.randomBytes(6).toString('hex')}`;
      if (this.dbService?.getPool?.()) {
        await this.dbService.query(
          `INSERT INTO his_critical_alerts (
             id, tenant_id, title, message, severity, category, target_roles,
             patient_id, patient_name, mrn, location, is_acknowledged, created_at, updated_at
           ) VALUES ($1,$2,$3,$4,'CRITICAL','CLINICAL','["role_doctor","role_nurse"]'::jsonb,$5,$6,$7,'Triage / Vitals',false,NOW(),NOW())`,
          [
            alertId,
            tenantId,
            `Critical Vitals Threshold (${criticalIndicators.join(', ')})`,
            `Critical vitals threshold flagged for patient ${patientId}.`,
            patientId,
            patientId,
            patientId,
          ],
          tenantId,
        ).catch(() => undefined);
      }
      this.eventBus?.publish(
        'clinic.vitals.critical',
        {
          alertId,
          observationId: record.id,
          patientId,
          patientRef: patientId,
          encounterId,
          indicators: criticalIndicators,
        },
        tenantId,
      ).catch(() => undefined);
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
