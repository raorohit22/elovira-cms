/**
 * @fileoverview Spatial Primitives Controller
 * @module modules/primitives/controllers/spatial.controller
 */

import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SpatialService } from '../services/spatial.service';
import { CalculateDistanceDto, EvaluateGeofenceDto } from '../dto/spatial.dto';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';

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
}
