/**
 * @fileoverview Theme, Branding & White-Labeling Service (Module 21)
 * @module modules/branding/branding.service
 * @description
 * Manages tenant-specific visual branding, custom themes, assets, and dynamic
 * CSS custom properties generation backed by PostgreSQL `tenant_brand_configs`
 * with deterministic defaults when uncustomized.
 */

import { Injectable, Logger, Optional } from '@nestjs/common';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { TenantBrandConfig, ThemeTokens, BrandingAssets } from './branding.types';
import { UpdateThemeDto } from './dtos/update-theme.dto';
import { UpdateAssetsDto } from './dtos/update-assets.dto';

const DEFAULT_THEME: ThemeTokens = {
  primaryColor: '#2563eb',
  secondaryColor: '#4f46e5',
  accentColor: '#0b1f44',
  backgroundColor: '#ffffff',
  textColor: '#0b1f44',
  borderRadius: '0.375rem',
  fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
};

const DEFAULT_ASSETS: BrandingAssets = {
  appTitle: 'Elovira Healthcare',
  copyrightNotice: '© 2026 Elovira Healthcare. All rights reserved.',
};

interface BrandConfigRow {
  tenant_id: string;
  theme_tokens: Partial<ThemeTokens> | string;
  branding_assets: Partial<BrandingAssets> | string;
  custom_css: string | null;
  updated_at: string | Date;
}

@Injectable()
export class BrandingService {
  private readonly logger = new Logger(BrandingService.name);
  private readonly brandings = new Map<string, TenantBrandConfig>();

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  private parseJsonField<T extends object>(raw: Partial<T> | string | null | undefined, fallback: T): T {
    if (!raw) return { ...fallback };
    if (typeof raw === 'string') {
      try {
        return { ...fallback, ...(JSON.parse(raw) as object) };
      } catch {
        return { ...fallback };
      }
    }
    return { ...fallback, ...raw };
  }

  private async persistConfig(config: TenantBrandConfig): Promise<void> {
    if (!this.dbService?.getPool?.()) return;
    try {
      await this.dbService.query(
        `INSERT INTO tenant_brand_configs (id, theme_tokens, branding_assets, custom_css, tenant_id, updated_at)
         VALUES (gen_random_uuid(), $1, $2, $3, $4, $5)
         ON CONFLICT (tenant_id) DO UPDATE
         SET theme_tokens = EXCLUDED.theme_tokens,
             branding_assets = EXCLUDED.branding_assets,
             custom_css = EXCLUDED.custom_css,
             updated_at = EXCLUDED.updated_at`,
        [
          JSON.stringify(config.theme),
          JSON.stringify(config.assets),
          config.customCss || null,
          config.tenantId,
          config.updatedAt,
        ],
        config.tenantId,
      );
    } catch (err) {
      this.logger.warn(`[BrandingService] DB write error: ${(err as Error).message}`);
    }
  }

  /**
   * Retrieves tenant branding configuration from PostgreSQL or falls back to defaults.
   */
  async getBranding(tenantId: string): Promise<TenantBrandConfig> {
    if (this.dbService?.getPool?.()) {
      try {
        const res = await this.dbService.query<BrandConfigRow>(
          `SELECT tenant_id, theme_tokens, branding_assets, custom_css, updated_at
           FROM tenant_brand_configs WHERE tenant_id = $1 LIMIT 1`,
          [tenantId],
          tenantId,
        );
        if (res.rows[0]) {
          const row = res.rows[0];
          const hydrated: TenantBrandConfig = {
            tenantId: row.tenant_id,
            theme: this.parseJsonField<ThemeTokens>(row.theme_tokens, DEFAULT_THEME),
            assets: this.parseJsonField<BrandingAssets>(row.branding_assets, DEFAULT_ASSETS),
            customCss: row.custom_css || undefined,
            updatedAt: new Date(row.updated_at),
          };
          this.brandings.set(tenantId, hydrated);
          return hydrated;
        }
      } catch (err) {
        this.logger.warn(`[BrandingService] DB read error: ${(err as Error).message}`);
      }
    }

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
   * Updates visual design tokens and color scheme for a tenant and persists them.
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
      defaultThemeMode: dto.defaultThemeMode ?? current.theme.defaultThemeMode ?? 'light',
      defaultLayoutMode: dto.defaultLayoutMode ?? current.theme.defaultLayoutMode ?? 'default',
      defaultSidebarColor: dto.defaultSidebarColor ?? current.theme.defaultSidebarColor ?? 'light',
      defaultTopbarColor: dto.defaultTopbarColor ?? current.theme.defaultTopbarColor ?? 'white',
      defaultThemeColor: dto.defaultThemeColor ?? current.theme.defaultThemeColor ?? 'primary',
      defaultDensity: dto.defaultDensity ?? current.theme.defaultDensity ?? 'comfortable',
      defaultBorderRadius: dto.defaultBorderRadius ?? current.theme.defaultBorderRadius ?? 'default',
      enforceOrgPalette: dto.enforceOrgPalette ?? current.theme.enforceOrgPalette ?? false,
    };
    if (dto.customCss !== undefined) {
      current.customCss = dto.customCss;
    }
    current.updatedAt = new Date();
    this.brandings.set(tenantId, current);
    await this.persistConfig(current);
    this.logger.log(`[BrandingService] Updated theme tokens for tenant: ${tenantId}`);
    return current;
  }

  /**
   * Updates branding logos, page title, favicon, and support links and persists them.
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
    this.brandings.set(tenantId, current);
    await this.persistConfig(current);
    this.logger.log(`[BrandingService] Updated branding assets for tenant: ${tenantId}`);
    return current;
  }

  /**
   * Compiles dynamic CSS variables block for seamless runtime styling injection.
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
   * Resets tenant branding configuration back to clean defaults.
   */
  async resetToDefault(tenantId: string): Promise<TenantBrandConfig> {
    const initial: TenantBrandConfig = {
      tenantId,
      theme: { ...DEFAULT_THEME },
      assets: { ...DEFAULT_ASSETS },
      updatedAt: new Date(),
    };
    this.brandings.set(tenantId, initial);
    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `DELETE FROM tenant_brand_configs WHERE tenant_id = $1`,
          [tenantId],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[BrandingService] DB delete error: ${(err as Error).message}`);
      }
    }
    this.logger.log(`[BrandingService] Reset branding to defaults for tenant: ${tenantId}`);
    return initial;
  }
}
