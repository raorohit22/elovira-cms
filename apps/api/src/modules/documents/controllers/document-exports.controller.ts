/**
 * @fileoverview Centralized Excel, CSV & PDF Export, Presets & Job History Controller
 * @module modules/documents/controllers/document-exports.controller
 */

import { Body, Controller, Delete, Get, Param, Post, Query, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { CurrentTenant } from '../../../common/decorators/current-tenant.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { RequireAnyPermission } from '../../../common/decorators/require-permissions.decorator';
import type { AuthenticatedUser } from '../../../common/types/auth.types';
import { GenerateExportDto, SaveExportPresetDto } from '../dtos/enterprise-document.dto';
import { buildContentDisposition } from '../engine/content-disposition.helper';
import { DocumentExportJobsService } from '../services/document-export-jobs.service';

@ApiTags('Documents & Print Engine')
@ApiBearerAuth()
@Controller('documents/exports')
export class DocumentExportsController {
  constructor(private readonly exportJobs: DocumentExportJobsService) {}

  @Post('generate')
  @RequireAnyPermission('documents:export', 'clinic:reports:read', 'clinic:finance:read')
  @ApiOperation({ summary: 'Generate formatted XLSX, CSV, or PDF export synchronously or via async worker queue' })
  async generateExport(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: GenerateExportDto,
    @Res() res: Response,
  ) {
    const resolvedTenant = tenantId || 'system';
    const payload = await this.exportJobs.executeExport(
      resolvedTenant,
      user,
      dto,
      dto.columns || [],
      dto.rows || [],
      dto.entityType,
    );

    if (payload.mode === 'async' || !payload.buffer) {
      res.status(202).json({
        success: true,
        data: { mode: 'async', activityId: payload.activityId, job: payload.job },
        timestamp: new Date().toISOString(),
      });
      return;
    }

    res.setHeader('Content-Type', payload.mimeType || 'application/octet-stream');
    res.setHeader(
      'Content-Disposition',
      buildContentDisposition('attachment', payload.filename || `export.${dto.format}`),
    );
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(payload.buffer);
  }

  @Get('presets')
  @RequireAnyPermission('documents:read', 'documents:export', 'clinic:reports:read')
  @ApiOperation({ summary: 'List saved user and shared column/filter export presets' })
  async listPresets(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Query('documentType') documentType?: string,
  ) {
    return this.exportJobs.listPresets(tenantId || 'system', user?.id || 'system', documentType);
  }

  @Post('presets')
  @RequireAnyPermission('documents:export', 'documents:read')
  @ApiOperation({ summary: 'Save or update a reusable export preset' })
  async savePreset(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: SaveExportPresetDto,
  ) {
    return this.exportJobs.savePreset(tenantId || 'system', user?.id || 'system', {
      id: dto.id,
      documentType: dto.documentType,
      name: dto.name,
      format: dto.format,
      columns: dto.columns,
      filters: dto.filters || {},
      csvOptions: dto.csvOptions || {},
      excelOptions: dto.excelOptions || {},
      paperConfig: dto.paperConfig || {},
      isShared: Boolean(dto.isShared),
    });
  }

  @Delete('presets/:id')
  @RequireAnyPermission('documents:export', 'documents:read')
  @ApiOperation({ summary: 'Delete a saved export preset' })
  async deletePreset(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.exportJobs.deletePreset(tenantId || 'system', user?.id || 'system', id);
  }

  @Get('history')
  @RequireAnyPermission('documents:audit:read', 'documents:read', 'audit:read')
  @ApiOperation({ summary: 'List print, PDF, and data export history logs for tenant or caller' })
  async listHistory(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Query('limit') limit?: string,
  ) {
    const parsedLimit = Math.min(200, Math.max(1, Number(limit || 50) || 50));
    return this.exportJobs.listActivityLogs(tenantId || 'system', user, parsedLimit);
  }

  @Get('jobs/:jobId')
  @RequireAnyPermission('documents:read', 'documents:export', 'documents:download')
  @ApiOperation({ summary: 'Inspect status of a queued or completed document/export job' })
  async getJobStatus(@CurrentTenant() tenantId: string, @Param('jobId') jobId: string) {
    return this.exportJobs.getActivityLog(tenantId || 'system', jobId);
  }

  @Get('jobs/:jobId/download')
  @RequireAnyPermission('documents:download', 'documents:export')
  @ApiOperation({ summary: 'Download encrypted generated artifact for a completed async export job' })
  async downloadJobArtifact(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Param('jobId') jobId: string,
    @Res() res: Response,
  ) {
    const file = await this.exportJobs.downloadJobArtifact(tenantId || 'system', user, jobId);
    res.setHeader('Content-Type', file.mimeType);
    res.setHeader('Content-Disposition', buildContentDisposition('attachment', file.filename));
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(file.buffer);
  }

  @Post('cleanup')
  @RequireAnyPermission('documents:settings:update', 'settings:write')
  @ApiOperation({ summary: 'Purge expired temporary document & export artifacts per retention policy' })
  async cleanupExpired(@CurrentTenant() tenantId: string) {
    return this.exportJobs.cleanupExpiredArtifacts(tenantId || 'system');
  }
}
