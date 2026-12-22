/**
 * @fileoverview Patient Portal & Multi-Branch White-Label Branding Test
 * @module apps/clinic/modules/portal/portal.branding.spec
 * @description
 * Verifies dynamic white-label theme token application, CSS variable generation,
 * and branch identity customization using core platform BrandingService.
 */

import { Test, TestingModule } from '@nestjs/testing';
import { BrandingService } from '../../../../modules/branding/branding.service';
import { PortalService } from './portal.service';
import { BranchesService } from '../branches/branches.service';

describe('Clinic White-Label Branding & Portal Customization', () => {
  let brandingService: BrandingService;
  let portalService: PortalService;
  let branchesService: BranchesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BrandingService, PortalService, BranchesService],
    }).compile();

    brandingService = module.get<BrandingService>(BrandingService);
    portalService = module.get<PortalService>(PortalService);
    branchesService = module.get<BranchesService>(BranchesService);
  });

  it('should deliver white-label theme tokens and dynamic CSS variables to patient portal', async () => {
    const tenantId = 'tenant_clinic_brand_1';

    const css = await portalService.getPortalCss(tenantId);
    expect(css).toContain(':root');
    expect(css).toContain('--color-primary');

    const summary = await portalService.getPatientPortalSummary(tenantId, 'pat_001');
    expect(summary.branding).toBeDefined();
    expect(summary.branding.primaryColor).toBe('#2563eb');
    expect(summary.branding.fontFamily).toContain('Plus Jakarta Sans');
  });

  it('should update branch branding and reflect in patient portal summary', async () => {
    const tenantId = 'tenant_clinic_brand_2';

    await branchesService.updateBranchBranding(
      tenantId,
      {
        primaryColor: '#059669',
        secondaryColor: '#1e293b',
        fontFamily: 'Roboto, sans-serif',
      },
      {
        appTitle: 'St. Jude Children Medical Portal',
        logoUrl: 'https://cdn.clinic.org/logos/stjude.png',
      },
    );

    const summary = await portalService.getPatientPortalSummary(tenantId, 'pat_002');
    expect(summary.branding.appTitle).toBe('St. Jude Children Medical Portal');
    expect(summary.branding.logoUrl).toBe('https://cdn.clinic.org/logos/stjude.png');
    expect(summary.branding.primaryColor).toBe('#059669');

    const updatedCss = await portalService.getPortalCss(tenantId);
    expect(updatedCss).toContain('--color-primary: #059669;');
  });

  it('should maintain strict brand isolation between multi-tenant clinics', async () => {
    const clinicA = 'clinic_alpha';
    const clinicB = 'clinic_beta';

    await branchesService.updateBranchBranding(
      clinicA,
      { primaryColor: '#dc2626', secondaryColor: '#450a0a' },
      { appTitle: 'Alpha Heart Clinic' },
    );

    await branchesService.updateBranchBranding(
      clinicB,
      { primaryColor: '#2563eb', secondaryColor: '#1e3a8a' },
      { appTitle: 'Beta Neuro Center' },
    );

    const summaryA = await portalService.getPatientPortalSummary(clinicA, 'p1');
    const summaryB = await portalService.getPatientPortalSummary(clinicB, 'p2');

    expect(summaryA.branding.appTitle).toBe('Alpha Heart Clinic');
    expect(summaryA.branding.primaryColor).toBe('#dc2626');

    expect(summaryB.branding.appTitle).toBe('Beta Neuro Center');
    expect(summaryB.branding.primaryColor).toBe('#2563eb');
  });
});
