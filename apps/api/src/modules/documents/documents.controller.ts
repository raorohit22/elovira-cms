/**
 * @fileoverview Document Generation, Templates & Printing Controller (Module 25)
 * @module modules/documents/documents.controller
 * @description
 * RESTful interface for designing document templates and triggering runtime rendering.
 */

import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { RequestContext } from '../../common/context/request-context';
import { DocumentsService } from './documents.service';
import { CreateTemplateDto } from './dtos/create-template.dto';
import { RenderDocumentDto } from './dtos/render-document.dto';

@ApiTags('Documents')
@ApiBearerAuth()
@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Post('templates')
  @RequirePermissions('documents:write')
  @ApiOperation({ summary: 'Register a new document template' })
  async createTemplate(@Body() dto: CreateTemplateDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.documentsService.createTemplate(tenantId, dto);
  }

  @Get('templates')
  @RequirePermissions('documents:read')
  @ApiOperation({ summary: 'List all document templates for caller tenant' })
  async listTemplates() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.documentsService.listTemplates(tenantId);
  }

  @Post('templates/:code/render')
  @RequirePermissions('documents:read')
  @ApiOperation({ summary: 'Render a document template with context variables' })
  async renderDocument(
    @Param('code') code: string,
    @Body() dto: RenderDocumentDto,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.documentsService.renderDocument(tenantId, code, dto.context);
  }
}
