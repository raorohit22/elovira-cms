import { Injectable, NotFoundException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import type { PatientMedicalHistoryResponse } from '@elovira/contracts';
import { ClinicMemoryStore } from '../../shared/clinic-memory.store';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { MedicalHistoryRepository } from '../../repositories/medical-history.repository';
import { AllergyRecord, MedicalHistoryRecord } from '../../clinic.types';
import {
  CreateAllergyDto,
  UpdateAllergyStatusDto,
  UpsertMedicalHistoryDto,
} from '../../dtos/clinic.dtos';

@Injectable()
export class MedicalHistoryService {
  private readonly memoryHistories = new Map<string, MedicalHistoryRecord>();
  private readonly memoryAllergies = new Map<string, AllergyRecord[]>();

  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly historyRepo?: MedicalHistoryRepository,
    @Optional() private readonly memory?: ClinicMemoryStore,
  ) {}

  async getHistory(tenantId: string, patientId: string): Promise<PatientMedicalHistoryResponse> {
    if (this.historyRepo) {
      const [history, allergies] = await Promise.all([
        this.historyRepo.getHistory(tenantId, patientId),
        this.historyRepo.listAllergies(tenantId, patientId),
      ]);
      return {
        patientId,
        history: history
          ? {
              id: history.id,
              patientId: history.patientId,
              pastMedical: history.pastMedical,
              pastSurgical: history.pastSurgical,
              familyHistory: history.familyHistory,
              socialHistory: history.socialHistory,
              smokingStatus: history.smokingStatus,
              alcoholUse: history.alcoholUse,
              chronicConditions: history.chronicConditions,
              updatedAt: history.updatedAt.toISOString(),
            }
          : null,
        allergies: allergies.map((a) => ({
          id: a.id,
          patientId: a.patientId,
          allergen: a.allergen,
          allergenType: a.allergenType,
          severity: a.severity,
          reaction: a.reaction,
          diagnosedDate: a.diagnosedDate,
          status: a.status,
          createdAt: a.createdAt.toISOString(),
        })),
      };
    }

    const key = `${tenantId}:${patientId}`;
    const mh = this.memoryHistories.get(key) ?? null;
    const al = this.memoryAllergies.get(key) ?? [];
    return {
      patientId,
      history: mh
        ? {
            id: mh.id,
            patientId: mh.patientId,
            pastMedical: mh.pastMedical,
            pastSurgical: mh.pastSurgical,
            familyHistory: mh.familyHistory,
            socialHistory: mh.socialHistory,
            smokingStatus: mh.smokingStatus,
            alcoholUse: mh.alcoholUse,
            chronicConditions: mh.chronicConditions,
            updatedAt: mh.updatedAt.toISOString(),
          }
        : null,
      allergies: al.map((a) => ({
        id: a.id,
        patientId: a.patientId,
        allergen: a.allergen,
        allergenType: a.allergenType,
        severity: a.severity,
        reaction: a.reaction,
        diagnosedDate: a.diagnosedDate,
        status: a.status,
        createdAt: a.createdAt.toISOString(),
      })),
    };
  }

  async upsertHistory(
    tenantId: string,
    patientId: string,
    dto: UpsertMedicalHistoryDto,
  ): Promise<MedicalHistoryRecord> {
    if (this.repository) {
      const patient = await this.repository.findById(patientId, tenantId);
      if (!patient) throw new NotFoundException(`Patient '${patientId}' not found`);
    } else if (this.memory && !this.memory.patients.has(patientId)) {
      throw new NotFoundException(`Patient '${patientId}' not found`);
    }

    if (this.historyRepo) {
      return this.historyRepo.upsertHistory(tenantId, patientId, dto);
    }
    const key = `${tenantId}:${patientId}`;
    const prev = this.memoryHistories.get(key);
    const next: MedicalHistoryRecord = {
      id: prev?.id || `mh_${crypto.randomBytes(6).toString('hex')}`,
      tenantId,
      patientId,
      ...prev,
      ...dto,
      createdAt: prev?.createdAt || new Date(),
      updatedAt: new Date(),
    };
    this.memoryHistories.set(key, next);
    return next;
  }

  async addAllergy(tenantId: string, patientId: string, dto: CreateAllergyDto): Promise<AllergyRecord> {
    if (this.historyRepo) {
      return this.historyRepo.addAllergy(tenantId, patientId, dto);
    }
    const key = `${tenantId}:${patientId}`;
    const rec: AllergyRecord = {
      id: `alg_${crypto.randomBytes(6).toString('hex')}`,
      tenantId,
      patientId,
      allergen: dto.allergen.trim(),
      allergenType: dto.allergenType || 'DRUG',
      severity: dto.severity || 'MODERATE',
      reaction: dto.reaction.trim(),
      diagnosedDate: dto.diagnosedDate,
      status: 'ACTIVE',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const existing = this.memoryAllergies.get(key) ?? [];
    this.memoryAllergies.set(key, [rec, ...existing]);
    return rec;
  }

  async updateAllergyStatus(
    tenantId: string,
    patientId: string,
    allergyId: string,
    dto: UpdateAllergyStatusDto,
  ): Promise<{ success: boolean }> {
    if (this.historyRepo) {
      const ok = await this.historyRepo.updateAllergyStatus(tenantId, patientId, allergyId, dto.status);
      if (!ok) throw new NotFoundException(`Allergy '${allergyId}' not found`);
      return { success: true };
    }
    const list = this.memoryAllergies.get(`${tenantId}:${patientId}`) ?? [];
    const target = list.find((a) => a.id === allergyId);
    if (!target) throw new NotFoundException(`Allergy '${allergyId}' not found`);
    target.status = dto.status;
    target.updatedAt = new Date();
    return { success: true };
  }
}
