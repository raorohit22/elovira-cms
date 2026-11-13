/**
 * @fileoverview REST API Controller for Enterprise Fixed Assets Lifecycle
 * @module modules/assets/assets.controller
 */

import { Controller, Post, Get, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AssetsService } from './assets.service';
import { RequestContext } from '../../common/context/request-context';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { RbacGuard } from '../../common/guards/rbac.guard';
import {
  CreateAssetCategoryDto,
  CapitalizeAssetDto,
  AdjustAssetValueDto,
  DisposeAssetDto,
  MoveAssetDto,
} from './assets.dto';

@Controller('assets')
@UseGuards(RbacGuard)
export class AssetsController {
  constructor(private readonly assetsService: AssetsService) {}

  @Post('categories')
  @RequirePermissions('assets:write')
  async createCategory(@Body() dto: CreateAssetCategoryDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.assetsService.createCategory(tenantId, dto);
  }

  @Get('categories')
  @RequirePermissions('assets:read')
  async listCategories() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.assetsService.listCategories(tenantId);
  }

  @Post(':id/capitalize')
  @RequirePermissions('assets:write')
  async capitalize(@Param('id') id: string, @Body() dto: CapitalizeAssetDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.assetsService.capitalizeAsset(tenantId, id, dto);
  }

  @Get(':id/depreciation-schedules')
  @RequirePermissions('assets:read')
  async getSchedules(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.assetsService.listDepreciationSchedule(tenantId, id);
  }

  @Post('depreciation-schedules/:id/post')
  @RequirePermissions('assets:write')
  async postSchedule(@Param('id') id: string, @Query('fiscalYearId') fiscalYearId?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.assetsService.postDepreciationSchedule(tenantId, id, fiscalYearId);
  }

  @Post('adjust-value')
  @RequirePermissions('assets:write')
  async adjustValue(@Body() dto: AdjustAssetValueDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.assetsService.adjustValue(tenantId, dto);
  }

  @Post('dispose')
  @RequirePermissions('assets:write')
  async dispose(@Body() dto: DisposeAssetDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.assetsService.disposeAsset(tenantId, dto);
  }

  @Post('move')
  @RequirePermissions('assets:write')
  async move(@Body() dto: MoveAssetDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.assetsService.transferAsset(tenantId, dto);
  }
}
