/**
 * @fileoverview Multi-Currency Billing & Patient Portal Localization Test
 * @module apps/clinic/modules/16-billing/billing.localization.spec
 * @description
 * Verifies foreign currency conversion on patient invoices, locale monetary formatting,
 * and RTL multilingual translation dictionary resolution via core LocalizationService.
 */

import { Test, TestingModule } from '@nestjs/testing';
import { LocalizationService } from '../../../../modules/localization/localization.service';
import { BillingService } from './billing.service';
import { PortalService } from '../19-portal/portal.service';
import { NumberingService } from '../../../../modules/numbering/numbering.service';
import { ClinicMemoryStore } from '../../shared/clinic-memory.store';

describe('Clinic Multi-Currency & Localization Integration', () => {
  let localizationService: LocalizationService;
  let billingService: BillingService;
  let portalService: PortalService;
  let numberingService: NumberingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClinicMemoryStore,
        LocalizationService,
        NumberingService,
        BillingService,
        PortalService,
      ],
    }).compile();

    localizationService = module.get<LocalizationService>(LocalizationService);
    billingService = module.get<BillingService>(BillingService);
    portalService = module.get<PortalService>(PortalService);
    numberingService = module.get<NumberingService>(NumberingService);
  });

  it('should convert clinic invoice totals across foreign currencies and format amounts', async () => {
    const tenantId = 'tenant_clinic_loc_1';

    // 1. Register currencies with base rates (USD = 1.0, EUR = 0.92, AED = 3.67)
    await localizationService.registerCurrency(tenantId, {
      code: 'USD',
      name: 'US Dollar',
      symbol: '$',
      decimalPlaces: 2,
      rateToBase: 1.0,
    });

    await localizationService.registerCurrency(tenantId, {
      code: 'EUR',
      name: 'Euro',
      symbol: '€',
      decimalPlaces: 2,
      rateToBase: 0.92,
    });

    await localizationService.registerCurrency(tenantId, {
      code: 'AED',
      name: 'UAE Dirham',
      symbol: 'AED',
      decimalPlaces: 2,
      rateToBase: 3.67,
    });

    // 2. Create invoice in USD
    const inv = await billingService.createInvoice(tenantId, {
      patientId: 'pat_intl_01',
      items: [
        {
          itemType: 'CONSULTATION',
          itemCode: 'OPD_SPECIALIST',
          description: 'Executive Health Checkup',
          quantity: 1,
          unitPrice: 1000,
        },
      ],
    });

    // 3. Convert invoice to EUR and AED
    const eurConversion = billingService.convertInvoiceCurrency(tenantId, inv.id, 'EUR', 'USD');
    expect(eurConversion).toBeDefined();
    expect(eurConversion?.originalAmount).toBe(1000);
    expect(eurConversion?.convertedAmount).toBe(920);
    expect(eurConversion?.targetCurrency).toBe('EUR');

    const aedConversion = billingService.convertInvoiceCurrency(tenantId, inv.id, 'AED', 'USD');
    expect(aedConversion).toBeDefined();
    expect(aedConversion?.convertedAmount).toBe(3670);

    // 4. Format currency display
    const formatted = billingService.formatInvoiceAmount(tenantId, 1000, 'USD', 'en-US');
    expect(formatted).toBe('$1000.00');
  });

  it('should resolve localized portal summaries and detect RTL for Arabic locales', async () => {
    const tenantId = 'tenant_clinic_loc_2';

    // 1. Register Arabic locale (RTL: true)
    await localizationService.registerLocale(tenantId, {
      code: 'ar-SA',
      name: 'Arabic (Saudi Arabia)',
      isRtl: true,
      currencyCode: 'SAR',
      dateFormat: 'DD/MM/YYYY',
    });

    // 2. Add translation
    await localizationService.upsertTranslation(tenantId, {
      namespace: 'portal',
      key: 'welcome',
      values: {
        'en-US': 'Welcome to your Patient Portal',
        'ar-SA': 'مرحباً بك في بوابة المرضى',
      },
    });

    // 3. Retrieve Arabic portal summary
    const summaryAr = await portalService.getPatientPortalSummary(tenantId, 'pat_ar_01', 'ar-SA');
    expect(summaryAr.locale).toBeDefined();
    expect(summaryAr.locale.code).toBe('ar-SA');
    expect(summaryAr.locale.isRtl).toBe(true);
    expect(summaryAr.welcomeGreeting).toBe('مرحباً بك في بوابة المرضى');

    // 4. Retrieve English portal summary
    const summaryEn = await portalService.getPatientPortalSummary(tenantId, 'pat_ar_01', 'en-US');
    expect(summaryEn.locale.isRtl).toBe(false);
    expect(summaryEn.welcomeGreeting).toBe('Welcome to your Patient Portal');
  });
});
