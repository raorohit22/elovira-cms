/**
 * @fileoverview Controller for Enterprise Geofencing & Spatial Boundaries
 * @module modules/geofencing/geofencing.controller
 */

import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { GeofencingService } from './geofencing.service';
import { CreateZoneDto } from './dtos/create-zone.dto';
import { UpdateZoneDto } from './dtos/update-zone.dto';
import { LocationPingDto } from './dtos/location-ping.dto';
import { GeofenceEventQueryDto, DwellReportQueryDto } from './dtos/geofence-query.dto';

@ApiTags('Geofencing & Spatial Boundaries (Core)')
@ApiBearerAuth()
@Controller('api/v1/geofences')
export class GeofencingController {
  constructor(private readonly service: GeofencingService) {}

  @Post('zones')
  @ApiOperation({ summary: 'Create new geofence zone boundary (Polygon or Circular catchment)' })
  @ApiResponse({ status: 201, description: 'Geofence zone created successfully' })
  async createZone(@Body() dto: CreateZoneDto, @Req() req: any) {
    const tenantId = req.headers?.['x-tenant-id'] || 'tenant_default';
    return this.service.createZone(tenantId, dto);
  }

  @Get('zones')
  @ApiOperation({ summary: 'List all geofence zones for the authenticated organization' })
  @ApiResponse({ status: 200, description: 'List of geofence zones retrieved successfully' })
  async getZones(@Req() req: any) {
    const tenantId = req.headers?.['x-tenant-id'] || 'tenant_default';
    return this.service.getZones(tenantId);
  }

  @Get('zones/:id')
  @ApiOperation({ summary: 'Retrieve details of a specific geofence zone' })
  @ApiResponse({ status: 200, description: 'Geofence zone details retrieved successfully' })
  async getZoneById(@Param('id') zoneId: string, @Req() req: any) {
    const tenantId = req.headers?.['x-tenant-id'] || 'tenant_default';
    return this.service.getZoneById(tenantId, zoneId);
  }

  @Put('zones/:id')
  @ApiOperation({ summary: 'Update geofence zone boundary, speed limit, or operating rules' })
  @ApiResponse({ status: 200, description: 'Geofence zone updated successfully' })
  async updateZone(
    @Param('id') zoneId: string,
    @Body() dto: UpdateZoneDto,
    @Req() req: any,
  ) {
    const tenantId = req.headers?.['x-tenant-id'] || 'tenant_default';
    return this.service.updateZone(tenantId, zoneId, dto);
  }

  @Delete('zones/:id')
  @ApiOperation({ summary: 'Delete or archive geofence zone boundary' })
  @ApiResponse({ status: 200, description: 'Geofence zone deleted successfully' })
  async deleteZone(@Param('id') zoneId: string, @Req() req: any) {
    const tenantId = req.headers?.['x-tenant-id'] || 'tenant_default';
    return this.service.deleteZone(tenantId, zoneId);
  }

  @Post('pings')
  @ApiOperation({
    summary: 'Process real-time GPS/BLE location ping, evaluate spatial crossings, and enforce security policies',
  })
  @ApiResponse({ status: 200, description: 'Location ping processed and crossings detected' })
  async processLocationPing(@Body() dto: LocationPingDto, @Req() req: any) {
    const tenantId = req.headers?.['x-tenant-id'] || 'tenant_default';
    return this.service.processLocationPing(tenantId, dto);
  }

  @Get('inventory')
  @ApiOperation({
    summary: 'Real-time inventory snapshot of all subjects currently inside geofences',
  })
  @ApiResponse({ status: 200, description: 'Real-time geofence inventory retrieved successfully' })
  async getInventory(@Req() req: any) {
    const tenantId = req.headers?.['x-tenant-id'] || 'tenant_default';
    return this.service.getInventory(tenantId);
  }

  @Get('events')
  @ApiOperation({
    summary: 'Paginated, filterable audit log of geofence boundary crossings and violations',
  })
  @ApiResponse({ status: 200, description: 'Geofence event log retrieved successfully' })
  async getEvents(@Query() query: GeofenceEventQueryDto, @Req() req: any) {
    const tenantId = req.headers?.['x-tenant-id'] || 'tenant_default';
    return this.service.getEvents(tenantId, query);
  }

  @Get('dwell-report')
  @ApiOperation({
    summary: 'Aggregated dwell time statistics and visit metrics per geofence',
  })
  @ApiResponse({ status: 200, description: 'Dwell time report retrieved successfully' })
  async getDwellReport(@Query() query: DwellReportQueryDto, @Req() req: any) {
    const tenantId = req.headers?.['x-tenant-id'] || 'tenant_default';
    return this.service.getDwellReport(tenantId, query.from, query.to);
  }

  @Get('violations-summary')
  @ApiOperation({
    summary: 'Analytics summary of security breaches, speed violations, and dwell outliers',
  })
  @ApiResponse({ status: 200, description: 'Violations summary retrieved successfully' })
  async getViolationsSummary(@Req() req: any) {
    const tenantId = req.headers?.['x-tenant-id'] || 'tenant_default';
    return this.service.getViolationsSummary(tenantId);
  }

  @Get('history/:subjectId')
  @ApiOperation({
    summary: 'Retrieve chronological geofence movement history for a specific subject',
  })
  @ApiResponse({ status: 200, description: 'Subject geofence movement history retrieved successfully' })
  async getSubjectHistory(@Param('subjectId') subjectId: string, @Req() req: any) {
    const tenantId = req.headers?.['x-tenant-id'] || 'tenant_default';
    return this.service.getSubjectHistory(tenantId, subjectId);
  }
}
