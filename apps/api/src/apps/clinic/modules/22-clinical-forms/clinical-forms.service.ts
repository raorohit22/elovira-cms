/**
 * @fileoverview Clinical Forms & Intake Questionnaires Service (Module 22)
 * @module apps/clinic/modules/22-clinical-forms/clinical-forms.service
 * @description
 * Manages clinical intake forms, medical questionnaires, and localized translations
 * for multilingual patient intake via LocalizationService.
 */

import { Injectable, Optional } from '@nestjs/common';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { LocalizationService } from '../../../../modules/localization/localization.service';

@Injectable()
export class ClinicalFormsService {
  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly localizationService?: LocalizationService,
  ) {}

  async listDefinitions(tenantId: string): Promise<any[]> {
    return [];
  }

  getLocalizedFormTitle(tenantId: string, formCode: string, localeCode = 'en-US'): string {
    if (!this.localizationService) return formCode;
    return this.localizationService.translate(tenantId, 'clinical_forms', formCode, localeCode);
  }
}
