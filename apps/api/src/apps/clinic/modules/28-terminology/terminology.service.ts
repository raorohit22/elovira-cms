/**
 * @fileoverview Clinical Terminology, Code Systems & Concept Mapping (Module 28)
 * @module apps/clinic/modules/28-terminology/terminology.service
 * @description
 * Manages standardized clinical medical code systems (ICD-10-CM, LOINC, RxNorm)
 * using the core platform Master Data Management ReferenceDataService engine.
 */

import { Injectable, Optional, Logger } from '@nestjs/common';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { ReferenceDataService } from '../../../../modules/reference-data/reference-data.service';
import { ReferenceItemRecord } from '../../../../modules/reference-data/reference-data.types';

@Injectable()
export class TerminologyService {
  private readonly logger = new Logger(TerminologyService.name);

  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly refDataService?: ReferenceDataService,
  ) {}

  /**
   * Automatically initializes standard healthcare code systems tables in ReferenceDataService.
   */
  async ensureStandardMedicalCodeSystems(tenantId: string): Promise<void> {
    if (!this.refDataService) return;

    try {
      await this.refDataService.createTable(tenantId, {
        code: 'ICD10',
        name: 'International Classification of Diseases, 10th Revision (ICD-10-CM)',
        description: 'Standardized diagnosis and morbidity classification codes',
      });
    } catch (_) {}

    try {
      await this.refDataService.createTable(tenantId, {
        code: 'LOINC',
        name: 'Logical Observation Identifiers Names and Codes (LOINC)',
        description: 'Standard laboratory and clinical diagnostic observation codes',
      });
    } catch (_) {}

    try {
      await this.refDataService.createTable(tenantId, {
        code: 'RXNORM',
        name: 'RxNorm Clinical Drug Terminology',
        description: 'Normalized clinical medication and active ingredient identifiers',
      });
    } catch (_) {}
  }

  /**
   * Registers a clinical concept under a standard code system (e.g. ICD10, LOINC, RXNORM).
   */
  async registerConcept(
    tenantId: string,
    systemCode: 'ICD10' | 'LOINC' | 'RXNORM' | string,
    code: string,
    display: string,
    metadata?: Record<string, unknown>,
  ): Promise<ReferenceItemRecord | null> {
    if (!this.refDataService) return null;
    await this.ensureStandardMedicalCodeSystems(tenantId);

    return this.refDataService.upsertItem(tenantId, systemCode, {
      code,
      label: display,
      metadata: metadata || {},
    });
  }

  /**
   * Retrieves a single clinical concept by code within a code system.
   */
  async getConcept(
    tenantId: string,
    systemCode: string,
    code: string,
  ): Promise<ReferenceItemRecord | undefined> {
    if (!this.refDataService) return undefined;
    const items = await this.refDataService.getItems(tenantId, systemCode);
    return items.find((i) => i.code === code);
  }

  /**
   * Lists standardized concepts within a code system.
   */
  async listConcepts(tenantId: string, systemCode = 'ICD10'): Promise<ReferenceItemRecord[]> {
    if (!this.refDataService) return [];
    await this.ensureStandardMedicalCodeSystems(tenantId);
    return this.refDataService.getItems(tenantId, systemCode);
  }
}
