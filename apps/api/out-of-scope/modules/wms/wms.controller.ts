/**
 * @fileoverview REST API Controller for 3D Warehouse WMS Module (Wave 3.1)
 * @module modules/wms/wms.controller
 */

import { Controller, Post, Get, Body, Param, UseGuards } from '@nestjs/common';
import { WmsService } from './wms.service';
import { CreateFacilityDto } from './dtos/create-facility.dto';
import { CreateBinDto } from './dtos/create-bin.dto';
import { CreateReservationDto } from './dtos/create-reservation.dto';
import { RequestContext } from '../../common/context/request-context';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';

@Controller('api/v1/wms')
@UseGuards(RbacGuard)
export class WmsController {
  constructor(private readonly wmsService: WmsService) {}

  @Post('facilities')
  @RequirePermissions('wms:write')
  async createFacility(@Body() dto: CreateFacilityDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.wmsService.createFacility(tenantId, dto);
  }

  @Get('facilities')
  @RequirePermissions('wms:read')
  async listFacilities() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.wmsService.listFacilities(tenantId);
  }

  @Post('bins')
  @RequirePermissions('wms:write')
  async createBin(@Body() dto: CreateBinDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.wmsService.createBin(tenantId, dto);
  }

  @Post('reservations')
  @RequirePermissions('wms:write')
  async reserveBinInventory(@Body() dto: CreateReservationDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.wmsService.reserveBinInventory(tenantId, dto);
  }

  @Post('reservations/:id/pick')
  @RequirePermissions('wms:write')
  async confirmPick(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.wmsService.confirmPick(tenantId, id);
  }
}
