/**
 * @fileoverview Theme, Branding & White-Labeling Service (Module 21)
 * @module modules/branding/branding.service
 * @description
 * Manages tenant-specific visual branding, custom themes, assets, and dynamic
 * CSS custom properties (variables) generation for complete white-label enterprise portals.
 *
 * @enterprise-standard MNC Multi-Tenant Visual Theming & Brand Isolation Standard
 */

import { Injectable, Logger, Optional } from '@nestjs/common';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { TenantBrandConfig, ThemeTokens, BrandingAssets } from './branding.types';
import { UpdateThemeDto } from './dtos/update-theme.dto';
import { UpdateAssetsDto } from './dtos/update-assets.dto';

const DEFAULT_THEME: ThemeTokens = {
  primaryColor: '#2563eb',
  secondaryColor: '#475569',
  accentColor: '#f59e0b',
  backgroundColor: '#ffffff',
  textColor: '#0f172a',
  borderRadius: '0.375rem',
  fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
};

const DEFAULT_ASSETS: BrandingAssets = {
  appTitle: 'Enterprise Core Platform',
  copyrightNotice: '© 2026 Enterprise Core. All rights reserved.',
};

@Injectable()
export class BrandingService {
  private readonly logger = new Logger(BrandingService.name);

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  // In-memory tenant branding dictionary
  private readonly brandings = new Map<string, TenantBrandConfig>();

  /**
   * Retrieves tenant branding configuration, falling back to corporate defaults if uncustomized.
   *
   * @param tenantId - Calling tenant domain scope.
   */
  async getBranding(tenantId: string): Promise<TenantBrandConfig> {
    const existing = this.brandings.get(tenantId);
    if (existing) {
      return existing;
    }

    const initial: TenantBrandConfig = {
      tenantId,
      theme: { ...DEFAULT_THEME },
      assets: { ...DEFAULT_ASSETS },
      updatedAt: new Date(),
    };

    this.brandings.set(tenantId, initial);
    return initial;
  }

  /**
   * Updates visual design tokens and color scheme for a tenant.
   *
   * @param tenantId - Tenant scope.
   * @param dto - Validated theme tokens and optional custom CSS.
   */
  async updateTheme(tenantId: string, dto: UpdateThemeDto): Promise<TenantBrandConfig> {
    const current = await this.getBranding(tenantId);

    current.theme = {
      primaryColor: dto.primaryColor,
      secondaryColor: dto.secondaryColor,
      accentColor: dto.accentColor || current.theme.accentColor,
      backgroundColor: dto.backgroundColor || current.theme.backgroundColor,
      textColor: dto.textColor || current.theme.textColor,
      borderRadius: dto.borderRadius || current.theme.borderRadius,
      fontFamily: dto.fontFamily || current.theme.fontFamily,
    };

    if (dto.customCss !== undefined) {
      current.customCss = dto.customCss;
    }

    current.updatedAt = new Date();
    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO tenant_brand_configs (id, theme_tokens, branding_assets, custom_css, tenant_id, updated_at)
           VALUES (gen_random_uuid(), $1, $2, $3, $4, $5)
           ON CONFLICT (tenant_id) DO UPDATE
           SET theme_tokens = EXCLUDED.theme_tokens, custom_css = EXCLUDED.custom_css, updated_at = EXCLUDED.updated_at`,
          [JSON.stringify(current.theme), JSON.stringify(current.assets), current.customCss || null, tenantId, current.updatedAt],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[BrandingService] DB theme write error: ${(err as Error).message}`);
      }
    }
    this.logger.log(`[BrandingService] Updated theme tokens for tenant: ${tenantId}`);
    return current;
  }

  /**
   * Updates branding logos, page title, favicon, and support links.
   *
   * @param tenantId - Tenant scope.
   * @param dto - Validated branding assets payload.
   */
  async updateAssets(tenantId: string, dto: UpdateAssetsDto): Promise<TenantBrandConfig> {
    const current = await this.getBranding(tenantId);

    current.assets = {
      logoUrl: dto.logoUrl !== undefined ? dto.logoUrl : current.assets.logoUrl,
      logoDarkUrl: dto.logoDarkUrl !== undefined ? dto.logoDarkUrl : current.assets.logoDarkUrl,
      faviconUrl: dto.faviconUrl !== undefined ? dto.faviconUrl : current.assets.faviconUrl,
      appTitle: dto.appTitle,
      supportUrl: dto.supportUrl !== undefined ? dto.supportUrl : current.assets.supportUrl,
      copyrightNotice: dto.copyrightNotice !== undefined ? dto.copyrightNotice : current.assets.copyrightNotice,
    };

    current.updatedAt = new Date();
    this.logger.log(`[BrandingService] Updated branding assets for tenant: ${tenantId}`);
    return current;
  }

  /**
   * Compiles dynamic CSS variables block for seamless runtime styling injection.
   *
   * @param tenantId - Tenant scope.
   * @returns Synthesized CSS stylesheet string.
   */
  async generateCssVariables(tenantId: string): Promise<string> {
    const config = await this.getBranding(tenantId);
    const { theme } = config;

    return `
:root {
  --color-primary: ${theme.primaryColor};
  --color-secondary: ${theme.secondaryColor};
  --color-accent: ${theme.accentColor};
  --color-background: ${theme.backgroundColor};
  --color-text: ${theme.textColor};
  --border-radius: ${theme.borderRadius};
  --font-family: ${theme.fontFamily};
}
${config.customCss || ''}
`.trim();
  }

  /**
   * Resets tenant branding configuration back to clean corporate defaults.
   *
   * @param tenantId - Target tenant scope.
   */
  async resetToDefault(tenantId: string): Promise<TenantBrandConfig> {
    const initial: TenantBrandConfig = {
      tenantId,
      theme: { ...DEFAULT_THEME },
      assets: { ...DEFAULT_ASSETS },
      updatedAt: new Date(),
    };

    this.brandings.set(tenantId, initial);
    this.logger.log(`[BrandingService] Reset branding to defaults for tenant: ${tenantId}`);
    return initial;
  }
}
