/**
 * @fileoverview REST API Controller for Quality Management & CAPA
 * @module modules/quality/quality.controller
 */

import { Controller, Post, Get, Body, Param, UseGuards } from '@nestjs/common';
import { QualityService } from './quality.service';
import { RequestContext } from '../../common/context/request-context';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { RbacGuard } from '../../common/guards/rbac.guard';
import {
  CreateInspectionTemplateDto,
  CreateInspectionDto,
  SubmitReadingsDto,
  CreateNcrDto,
  CreateCapaDto,
  VerifyCapaDto,
} from './quality.dto';

@Controller('quality')
@UseGuards(RbacGuard)
export class QualityController {
  constructor(private readonly qualityService: QualityService) {}

  @Post('templates')
  @RequirePermissions('quality:write')
  async createTemplate(@Body() dto: CreateInspectionTemplateDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.qualityService.createTemplate(tenantId, dto);
  }

  @Post('inspections')
  @RequirePermissions('quality:write')
  async createInspection(@Body() dto: CreateInspectionDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.qualityService.createInspection(tenantId, dto);
  }

  @Post('inspections/:id/readings')
  @RequirePermissions('quality:write')
  async submitReadings(@Param('id') id: string, @Body() dto: SubmitReadingsDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.qualityService.submitReadings(tenantId, id, dto);
  }

  @Get('inspections/:id')
  @RequirePermissions('quality:read')
  async getInspection(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.qualityService.getInspection(tenantId, id);
  }

  @Post('ncr')
  @RequirePermissions('quality:write')
  async createNcr(@Body() dto: CreateNcrDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.qualityService.createNcr(tenantId, dto);
  }

  @Post('capa')
  @RequirePermissions('quality:write')
  async createCapa(@Body() dto: CreateCapaDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.qualityService.createCapa(tenantId, dto);
  }

  @Post('capa/:id/verify')
  @RequirePermissions('quality:write')
  async verifyCapa(@Param('id') id: string, @Body() dto: VerifyCapaDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.qualityService.verifyCapa(tenantId, id, dto);
  }
}
