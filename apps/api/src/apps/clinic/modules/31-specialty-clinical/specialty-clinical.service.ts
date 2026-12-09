/**
 * @fileoverview Specialty Clinical Service (Assessments, CDS Insights, Diabetes Care & Medical Camps)
 * @module apps/clinic/modules/31-specialty-clinical/specialty-clinical.service
 */

import { Injectable, NotFoundException, Optional } from '@nestjs/common';
import { SpatialService } from '../../../../modules/primitives/services/spatial.service';
import { AssessmentsRepository } from './assessments.repository';
import { InsightsRepository } from './insights.repository';
import { DiabetesRepository } from './diabetes.repository';
import { CampsRepository } from './camps.repository';
import {
  CreateAmendmentInput,
  CreateAssessmentInput,
  CreateCampScreeningInput,
  CreateDiabetesProfileInput,
  CreateGlycemicLogInput,
  CreateMedicalCampInput,
} from './specialty-clinical.types';

@Injectable()
export class SpecialtyClinicalService {
  constructor(
    private readonly assessmentsRepo: AssessmentsRepository,
    private readonly insightsRepo: InsightsRepository,
    private readonly diabetesRepo: DiabetesRepository,
    private readonly campsRepo: CampsRepository,
    @Optional() private readonly spatialService?: SpatialService,
  ) {}

  listAssessments(tenantId: string, patientId?: string) {
    return this.assessmentsRepo.listAssessments(tenantId, patientId);
  }

  createAssessment(tenantId: string, dto: CreateAssessmentInput) {
    return this.assessmentsRepo.createAssessment(tenantId, dto);
  }

  addAmendment(tenantId: string, assessmentId: string, dto: CreateAmendmentInput) {
    return this.assessmentsRepo.addAmendment(tenantId, assessmentId, dto);
  }

  listInsights(tenantId: string, patientId?: string) {
    return this.insightsRepo.listInsights(tenantId, patientId);
  }

  evaluateInsights(tenantId: string) {
    return this.insightsRepo.evaluateAndSyncInsights(tenantId);
  }

  acknowledgeInsight(
    tenantId: string,
    id: string,
    actorId: string,
    overrideReason?: string,
    status?: 'ACKNOWLEDGED' | 'OVERRIDDEN',
  ) {
    return this.insightsRepo.acknowledgeInsight(tenantId, id, actorId, overrideReason, status);
  }

  listDiabetesProfiles(tenantId: string, patientId?: string) {
    return this.diabetesRepo.listDiabetesProfiles(tenantId, patientId);
  }

  createDiabetesProfile(tenantId: string, dto: CreateDiabetesProfileInput) {
    return this.diabetesRepo.createDiabetesProfile(tenantId, dto);
  }

  updateDiabetesProfile(
    tenantId: string,
    id: string,
    patch: Partial<CreateDiabetesProfileInput> & { status?: string },
  ) {
    return this.diabetesRepo.updateDiabetesProfile(tenantId, id, patch);
  }

  listGlycemicLogs(tenantId: string, patientId?: string) {
    return this.diabetesRepo.listGlycemicLogs(tenantId, patientId);
  }

  createGlycemicLog(tenantId: string, dto: CreateGlycemicLogInput) {
    return this.diabetesRepo.createGlycemicLog(tenantId, dto);
  }

  listCamps(tenantId: string) {
    return this.campsRepo.listCamps(tenantId);
  }

  createCamp(tenantId: string, dto: CreateMedicalCampInput) {
    return this.campsRepo.createCamp(tenantId, dto);
  }

  updateCamp(
    tenantId: string,
    campId: string,
    patch: { status?: string; budgetSpent?: number; concludedNotes?: string },
  ) {
    return this.campsRepo.updateCamp(tenantId, campId, patch);
  }

  listCampScreenings(tenantId: string, campId: string) {
    return this.campsRepo.listCampScreenings(tenantId, campId);
  }

  async createCampScreening(tenantId: string, campId: string, dto: CreateCampScreeningInput) {
    const camp = await this.campsRepo.findCampById(tenantId, campId);
    if (!camp) throw new NotFoundException(`Medical camp '${campId}' not found`);

    let geofenceStatus: { withinPerimeter: boolean; distanceMeters: number } | undefined;
    if (
      this.spatialService &&
      typeof dto.latitude === 'number' &&
      typeof dto.longitude === 'number' &&
      camp.latitude !== null &&
      camp.longitude !== null
    ) {
      const dist = this.spatialService.calculateDistance(
        Number(camp.latitude),
        Number(camp.longitude),
        dto.latitude,
        dto.longitude,
      );
      const distanceMeters = Math.round(dist.distanceKm * 1000);
      geofenceStatus = {
        withinPerimeter: distanceMeters <= (camp.geofence_radius_meters || 500),
        distanceMeters,
      };
    }

    const screening = await this.campsRepo.createCampScreening(tenantId, campId, dto);
    return { ...screening, geofenceStatus };
  }
}
