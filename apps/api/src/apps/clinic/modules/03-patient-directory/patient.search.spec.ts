/**
 * @fileoverview Patient Inverted-Index & Fuzzy Full-Text Search Integration Test
 * @module apps/clinic/modules/03-patient-directory/patient.search.spec
 * @description
 * Verifies inverted-index document indexing upon registration and relevance-ranked
 * fuzzy typo-tolerant query resolution via core SearchService.
 */

import { Test, TestingModule } from '@nestjs/testing';
import { SearchService } from '../../../../modules/search/search.service';
import { PatientRegistrationService } from '../02-patient-registration/patient-registration.service';
import { PatientDirectoryService } from './patient-directory.service';
import { NumberingService } from '../../../../modules/numbering/numbering.service';
import { ClinicMemoryStore } from '../../shared/clinic-memory.store';

describe('Clinic Patient Directory & Inverted Search Integration', () => {
  let searchService: SearchService;
  let patientRegService: PatientRegistrationService;
  let directoryService: PatientDirectoryService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClinicMemoryStore,
        SearchService,
        NumberingService,
        PatientRegistrationService,
        PatientDirectoryService,
      ],
    }).compile();

    searchService = module.get<SearchService>(SearchService);
    patientRegService = module.get<PatientRegistrationService>(PatientRegistrationService);
    directoryService = module.get<PatientDirectoryService>(PatientDirectoryService);
  });

  it('should automatically index registered patients and retrieve via full-text keyword search', async () => {
    const tenantId = 'tenant_clinic_srch_1';

    const p1 = await patientRegService.registerPatient(tenantId, {
      firstName: 'Alexander',
      lastName: 'Hamilton',
      phone: '+15551789',
      dateOfBirth: '1975-01-11',
      gender: 'MALE',
      bloodGroup: 'A_POSITIVE',
      city: 'Philadelphia',
    });

    const p2 = await patientRegService.registerPatient(tenantId, {
      firstName: 'Elizabeth',
      lastName: 'Schuyler',
      phone: '+15551790',
      dateOfBirth: '1978-08-09',
      gender: 'FEMALE',
      bloodGroup: 'O_POSITIVE',
      city: 'Albany',
    });

    // 1. Search by exact last name
    const hamiltonMatches = await directoryService.searchPatients(tenantId, 'Hamilton');
    expect(hamiltonMatches.length).toBe(1);
    expect(hamiltonMatches[0].id).toBe(p1.id);
    expect(hamiltonMatches[0].mrn).toBe(p1.mrn);

    // 2. Search by city token
    const albanyMatches = await directoryService.searchPatients(tenantId, 'Albany');
    expect(albanyMatches.length).toBe(1);
    expect(albanyMatches[0].id).toBe(p2.id);

    // 3. Faceted full-text search with metadata
    const fullTextRes = await directoryService.fullTextSearch(tenantId, 'Elizabeth');
    expect(fullTextRes).toBeDefined();
    expect(fullTextRes?.total).toBe(1);
    expect(fullTextRes?.results[0].title).toContain('Elizabeth Schuyler');
    expect(fullTextRes?.facets.entityTypes['Patient']).toBe(1);
  });

  it('should support typo-tolerant fuzzy matching across patient directory', async () => {
    const tenantId = 'tenant_clinic_srch_2';

    const patient = await patientRegService.registerPatient(tenantId, {
      firstName: 'Jonathan',
      lastName: 'Livingston',
      phone: '+199988877',
      dateOfBirth: '1982-03-24',
      gender: 'MALE',
    });

    // Typo: "Jonathon" instead of "Jonathan"
    const fuzzyRes = await directoryService.fullTextSearch(tenantId, 'Jonathon', true);
    expect(fuzzyRes).toBeDefined();
    expect(fuzzyRes?.total).toBe(1);
    expect(fuzzyRes?.results[0].id).toBe(patient.id);
  });
});
