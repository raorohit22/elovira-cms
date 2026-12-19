/**
 * @fileoverview Branding Service Unit Tests
 */

import { BrandingService } from './branding.service';

describe('BrandingService (Module 21)', () => {
  let service: BrandingService;
  const tenantA = 'tenant_brand_a';

  beforeEach(() => {
    service = new BrandingService();
  });

  it('should initialize with standard corporate defaults', async () => {
    const config = await service.getBranding(tenantA);
    expect(config.tenantId).toBe(tenantA);
    expect(config.theme.primaryColor).toBe('#2563eb');
    expect(config.assets.appTitle).toBe('Enterprise Core Platform');
  });

  it('should update theme colors and synthesize CSS variables', async () => {
    await service.updateTheme(tenantA, {
      primaryColor: '#10b981',
      secondaryColor: '#1f2937',
      accentColor: '#8b5cf6',
    });

    const css = await service.generateCssVariables(tenantA);
    expect(css).toContain('--color-primary: #10b981;');
    expect(css).toContain('--color-secondary: #1f2937;');
    expect(css).toContain('--color-accent: #8b5cf6;');
  });

  it('should persist and reset organization default appearance preferences', async () => {
    const updated = await service.updateTheme(tenantA, {
      primaryColor: '#2e37a4',
      secondaryColor: '#00d3c7',
      defaultThemeMode: 'system',
      defaultLayoutMode: 'mini',
      defaultDensity: 'compact',
      defaultBorderRadius: 'rounded',
      enforceOrgPalette: true,
    });
    expect(updated.theme.defaultThemeMode).toBe('system');
    expect(updated.theme.defaultLayoutMode).toBe('mini');
    expect(updated.theme.defaultDensity).toBe('compact');
    expect(updated.theme.defaultBorderRadius).toBe('rounded');
    expect(updated.theme.enforceOrgPalette).toBe(true);

    const reset = await service.resetToDefault(tenantA);
    expect(reset.theme.defaultThemeMode).toBeUndefined();
    expect(reset.theme.enforceOrgPalette).toBeUndefined();
  });

  it('should update assets and allow resetting to defaults', async () => {
    await service.updateAssets(tenantA, {
      appTitle: 'Custom Portal',
      logoUrl: 'https://cdn.example.com/logo.svg',
    });

    let config = await service.getBranding(tenantA);
    expect(config.assets.appTitle).toBe('Custom Portal');
    expect(config.assets.logoUrl).toBe('https://cdn.example.com/logo.svg');

    await service.resetToDefault(tenantA);
    config = await service.getBranding(tenantA);
    expect(config.assets.appTitle).toBe('Enterprise Core Platform');
    expect(config.assets.logoUrl).toBeUndefined();
  });
});
