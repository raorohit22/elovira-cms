/**
 * @fileoverview Unit Tests for Saved Table Views & Filter Presets Authorization and CRUD
 */

import { ForbiddenException, NotFoundException } from '@nestjs/common';
import type { AuthenticatedUser } from '../../common/types/auth.types';
import { PreferencesRepository, sanitizeViewState } from './repositories/preferences.repository';
import { PreferencesService } from './preferences.service';

const doctorUser: AuthenticatedUser = {
  id: 'usr_doc_1',
  email: 'dr.smith@elovira.dev',
  tenantId: 'tenant_clinic_a',
  roles: ['role_doctor'],
  permissions: ['clinic:patients:read', 'clinic:encounters:*'],
  isSuperAdmin: false,
};

const nurseUser: AuthenticatedUser = {
  id: 'usr_nurse_1',
  email: 'nurse.sarah@elovira.dev',
  tenantId: 'tenant_clinic_a',
  roles: ['role_nurse'],
  permissions: ['clinic:patients:read'],
  isSuperAdmin: false,
};

const adminUser: AuthenticatedUser = {
  id: 'usr_org_admin',
  email: 'orgadmin@elovira.dev',
  tenantId: 'tenant_clinic_a',
  roles: ['role_org_admin'],
  permissions: ['settings:*', 'branding:write'],
  isSuperAdmin: false,
};

describe('PreferencesService (Saved Table Views & Filter Presets)', () => {
  let repo: PreferencesRepository;
  let service: PreferencesService;

  beforeEach(() => {
    repo = new PreferencesRepository();
    service = new PreferencesService(repo);
  });

  it('strips prototype-pollution keys during state sanitization', () => {
    const raw = JSON.parse('{"pageSize":25,"__proto__":{"polluted":true},"nested":{"constructor":{"x":1},"status":"ACTIVE"}}');
    const clean = sanitizeViewState(raw);
    expect(clean.pageSize).toBe(25);
    expect((clean as Record<string, unknown>).polluted).toBeUndefined();
    expect(Object.prototype.hasOwnProperty.call(clean, '__proto__')).toBe(false);
    expect((clean as Record<string, Record<string, unknown>>).nested).toEqual({ status: 'ACTIVE' });
  });

  it('creates, isolates personal views across users, and clears previous defaults safely', async () => {
    const first = await service.createOrReplaceView(doctorUser, {
      moduleKey: 'clinic.patients',
      name: 'My OPD List',
      state: { pageSize: 25, columnOrder: ['mrn', 'fullName'] },
      isDefault: true,
    });
    const second = await service.createOrReplaceView(doctorUser, {
      moduleKey: 'clinic.patients',
      name: 'Chronic Followups',
      state: { pageSize: 50 },
      isDefault: true,
    });

    const docViews = await service.listViews(doctorUser, { moduleKey: 'clinic.patients' });
    expect(docViews).toHaveLength(2);
    expect(docViews.find((v) => v.id === first.id)?.isDefault).toBe(false);
    expect(docViews.find((v) => v.id === second.id)?.isDefault).toBe(true);

    // Nurse in same tenant cannot see or modify doctor's personal view
    const nurseViews = await service.listViews(nurseUser, { moduleKey: 'clinic.patients' });
    expect(nurseViews).toHaveLength(0);
    await expect(
      service.updateView(nurseUser, first.id, { name: 'Hijacked' }),
    ).rejects.toThrow(ForbiddenException);
    await expect(service.deleteView(nurseUser, first.id)).rejects.toThrow(ForbiddenException);
  });

  it('allows org admins to share organization-wide views while blocking non-admins from mutating them', async () => {
    await expect(
      service.createOrReplaceView(doctorUser, {
        moduleKey: 'clinic.patients',
        scope: 'organization',
        name: 'Clinic Default Queue',
        state: { pageSize: 25 },
      }),
    ).rejects.toThrow(ForbiddenException);

    const shared = await service.createOrReplaceView(adminUser, {
      moduleKey: 'clinic.patients',
      scope: 'organization',
      name: 'Clinic Shared Registry',
      state: { pageSize: 50, sorting: [{ id: 'createdAt', desc: true }] },
    });

    // Nurse in same tenant sees the org-shared view, cannot delete it
    const nurseViews = await service.listViews(nurseUser, { moduleKey: 'clinic.patients' });
    expect(nurseViews).toHaveLength(1);
    expect(nurseViews[0].name).toBe('Clinic Shared Registry');
    await expect(service.deleteView(nurseUser, shared.id)).rejects.toThrow(ForbiddenException);

    await service.deleteView(adminUser, shared.id);
    await expect(service.deleteView(adminUser, shared.id)).rejects.toThrow(NotFoundException);
  });
});
