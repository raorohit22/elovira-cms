/**
 * @fileoverview Localization Service Unit Tests
 */

import { LocalizationService } from './localization.service';

describe('LocalizationService (Module 20)', () => {
  let service: LocalizationService;
  const tenantA = 'tenant_i18n_a';

  beforeEach(() => {
    service = new LocalizationService();
  });

  it('should register locales with RTL and formatting configs', async () => {
    const arabic = await service.registerLocale(tenantA, {
      code: 'ar-SA',
      name: 'Arabic (Saudi Arabia)',
      isRtl: true,
      currencyCode: 'SAR',
      dateFormat: 'YYYY/MM/DD',
    });

    expect(arabic.code).toBe('ar-SA');
    expect(arabic.isRtl).toBe(true);
    expect(arabic.currencyCode).toBe('SAR');

    const locales = await service.listLocales(tenantA);
    expect(locales.some((l) => l.code === 'ar-SA')).toBe(true);
  });

  it('should upsert translations and interpolate parameters with fallback', async () => {
    await service.registerLocale(tenantA, {
      code: 'es-ES',
      name: 'Spanish',
      currencyCode: 'EUR',
    });

    await service.upsertTranslation(tenantA, {
      namespace: 'auth',
      key: 'welcome_user',
      values: {
        'en-US': 'Welcome, {name}! You have {count} notifications.',
        'es-ES': '¡Bienvenido, {name}! Tienes {count} notificaciones.',
      },
    });

    // Translate English
    const enText = service.translate(tenantA, 'auth', 'welcome_user', 'en-US', {
      name: 'Sarah',
      count: 5,
    });
    expect(enText).toBe('Welcome, Sarah! You have 5 notifications.');

    // Translate Spanish
    const esText = service.translate(tenantA, 'auth', 'welcome_user', 'es-ES', {
      name: 'Carlos',
      count: 2,
    });
    expect(esText).toBe('¡Bienvenido, Carlos! Tienes 2 notificaciones.');

    // Fallback to en-US when requested locale not translated
    const frText = service.translate(tenantA, 'auth', 'welcome_user', 'fr-FR', {
      name: 'Jean',
      count: 1,
    });
    expect(frText).toBe('Welcome, Jean! You have 1 notifications.');
  });

  it('should convert and format multi-currency exchanges deterministically', async () => {
    // Register USD (base 1.0) and EUR (rate 0.92 relative to USD)
    await service.registerCurrency(tenantA, {
      code: 'USD',
      name: 'US Dollar',
      symbol: '$',
      decimalPlaces: 2,
      rateToBase: 1.0,
    });

    await service.registerCurrency(tenantA, {
      code: 'EUR',
      name: 'Euro',
      symbol: '€',
      decimalPlaces: 2,
      rateToBase: 0.92,
    });

    // 100 USD -> EUR
    const eurVal = service.convertCurrency(tenantA, 100, 'USD', 'EUR');
    expect(eurVal).toBe(92);

    // Format EUR
    const formattedEur = service.formatCurrency(tenantA, eurVal, 'EUR');
    expect(formattedEur).toBe('€92.00');

    // 92 EUR -> USD
    const usdVal = service.convertCurrency(tenantA, 92, 'EUR', 'USD');
    expect(usdVal).toBe(100);
  });
});
