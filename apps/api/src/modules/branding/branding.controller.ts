/**
 * @fileoverview Theme, Branding & White-Labeling Controller (Module 21)
 * @module modules/branding/branding.controller
 * @description
 * RESTful interface for inspecting tenant branding, updating theme design tokens,
 * uploading brand asset references, and retrieving CSS stylesheets.
 */

import { Controller, Get, Put, Body, Header } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { RequestContext } from '../../common/context/request-context';
import { BrandingService } from './branding.service';
import { UpdateThemeDto } from './dtos/update-theme.dto';
import { UpdateAssetsDto } from './dtos/update-assets.dto';

@ApiTags('Branding')
@ApiBearerAuth()
@Controller('branding')
export class BrandingController {
  constructor(private readonly brandingService: BrandingService) {}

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

  @Get('css')
  @RequirePermissions('branding:read')
  @Header('Content-Type', 'text/css')
  @ApiOperation({ summary: 'Generate dynamic CSS root variables' })
  async getCss() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.brandingService.generateCssVariables(tenantId);
  }
}
