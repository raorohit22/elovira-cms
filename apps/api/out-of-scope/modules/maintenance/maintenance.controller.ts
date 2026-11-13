/**
 * @fileoverview REST API Controller for Asset & Maintenance Module (Wave 5.1)
 * @module modules/maintenance/maintenance.controller
 */

import { Controller, Post, Get, Body, Param, UseGuards, Query } from '@nestjs/common';
import { MaintenanceService } from './maintenance.service';
import { CreateAssetDto } from './dtos/create-asset.dto';
import { CreateMaintenanceScheduleDto } from './dtos/create-schedule.dto';
import { CreateMaintenanceWorkOrderDto } from './dtos/create-work-order.dto';
import { CreateInspectionDto } from './dtos/create-inspection.dto';
import { RequestContext } from '../../common/context/request-context';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';

@Controller('api/v1/maintenance')
@UseGuards(RbacGuard)
export class MaintenanceController {
  constructor(private readonly maintenanceService: MaintenanceService) {}

  @Post('assets')
  @RequirePermissions('maintenance:write')
  async createAsset(@Body() dto: CreateAssetDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.maintenanceService.createAsset(tenantId, dto);
  }

  @Get('assets')
  @RequirePermissions('maintenance:read')
  async listAssets() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.maintenanceService.listAssets(tenantId);
  }

  @Get('assets/:id')
  @RequirePermissions('maintenance:read')
  async getAsset(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.maintenanceService.getAsset(tenantId, id);
  }

  @Post('assets/:id/depreciation')
  @RequirePermissions('maintenance:write')
  async calculateDepreciation(@Param('id') id: string, @Query('months') months: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.maintenanceService.calculateDepreciation(tenantId, id, parseInt(months, 10) || 12);
  }

  @Post('schedules')
  @RequirePermissions('maintenance:write')
  async createSchedule(@Body() dto: CreateMaintenanceScheduleDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.maintenanceService.createSchedule(tenantId, dto);
  }

  @Post('assets/:id/odometer')
  @RequirePermissions('maintenance:write')
  async updateOdometer(@Param('id') id: string, @Body('odometerKm') odometerKm: number) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.maintenanceService.updateOdometer(tenantId, id, odometerKm);
  }

  @Post('work-orders')
  @RequirePermissions('maintenance:write')
  async createWorkOrder(@Body() dto: CreateMaintenanceWorkOrderDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.maintenanceService.createWorkOrder(tenantId, dto);
  }

  @Get('work-orders')
  @RequirePermissions('maintenance:read')
  async listWorkOrders() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.maintenanceService.listWorkOrders(tenantId);
  }

  @Post('work-orders/:id/complete')
  @RequirePermissions('maintenance:write')
  async completeWorkOrder(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.maintenanceService.completeWorkOrder(tenantId, id);
  }

  @Post('inspections')
  @RequirePermissions('maintenance:write')
  async submitInspection(@Body() dto: CreateInspectionDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.maintenanceService.submitInspection(tenantId, dto);
  }
}
