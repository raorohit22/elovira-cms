/**
 * @fileoverview REST API Controller for Fleet Telematics Module (Wave 5.2)
 * @module modules/telematics/telematics.controller
 */

import { Controller, Post, Get, Body, Param, UseGuards, Query } from '@nestjs/common';
import { TelematicsService } from './telematics.service';
import { IngestPingDto } from './dtos/ingest-ping.dto';
import { CreateGeofenceDto } from './dtos/create-geofence.dto';
import { RequestContext } from '../../common/context/request-context';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';

@Controller('api/v1/telematics')
@UseGuards(RbacGuard)
export class TelematicsController {
  constructor(private readonly telematicsService: TelematicsService) {}

  @Post('pings')
  @RequirePermissions('telematics:write')
  async ingestPing(@Body() dto: IngestPingDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.telematicsService.ingestPing(tenantId, dto);
  }

  @Get('vehicles/live')
  @RequirePermissions('telematics:read')
  async listLiveVehicles() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.telematicsService.listLiveVehicles(tenantId);
  }

  @Get('vehicles/:id/live')
  @RequirePermissions('telematics:read')
  async getLiveVehicleState(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.telematicsService.getLiveVehicleState(tenantId, id);
  }

  @Post('geofences')
  @RequirePermissions('telematics:manage')
  async createGeofence(@Body() dto: CreateGeofenceDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.telematicsService.createGeofence(tenantId, dto);
  }

  @Get('geofences')
  @RequirePermissions('telematics:read')
  async listGeofences() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.telematicsService.listGeofences(tenantId);
  }

  @Get('alerts')
  @RequirePermissions('telematics:read')
  async listAlerts(@Query('unacknowledged') unacknowledged?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.telematicsService.listAlerts(tenantId, unacknowledged === 'true');
  }

  @Post('alerts/:id/acknowledge')
  @RequirePermissions('telematics:manage')
  async acknowledgeAlert(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.telematicsService.acknowledgeAlert(tenantId, id);
  }
}
