/**
 * @fileoverview REST API Controller for CRM Pipeline Module (Wave 4.2)
 * @module modules/crm/crm.controller
 */

import { Controller, Post, Get, Patch, Body, Param, UseGuards } from '@nestjs/common';
import { CrmService } from './crm.service';
import { CreateLeadDto } from './dtos/create-lead.dto';
import { ConvertLeadDto } from './dtos/convert-lead.dto';
import { CreateDealDto } from './dtos/create-deal.dto';
import { UpdateDealStageDto } from './dtos/update-deal-stage.dto';
import { RequestContext } from '../../common/context/request-context';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';

@Controller('api/v1/crm')
@UseGuards(RbacGuard)
export class CrmController {
  constructor(private readonly crmService: CrmService) {}

  @Post('leads')
  @RequirePermissions('crm:write')
  async createLead(@Body() dto: CreateLeadDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.crmService.createLead(tenantId, dto);
  }

  @Get('leads')
  @RequirePermissions('crm:read')
  async listLeads() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.crmService.listLeads(tenantId);
  }

  @Get('leads/:id')
  @RequirePermissions('crm:read')
  async getLead(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.crmService.getLead(tenantId, id);
  }

  @Post('leads/:id/convert')
  @RequirePermissions('crm:write')
  async convertLead(@Param('id') id: string, @Body() dto: ConvertLeadDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.crmService.convertLead(tenantId, id, dto);
  }

  @Post('deals')
  @RequirePermissions('crm:write')
  async createDeal(@Body() dto: CreateDealDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.crmService.createDeal(tenantId, dto);
  }

  @Get('deals')
  @RequirePermissions('crm:read')
  async listDeals() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.crmService.listDeals(tenantId);
  }

  @Get('deals/:id')
  @RequirePermissions('crm:read')
  async getDeal(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.crmService.getDeal(tenantId, id);
  }

  @Patch('deals/:id/stage')
  @RequirePermissions('crm:write')
  async updateDealStage(@Param('id') id: string, @Body() dto: UpdateDealStageDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.crmService.updateDealStage(tenantId, id, dto);
  }

  @Get('pipeline/summary')
  @RequirePermissions('crm:read')
  async getPipelineSummary() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.crmService.getPipelineSummary(tenantId);
  }
}
