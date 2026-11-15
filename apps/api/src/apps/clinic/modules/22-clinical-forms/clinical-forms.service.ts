/**
 * @fileoverview Clinical Forms & Intake Questionnaires Service (Module 22)
 * @module apps/clinic/modules/22-clinical-forms/clinical-forms.service
 * @description
 * Manages clinical intake forms, medical questionnaires, and localized translations
 * for multilingual patient intake via LocalizationService.
 */

import { Injectable, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { LocalizationService } from '../../../../modules/localization/localization.service';

export interface SubmitFormDto {
  formDefinitionId: string;
  encounterId?: string;
  patientId: string;
  versionSnapshot?: number;
  answers: Record<string, unknown>;
  submittedBy?: string;
}

@Injectable()
export class ClinicalFormsService {
  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly localizationService?: LocalizationService,
  ) {}

  async listDefinitions(tenantId: string): Promise<any[]> {
    if (this.repository) {
      return this.repository.listFormDefinitions(tenantId);
    }
    return [];
  }

  async listSubmissions(tenantId: string, patientId?: string): Promise<any[]> {
    if (this.repository) {
      return this.repository.listFormSubmissions(tenantId, patientId);
    }
    return [];
  }

  async submitForm(tenantId: string, dto: SubmitFormDto): Promise<any> {
    const id = `sub_${crypto.randomBytes(6).toString('hex')}`;
    if (this.repository) {
      return this.repository.createFormSubmission(tenantId, {
        id,
        formDefinitionId: dto.formDefinitionId,
        encounterId: dto.encounterId,
        patientId: dto.patientId,
        versionSnapshot: dto.versionSnapshot || 1,
        answers: dto.answers,
        submittedBy: dto.submittedBy || dto.patientId,
      });
    }
    return { id, ...dto, createdAt: new Date() };
  }

  getLocalizedFormTitle(tenantId: string, formCode: string, localeCode = 'en-US'): string {
    if (!this.localizationService) return formCode;
    return this.localizationService.translate(tenantId, 'clinical_forms', formCode, localeCode);
  }
}
