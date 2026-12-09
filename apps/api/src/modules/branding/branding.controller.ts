/**
 * @fileoverview Theme, Branding & White-Labeling Controller (Module 21)
 * @module modules/branding/branding.controller
 */

import { Controller, Get, Put, Post, Body, Header, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { RequestContext } from '../../common/context/request-context';
import { BrandingService } from './branding.service';
import { UpdateThemeDto } from './dtos/update-theme.dto';
import { UpdateAssetsDto } from './dtos/update-assets.dto';

@ApiTags('Branding')
@ApiBearerAuth()
@Controller('branding')
export class BrandingController {
  constructor(private readonly brandingService: BrandingService) {}

  @Public()
  @Get('public')
  @ApiOperation({ summary: 'Public non-PHI white-label theme and app logo for login & shell boot' })
  async getPublicBranding(@Query('tenantId') tenantId?: string) {
    const safeTenant = tenantId && /^[a-zA-Z0-9_-]{1,64}$/.test(tenantId) ? tenantId : 'system';
    const cfg = await this.brandingService.getBranding(safeTenant);
    return {
      tenantId: cfg.tenantId,
      theme: cfg.theme,
      assets: cfg.assets,
    };
  }

  @Get()
  @RequirePermissions('branding:read')
  @ApiOperation({ summary: 'Get current tenant branding configuration' })
  async getBranding() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.brandingService.getBranding(tenantId);
  }

  @Put('theme')
  @RequirePermissions('branding:write')
  @ApiOperation({ summary: 'Update visual theme tokens' })
  async updateTheme(@Body() dto: UpdateThemeDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.brandingService.updateTheme(tenantId, dto);
  }

  @Put('assets')
  @RequirePermissions('branding:write')
  @ApiOperation({ summary: 'Update brand logo and UI assets' })
  async updateAssets(@Body() dto: UpdateAssetsDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.brandingService.updateAssets(tenantId, dto);
  }

  @Post('reset')
  @RequirePermissions('branding:write')
  @ApiOperation({ summary: 'Reset tenant branding configuration to defaults' })
  async resetToDefault() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.brandingService.resetToDefault(tenantId);
  }

  @Get('css')
  @RequirePermissions('branding:read')
  @Header('Content-Type', 'text/css')
  @ApiOperation({ summary: 'Generate dynamic CSS root variables' })
  async getCss() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.brandingService.generateCssVariables(tenantId);
  }
}
