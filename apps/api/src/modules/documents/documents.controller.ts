/**
 * @fileoverview Centralized Enterprise Document, Template, Preview & PDF Controller
 * @module modules/documents/documents.controller
 */

import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import type { TemplateStatus } from '@elovira/contracts';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { RequireAnyPermission } from '../../common/decorators/require-permissions.decorator';
import type { AuthenticatedUser } from '../../common/types/auth.types';
import { DocumentsService } from './documents.service';
import { CreateTemplateDto } from './dtos/create-template.dto';
import { RenderDocumentDto } from './dtos/render-document.dto';
import {
  DuplicateTemplateDto,
  EnterpriseRenderRequestDto,
  RecordPrintLogDto,
  UpdateTemplateStatusDto,
  ValidateTemplateDto,
} from './dtos/enterprise-document.dto';
import { buildContentDisposition } from './engine/content-disposition.helper';
import { TemplateCompilerService } from './engine/template-compiler.service';
import { DocumentTypeRegistryService } from './registry/document-type-registry.service';
import { DocumentExportJobsService } from './services/document-export-jobs.service';
import { DocumentTemplatesService } from './services/document-templates.service';
import { AuditService } from '../audit/audit.service';
import { recordDocumentAudit } from './services/document-audit.helper';

@ApiTags('Documents & Print Engine')
@ApiBearerAuth()
@Controller('documents')
export class DocumentsController {
  constructor(
    private readonly documentsService: DocumentsService,
    private readonly templatesService: DocumentTemplatesService,
    private readonly registry: DocumentTypeRegistryService,
    private readonly compiler: TemplateCompilerService,
    private readonly exportJobs: DocumentExportJobsService,
    private readonly auditService: AuditService,
  ) {}

  @Get('registry')
  @RequireAnyPermission('documents:read', 'documents:templates:read', 'clinic:dashboard:read')
  @ApiOperation({ summary: 'List all registered enterprise document types and placeholder catalogs' })
  listDocumentTypes() {
    return this.registry.listTypes();
  }

  @Get('registry/:type')
  @RequireAnyPermission('documents:read', 'documents:templates:read', 'clinic:dashboard:read')
  @ApiOperation({ summary: 'Inspect document type schema and searchable placeholder catalog' })
  getDocumentType(@Param('type') type: string) {
    return this.registry.getType(type);
  }

  @Post('templates')
  @RequireAnyPermission('documents:templates:create', 'documents:write')
  @ApiOperation({ summary: 'Register or upsert a document template with safe validation' })
  async createTemplate(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateTemplateDto,
  ) {
    return this.templatesService.createOrUpdateTemplate(tenantId || 'system', user?.id || 'system', dto);
  }

  @Get('templates')
  @RequireAnyPermission('documents:read', 'documents:templates:read')
  @ApiOperation({ summary: 'List all document templates for caller tenant' })
  async listTemplates(
    @CurrentTenant() tenantId: string,
    @Query('documentType') documentType?: string,
    @Query('status') status?: TemplateStatus | 'all',
  ) {
    return this.templatesService.listTemplates(tenantId || 'system', { documentType, status });
  }

  @Get('templates/:code')
  @RequireAnyPermission('documents:read', 'documents:templates:read')
  @ApiOperation({ summary: 'Get a single document template by code' })
  async getTemplate(@CurrentTenant() tenantId: string, @Param('code') code: string) {
    return this.templatesService.getTemplateByCode(tenantId || 'system', code);
  }

  @Patch('templates/:id')
  @RequireAnyPermission('documents:templates:update', 'documents:write')
  @ApiOperation({ summary: 'Update a document template and record immutable version snapshot' })
  async updateTemplate(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: CreateTemplateDto,
  ) {
    return this.templatesService.createOrUpdateTemplate(tenantId || 'system', user?.id || 'system', dto, id);
  }

  @Post('templates/:id/duplicate')
  @RequireAnyPermission('documents:templates:create', 'documents:write')
  @ApiOperation({ summary: 'Clone an existing document template into a customizable draft' })
  async duplicateTemplate(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: DuplicateTemplateDto,
  ) {
    return this.templatesService.duplicateTemplate(tenantId || 'system', user?.id || 'system', id, dto.name);
  }

  @Post('templates/:id/status')
  @RequireAnyPermission('documents:templates:update', 'documents:templates:delete', 'documents:write')
  @ApiOperation({ summary: 'Activate, deactivate, or archive a document template' })
  async setTemplateStatus(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateTemplateStatusDto,
  ) {
    return this.templatesService.updateStatus(tenantId || 'system', user?.id || 'system', id, dto.status);
  }

  @Post('templates/:id/default')
  @RequireAnyPermission('documents:templates:update', 'documents:write')
  @ApiOperation({ summary: 'Promote template as tenant default for its document type' })
  async setDefaultTemplate(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.templatesService.setDefaultTemplate(tenantId || 'system', user?.id || 'system', id);
  }

  @Get('templates/:id/versions')
  @RequireAnyPermission('documents:templates:read', 'documents:read')
  @ApiOperation({ summary: 'List immutable version history for a template' })
  async listTemplateVersions(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.templatesService.listVersions(tenantId || 'system', id);
  }

  @Post('templates/:id/rollback/:version')
  @RequireAnyPermission('documents:templates:update', 'documents:write')
  @ApiOperation({ summary: 'Rollback a template to an earlier immutable version' })
  async rollbackTemplate(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Param('version', ParseIntPipe) version: number,
  ) {
    return this.templatesService.rollbackVersion(tenantId || 'system', user?.id || 'system', id, version);
  }

  @Post('templates/validate')
  @RequireAnyPermission('documents:templates:read', 'documents:templates:update', 'documents:write')
  @ApiOperation({ summary: 'Validate template syntax, safety, and placeholder coverage' })
  validateTemplate(@Body() dto: ValidateTemplateDto) {
    const known = this.registry.getPlaceholderSet(dto.documentType);
    return this.compiler.validate(dto.content, known);
  }

  @Post('templates/:code/render')
  @RequireAnyPermission('documents:read', 'documents:generate')
  @ApiOperation({ summary: 'Render a document template with context variables' })
  async renderDocument(
    @CurrentTenant() tenantId: string,
    @Param('code') code: string,
    @Body() dto: RenderDocumentDto,
  ) {
    return this.documentsService.renderDocument(tenantId || 'system', code, dto.context);
  }

  @Post('preview')
  @RequireAnyPermission('documents:read', 'documents:generate', 'documents:print')
  @ApiOperation({ summary: 'Compose full branded paged HTML preview for Print Manager' })
  async previewDocument(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: EnterpriseRenderRequestDto,
  ) {
    if (dto.documentType) {
      this.exportJobs.assertDocumentTypeAuthorized(user, dto.documentType);
    }
    return this.documentsService.renderPreview(tenantId || 'system', dto, user?.id || 'system');
  }

  @Post('pdf')
  @RequireAnyPermission('documents:download', 'documents:generate', 'documents:read')
  @ApiOperation({ summary: 'Generate selectable-text binary PDF for any template or document type' })
  async generatePdf(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: EnterpriseRenderRequestDto,
    @Res() res: Response,
  ) {
    if (dto.documentType) {
      this.exportJobs.assertDocumentTypeAuthorized(user, dto.documentType);
    }
    const pdf = await this.documentsService.renderPdfDocument(tenantId || 'system', dto, user?.id || 'system');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', buildContentDisposition('attachment', pdf.filename));
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(pdf.buffer);
  }

  @Post('print-log')
  @RequireAnyPermission('documents:print', 'documents:read')
  @ApiOperation({ summary: 'Record browser print execution event in document activity & security audit trail' })
  async logPrintAction(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: RecordPrintLogDto,
  ) {
    const resolvedTenant = tenantId || 'system';
    const actorId = user?.id || 'system';
    const entry = await this.exportJobs.recordActivityEvent({
      tenantId: resolvedTenant,
      actorId,
      documentType: dto.documentType,
      templateCode: dto.templateCode,
      action: 'print',
      format: dto.format || 'html',
      targetEntityId: dto.targetEntityId,
      rowCount: 1,
      status: 'completed',
      sizeBytes: 0,
      metadata: { paperPreset: dto.paperPreset, copies: dto.copies ?? 1 },
      completedAt: new Date().toISOString(),
    });
    await recordDocumentAudit(this.auditService, {
      tenantId: resolvedTenant,
      actorId,
      action: 'DOCUMENT_PRINTED',
      documentType: dto.documentType,
      resourceId: dto.targetEntityId || entry.id,
      format: dto.format || 'html',
      templateCode: dto.templateCode,
      paperPreset: dto.paperPreset,
    });
    return entry;
  }
}
