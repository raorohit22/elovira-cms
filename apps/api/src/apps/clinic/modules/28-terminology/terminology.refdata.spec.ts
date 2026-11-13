/**
 * @fileoverview Clinical Terminology & Standardized Medical Code Systems Integration Test
 * @module apps/clinic/modules/28-terminology/terminology.refdata.spec
 * @description
 * Verifies standard healthcare code systems (ICD-10-CM, LOINC, RxNorm) master data cataloging
 * and concept mapping via core ReferenceDataService.
 */

import { Test, TestingModule } from '@nestjs/testing';
import { ReferenceDataService } from '../../../../modules/reference-data/reference-data.service';
import { TerminologyService } from './terminology.service';

describe('Clinic Terminology & Core Reference Data Integration', () => {
  let refDataService: ReferenceDataService;
  let terminologyService: TerminologyService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ReferenceDataService, TerminologyService],
    }).compile();

    refDataService = module.get<ReferenceDataService>(ReferenceDataService);
    terminologyService = module.get<TerminologyService>(TerminologyService);
  });

  it('should provision standard code systems (ICD10, LOINC, RXNORM) and register clinical concepts', async () => {
    const tenantId = 'tenant_clinic_term_1';

    // 1. Register an ICD-10 diagnosis concept
    const icdConcept = await terminologyService.registerConcept(
      tenantId,
      'ICD10',
      'E11.9',
      'Type 2 diabetes mellitus without complications',
      { chapter: 'Endocrine, nutritional and metabolic diseases', chronic: true },
    );

    expect(icdConcept).toBeDefined();
    expect(icdConcept?.code).toBe('E11.9');
    expect(icdConcept?.label).toBe('Type 2 diabetes mellitus without complications');

    // 2. Register a LOINC laboratory concept
    const loincConcept = await terminologyService.registerConcept(
      tenantId,
      'LOINC',
      '4548-4',
      'Hemoglobin A1c/Hemoglobin.total in Blood',
      { specimen: 'Blood', method: 'HPLC' },
    );

    expect(loincConcept).toBeDefined();
    expect(loincConcept?.code).toBe('4548-4');

    // 3. Register an RxNorm medication concept
    const rxNormConcept = await terminologyService.registerConcept(
      tenantId,
      'RXNORM',
      '860975',
      'Metformin hydrochloride 500 MG Oral Tablet',
      { doseForm: 'Oral Tablet', strength: '500 mg' },
    );

    expect(rxNormConcept).toBeDefined();
    expect(rxNormConcept?.code).toBe('860975');

    // 4. Retrieve single concept
    const retrieved = await terminologyService.getConcept(tenantId, 'ICD10', 'E11.9');
    expect(retrieved).toBeDefined();
    expect(retrieved?.label).toBe('Type 2 diabetes mellitus without complications');

    // 5. List all concepts in a code system
    const icdList = await terminologyService.listConcepts(tenantId, 'ICD10');
    expect(icdList.length).toBeGreaterThanOrEqual(1);
    expect(icdList[0].code).toBe('E11.9');
  });

  it('should isolate clinical code systems between distinct medical tenants', async () => {
    const tenantA = 'tenant_hospital_a';
    const tenantB = 'tenant_hospital_b';

    await terminologyService.registerConcept(tenantA, 'ICD10', 'I10', 'Essential (primary) hypertension');
    await terminologyService.registerConcept(tenantB, 'ICD10', 'J45.909', 'Unspecified asthma, uncomplicated');

    const listA = await terminologyService.listConcepts(tenantA, 'ICD10');
    const listB = await terminologyService.listConcepts(tenantB, 'ICD10');

    expect(listA.some((c) => c.code === 'I10')).toBe(true);
    expect(listA.some((c) => c.code === 'J45.909')).toBe(false);

    expect(listB.some((c) => c.code === 'J45.909')).toBe(true);
    expect(listB.some((c) => c.code === 'I10')).toBe(false);
  });
});
