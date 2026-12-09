/**
 * @fileoverview Clinic Patient Portal Service (Module 19)
 * @module apps/clinic/modules/19-portal/portal.service
 * @description
 * Aggregates patient-facing summaries, appointments, and prescriptions
 * integrated with tenant white-label branding tokens and multi-locale RTL translations.
 */

import { ForbiddenException, Injectable, NotFoundException, Optional } from '@nestjs/common';
import { RequestContext } from '../../../../common/context/request-context';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { BrandingService } from '../../../../modules/branding/branding.service';
import { TenantBrandConfig } from '../../../../modules/branding/branding.types';
import { LocalizationService } from '../../../../modules/localization/localization.service';

@Injectable()
export class PortalService {
  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly brandingService?: BrandingService,
    @Optional() private readonly localizationService?: LocalizationService,
  ) {}

  async assertPortalAccess(tenantId: string, patientId: string): Promise<string> {
    const user = RequestContext.getUser();
    if (!user) return patientId;

    const isStaffReader = Boolean(
      user.isSuperAdmin
      || user.permissions.includes('*')
      || user.permissions.includes('clinic:*')
      || user.permissions.includes('clinic:patients:*')
      || user.permissions.includes('clinic:patients:read'),
    );
    if (isStaffReader) return patientId;

    const ownPatientId = await this.repository?.findPatientIdByUserId?.(tenantId, user.id);
    if (!ownPatientId) {
      throw new NotFoundException('No linked patient record found for this account');
    }
    if (patientId !== ownPatientId) {
      throw new ForbiddenException('Access denied: patients may only view their own portal summary');
    }
    return ownPatientId;
  }

  async getPortalBranding(tenantId: string): Promise<TenantBrandConfig | null> {
    if (!this.brandingService) return null;
    return this.brandingService.getBranding(tenantId);
  }

  async getPortalCss(tenantId: string): Promise<string> {
    if (!this.brandingService) return ':root { --color-primary: #2563eb; }';
    return this.brandingService.generateCssVariables(tenantId);
  }

  async getPatientPortalSummary(tenantId: string, patientId: string, localeCode = 'en-US'): Promise<any> {
    const authorizedPatientId = await this.assertPortalAccess(tenantId, patientId);
    const branding = this.brandingService ? await this.brandingService.getBranding(tenantId) : null;
    let localeInfo: any = undefined;
    let welcomeGreeting = 'Welcome to your Patient Portal';

    if (this.localizationService) {
      const locales = await this.localizationService.listLocales(tenantId);
      let activeLocale = locales.find((l) => l.code === localeCode);
      if (!activeLocale) {
        const sysLocales = await this.localizationService.listLocales('system');
        activeLocale = sysLocales.find((l) => l.code === localeCode) || locales[0] || sysLocales[0];
      }
      if (activeLocale) {
        localeInfo = {
          code: activeLocale.code,
          isRtl: activeLocale.isRtl,
          currencyCode: activeLocale.currencyCode,
        };
      }
      welcomeGreeting = this.localizationService.translate(
        tenantId,
        'portal',
        'welcome',
        localeCode,
        { patientId: authorizedPatientId },
      );
    }

    return {
      patientId: authorizedPatientId,
      branding: branding
        ? {
            appTitle: branding.assets?.appTitle || 'Clinic Patient Portal',
            logoUrl: branding.assets?.logoUrl,
            primaryColor: branding.theme.primaryColor,
            fontFamily: branding.theme.fontFamily,
          }
        : undefined,
      locale: localeInfo,
      welcomeGreeting,
      activeAppointments: [],
      prescriptions: [],
      labResults: [],
      invoices: [],
    };
  }

  translatePortalKey(
    tenantId: string,
    key: string,
    localeCode: string,
    params?: Record<string, string | number>,
  ): string {
    if (!this.localizationService) return key;
    return this.localizationService.translate(tenantId, 'portal', key, localeCode, params);
  }
}
