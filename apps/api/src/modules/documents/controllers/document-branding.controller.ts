/**
 * @fileoverview Paper Sizes, Document Branding & Engine Settings Controller
 * @module modules/documents/controllers/document-branding.controller
 */

import { Body, Controller, Delete, Get, Param, Post, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentTenant } from '../../../common/decorators/current-tenant.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { RequireAnyPermission } from '../../../common/decorators/require-permissions.decorator';
import type { AuthenticatedUser } from '../../../common/types/auth.types';
import {
  UpdateDocumentEngineSettingsDto,
  UpsertDocumentBrandingDto,
  UpsertPaperPresetDto,
} from '../dtos/enterprise-document.dto';
import { PaperSizeService } from '../engine/paper-size.service';
import { DocumentBrandingService } from '../services/document-branding.service';

@ApiTags('Documents & Print Engine')
@ApiBearerAuth()
@Controller('documents')
export class DocumentBrandingController {
  constructor(
    private readonly paperSizeService: PaperSizeService,
    private readonly brandingService: DocumentBrandingService,
  ) {}

  @Get('paper-sizes')
  @RequireAnyPermission('documents:read', 'documents:templates:read', 'documents:settings:read', 'settings:read')
  @ApiOperation({ summary: 'List standard and custom tenant paper presets' })
  async listPaperSizes(@CurrentTenant() tenantId: string) {
    return this.paperSizeService.listPresets(tenantId || 'system');
  }

  @Post('paper-sizes')
  @RequireAnyPermission('documents:settings:update', 'settings:write')
  @ApiOperation({ summary: 'Create or update a custom paper dimension or thermal preset' })
  async savePaperSize(@CurrentTenant() tenantId: string, @Body() dto: UpsertPaperPresetDto) {
    return this.paperSizeService.createOrUpdatePreset(tenantId || 'system', {
      ...dto,
      isThermal: Boolean(dto.isThermal),
      isActive: dto.isActive ?? true,
    });
  }

  @Delete('paper-sizes/:id')
  @RequireAnyPermission('documents:settings:update', 'settings:write')
  @ApiOperation({ summary: 'Delete a custom paper size preset' })
  async deletePaperSize(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.paperSizeService.deletePreset(tenantId || 'system', id);
  }

  @Get('branding')
  @RequireAnyPermission('documents:read', 'documents:settings:read', 'branding:read', 'settings:read')
  @ApiOperation({ summary: 'Get reusable clinic printable branding profile' })
  async getBranding(@CurrentTenant() tenantId: string, @Query('branchId') branchId?: string) {
    return this.brandingService.getBrandingProfile(tenantId || 'system', branchId || '');
  }

  @Put('branding')
  @RequireAnyPermission('documents:settings:update', 'branding:write', 'settings:write')
  @ApiOperation({ summary: 'Update clinic printable header/footer branding, logo, signature & stamp' })
  async updateBranding(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpsertDocumentBrandingDto,
  ) {
    return this.brandingService.upsertBrandingProfile(tenantId || 'system', user?.id || 'system', dto);
  }

  @Get('settings')
  @RequireAnyPermission('documents:settings:read', 'documents:read', 'settings:read')
  @ApiOperation({ summary: 'Get centralized Print, PDF, Excel & CSV engine defaults' })
  async getSettings(@CurrentTenant() tenantId: string) {
    return this.brandingService.getEngineSettings(tenantId || 'system');
  }

  @Put('settings')
  @RequireAnyPermission('documents:settings:update', 'settings:write')
  @ApiOperation({ summary: 'Update centralized Print, PDF, Excel & CSV engine defaults' })
  async updateSettings(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateDocumentEngineSettingsDto,
  ) {
    return this.brandingService.updateEngineSettings(tenantId || 'system', user?.id || 'system', dto);
  }
}
