/**
 * @fileoverview Centralized Enterprise MDM Service & Exchange Tests
 */

import { BadRequestException, ConflictException, ForbiddenException } from '@nestjs/common';
import type { AuthenticatedUser } from '../../common/types/auth.types';
import { ReferenceDataService } from '../reference-data/reference-data.service';
import { MastersExchangeService } from './masters-exchange.service';
import { MASTER_REGISTRY_DEFINITIONS } from './masters.registry';
import { MastersService } from './masters.service';
import { MastersCountsAndGuardsRepository } from './providers/masters-counts-and-guards.repository';

describe('MastersService & MastersExchangeService (Enterprise MDM Center)', () => {
  let refDataService: ReferenceDataService;
  let guardsRepo: MastersCountsAndGuardsRepository;
  let mastersService: MastersService;
  let exchangeService: MastersExchangeService;

  const superAdmin: AuthenticatedUser = {
    id: 'usr_super',
    email: 'admin@elovira.dev',
    tenantId: 'system',
    roles: ['role_superadmin'],
    permissions: ['*'],
    isSuperAdmin: true,
  };

  const limitedDoctor: AuthenticatedUser = {
    id: 'usr_doc',
    email: 'doctor@elovira.dev',
    tenantId: 'tenant_clinic_1',
    roles: ['role_doctor'],
    permissions: ['clinic:terminology:read', 'clinic:encounters:read', 'clinic:lab:read'],
    isSuperAdmin: false,
  };

  beforeEach(() => {
    refDataService = new ReferenceDataService();
    guardsRepo = new MastersCountsAndGuardsRepository();
    mastersService = new MastersService(refDataService, guardsRepo);
    exchangeService = new MastersExchangeService(refDataService);
  });

  it('filters registry categories strictly by user permissions and strips empty groups', async () => {
    const adminReg = await mastersService.getRegistryForUser('system', superAdmin);
    expect(adminReg.categories.length).toBe(7);
    expect(adminReg.totalMasters).toBeGreaterThanOrEqual(25);

    const docReg = await mastersService.getRegistryForUser('tenant_clinic_1', limitedDoctor);
    const flatKeys = docReg.categories.flatMap((c) => c.items.map((i) => i.key));
    expect(flatKeys).toContain('diagnoses');
    expect(flatKeys).toContain('lab-tests');
    expect(flatKeys).not.toContain('payment-methods');
    expect(flatKeys).not.toContain('expense-categories');
    expect(flatKeys).not.toContain('countries');
    expect(docReg.categories.some((c) => c.category === 'financial')).toBe(false);
    expect(docReg.categories.some((c) => c.category === 'geographic')).toBe(false);
  });

  it('enforces per-master RBAC on sensitive operations', () => {
    const entry = mastersService.resolveEntry('payment-methods');
    expect(() =>
      exchangeService.assertEntryPermission(entry, entry.permissions.create, limitedDoctor),
    ).toThrow(ForbiddenException);
  });

  it('blocks bulk status transitions on guarded domain masters while allowing safe reference lookups', async () => {
    const protectedEntry = mastersService.resolveEntry('payment-methods');
    await expect(
      exchangeService.bulkSetStatus('system', protectedEntry, { idsOrCodes: ['pm_1'], status: 'Inactive' }, 'usr_super'),
    ).rejects.toThrow(BadRequestException);

    await refDataService.upsertItem('system', 'BLOOD_GROUPS', { code: 'O_POS', label: 'O+', isGlobalShared: true });
    await refDataService.upsertItem('system', 'BLOOD_GROUPS', { code: 'A_POS', label: 'A+', isGlobalShared: true });

    const safeEntry = mastersService.resolveEntry('blood-groups');
    const result = await exchangeService.bulkSetStatus(
      'system',
      safeEntry,
      { idsOrCodes: ['O_POS', 'A_POS'], status: 'Inactive' },
      'usr_super',
    );
    expect(result.updatedCount).toBe(2);
    const refreshed = await mastersService.listLookup('system', 'blood-groups');
    expect(refreshed.every((i) => i.status === 'Inactive' && !i.isActive)).toBe(true);
  });

  it('validates CSV imports in dry-run mode, flags duplicates, and persists clean rows on commit', async () => {
    const entry = mastersService.resolveEntry('symptoms');
    const csvWithErrors = [
      'code,label,description,sortOrder,status',
      'FEVER,Fever / High Temp,Pyrexia,1,Active',
      'FEVER,Duplicate Code Row,Dup,2,Active',
      ',Missing Code,Invalid,3,Active',
    ].join('\n');

    const dryRun = await exchangeService.importMasterCsv('tenant_clinic_1', entry, csvWithErrors, true, 'usr_doc');
    expect(dryRun.dryRun).toBe(true);
    expect(dryRun.validRows).toBe(1);
    expect(dryRun.errors).toHaveLength(2);
    expect(dryRun.importedCount).toBe(0);

    const committed = await exchangeService.importMasterCsv('tenant_clinic_1', entry, csvWithErrors, false, 'usr_doc');
    expect(committed.importedCount).toBe(1);
    const rows = await mastersService.listLookup('tenant_clinic_1', 'symptoms');
    expect(rows.some((r) => r.code === 'FEVER')).toBe(true);
  });

  it('checks referential usage guards before deleting lookup codes', async () => {
    await refDataService.upsertItem('tenant_clinic_1', 'DOSAGE_FORMS', { code: 'TABLET', label: 'Tablet' });
    jest
      .spyOn(guardsRepo, 'assertLookupNotReferenced')
      .mockRejectedValueOnce(new ConflictException('Dosage form referenced by active medicine'));

    await expect(mastersService.deleteLookup('tenant_clinic_1', 'dosage-forms', 'TABLET')).rejects.toThrow(
      ConflictException,
    );
  });

  it('standardizes all master registry routes under canonical /masters/<category>/<slug> URLs', () => {
    expect(MASTER_REGISTRY_DEFINITIONS.length).toBeGreaterThanOrEqual(37);
    for (const def of MASTER_REGISTRY_DEFINITIONS) {
      expect(def.route.startsWith('/masters/')).toBe(true);
      const expectedCategorySlug = def.category === 'medical-catalog' ? 'medical' : def.category;
      expect(def.route.startsWith(`/masters/${expectedCategorySlug}/`)).toBe(true);
    }
  });
});
