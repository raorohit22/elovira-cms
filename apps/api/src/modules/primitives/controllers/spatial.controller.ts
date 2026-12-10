/**
 * @fileoverview Spatial Primitives & Geofencing Controller
 * @module modules/primitives/controllers/spatial.controller
 */

import { Controller, Post, Get, Delete, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SpatialService } from '../services/spatial.service';
import {
  CalculateDistanceDto,
  EvaluateGeofenceDto,
  CreateGeofenceZoneDto,
  GeofenceCheckInDto,
} from '../dto/spatial.dto';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import { RequestContext } from '../../../common/context/request-context';

@ApiTags('Domain Primitives - Spatial & Geospatial')
@ApiBearerAuth()
@Controller('primitives/spatial')
export class SpatialController {
  constructor(private readonly spatialService: SpatialService) {}

  @Post('distance')
  @RequirePermissions('primitives:read')
  @ApiOperation({ summary: 'Calculate great-circle spherical distance and bearing between coordinates' })
  calculateDistance(@Body() dto: CalculateDistanceDto) {
    return this.spatialService.calculateDistance(dto.lat1, dto.lon1, dto.lat2, dto.lon2);
  }

  @Post('geofence/evaluate')
  @RequirePermissions('primitives:read')
  @ApiOperation({ summary: 'Evaluate whether a coordinate point is contained within a polygon geofence' })
  evaluateGeofence(@Body() dto: EvaluateGeofenceDto) {
    return this.spatialService.evaluateGeofence(dto.geofenceName, dto.latitude, dto.longitude, dto.polygon);
  }

  @Post('zones')
  @RequirePermissions('primitives:write')
  @ApiOperation({ summary: 'Create or update a persisted campus or camp geofence zone' })
  createZone(@Body() dto: CreateGeofenceZoneDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.spatialService.createZone(tenantId, dto);
  }

  @Get('zones')
  @RequirePermissions('primitives:read')
  @ApiOperation({ summary: 'List active geofence zones for tenant' })
  listZones() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.spatialService.listZones(tenantId);
  }

  @Delete('zones/:id')
  @RequirePermissions('primitives:write')
  @ApiOperation({ summary: 'Delete a geofence zone' })
  deleteZone(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.spatialService.deleteZone(tenantId, id);
  }

  @Post('zones/:id/check-in')
  @RequirePermissions('primitives:write')
  @ApiOperation({ summary: 'Verify coordinate against persisted geofence zone and log check-in audit event' })
  checkInZone(@Param('id') id: string, @Body() dto: GeofenceCheckInDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    const actorId = RequestContext.getUserId() || 'usr_system';
    return this.spatialService.checkInZone(tenantId, id, dto, actorId);
  }

  @Get('events')
  @RequirePermissions('primitives:read')
  @ApiOperation({ summary: 'List recent geofence check-in and boundary breach audit logs' })
  listEvents(@Query('zoneId') zoneId?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.spatialService.listEvents(tenantId, zoneId);
  }
}
