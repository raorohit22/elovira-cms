/**
 * @fileoverview Clinic Catalog Master Adapters & Referential Integrity Tests
 */

import { ConflictException } from '@nestjs/common';
import { GeographicRepository } from './geographic.repository';
import { LabTestCatalogRepository } from '../laboratory/lab-test-catalog.repository';
import { TerminologyService } from '../terminology/terminology.service';
import { TariffsService } from '../tariffs/tariffs.service';
import { StaffService } from '../staff/staff.service';

function makeMockDb(resolver: (sql: string, params?: unknown[]) => { rows: any[]; rowCount?: number }) {
  return {
    getPool: () => ({}),
    query: jest.fn(async (sql: string, params?: unknown[]) => resolver(sql, params)),
  };
}

describe('Clinic Catalog Master Adapters & FK/Duplicate Guards', () => {
  it('blocks duplicate countries and tenant deletion of platform-shared or parent countries', async () => {
    const db = makeMockDb((sql) => {
      if (sql.includes('SELECT id FROM cln_countries')) return { rows: [{ id: 'cnt_in' }] };
      if (sql.includes('SELECT code, name, tenant_id FROM cln_countries')) {
        return { rows: [{ code: 'IN', name: 'India', tenant_id: 'system' }] };
      }
      return { rows: [] };
    });
    const repo = new GeographicRepository(db as never);
    await expect(repo.createCountry('tenant_a', { code: 'IN', name: 'India' })).rejects.toThrow(ConflictException);
    await expect(repo.deleteCountry('tenant_a', 'cnt_in')).rejects.toThrow(ConflictException);

    const dbWithChildren = makeMockDb((sql) => {
      if (sql.includes('SELECT code, name, tenant_id FROM cln_countries')) {
        return { rows: [{ code: 'IN', name: 'India', tenant_id: 'tenant_a' }] };
      }
      if (sql.includes('cln_states')) return { rows: [{ cnt: '2' }] };
      return { rows: [] };
    });
    const repoChild = new GeographicRepository(dbWithChildren as never);
    await expect(repoChild.deleteCountry('tenant_a', 'cnt_in')).rejects.toThrow(ConflictException);
  });

  it('blocks deleting lab tests referenced in cln_lab_orders and terminology referenced in cln_diagnoses', async () => {
    const dbLab = makeMockDb((sql) => {
      if (sql.includes('cln_lab_orders')) return { rows: [{ cnt: '3' }] };
      return { rows: [] };
    });
    const labRepo = new LabTestCatalogRepository(dbLab as never);
    await expect(labRepo.deleteLabTest('tenant_a', 'lab_cbc')).rejects.toThrow(ConflictException);

    const dbTerm = makeMockDb((sql) => {
      if (sql.includes('SELECT concept_code')) {
        return { rows: [{ concept_code: 'I10', display_name: 'Essential hypertension', tenant_id: 'tenant_a' }] };
      }
      if (sql.includes('FROM cln_diagnoses')) return { rows: [{ cnt: '4' }] };
      return { rows: [] };
    });
    const termSvc = new TerminologyService(undefined, undefined, dbTerm as never);
    await expect(termSvc.deleteCatalogConcept('tenant_a', 'term_1')).rejects.toThrow(ConflictException);
  });

  it('blocks deleting specializations assigned to active practitioners', async () => {
    const dbSpec = makeMockDb((sql) => {
      if (sql.includes('SELECT name FROM cln_specializations')) return { rows: [{ name: 'Cardiology' }] };
      if (sql.includes('FROM cln_practitioners')) return { rows: [{ cnt: '1' }] };
      return { rows: [] };
    });
    const tariffs = new TariffsService(undefined, undefined, dbSpec as never);
    await expect(tariffs.deleteSpecialization('tenant_a', 'spec_cardio')).rejects.toThrow(ConflictException);
  });

  it('delegates StaffService expense categories to FinancialServiceMastersRepository when DB is ready', async () => {
    const mockFinRepo = {
      isDatabaseAvailable: () => true,
      listExpenseCategories: jest.fn(async () => [{ id: 'cat_1', code: 'PHARMA', name: 'Pharmacy Stock', status: 'Active', isActive: true }]),
      upsertExpenseCategory: jest.fn(async () => ({ id: 'cat_2', code: 'UTILITY', name: 'Utilities', status: 'Active', isActive: true })),
      deleteExpenseCategory: jest.fn(async () => ({ deleted: true, id: 'cat_2' })),
    };
    const staffSvc = new StaffService(undefined, undefined, undefined, undefined, undefined, mockFinRepo as never);
    const list = await staffSvc.listExpenseCategories('tenant_a');
    expect(list).toHaveLength(1);
    expect(list[0].code).toBe('PHARMA');

    await staffSvc.saveExpenseCategory('tenant_a', { name: 'Utilities' });
    expect(mockFinRepo.upsertExpenseCategory).toHaveBeenCalledTimes(1);
    await staffSvc.deleteExpenseCategory('tenant_a', 'cat_2');
    expect(mockFinRepo.deleteExpenseCategory).toHaveBeenCalledWith('tenant_a', 'cat_2');
  });
});
