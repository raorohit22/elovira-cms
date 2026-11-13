/**
 * @fileoverview REST API Controller for Transportation Module (Wave 3.2)
 * @module modules/transportation/transportation.controller
 */

import { Controller, Post, Get, Body, Param, UseGuards } from '@nestjs/common';
import { TransportationService } from './transportation.service';
import { CreateVehicleDto } from './dtos/create-vehicle.dto';
import { CreateDriverDto } from './dtos/create-driver.dto';
import { CreateTransportOrderDto } from './dtos/create-transport-order.dto';
import { SubmitEpodDto } from './dtos/submit-epod.dto';
import { RequestContext } from '../../common/context/request-context';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';

@Controller('api/v1/transportation')
@UseGuards(RbacGuard)
export class TransportationController {
  constructor(private readonly transportationService: TransportationService) {}

  @Post('vehicles')
  @RequirePermissions('transportation:write')
  async createVehicle(@Body() dto: CreateVehicleDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.transportationService.createVehicle(tenantId, dto);
  }

  @Post('drivers')
  @RequirePermissions('transportation:write')
  async createDriver(@Body() dto: CreateDriverDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.transportationService.createDriver(tenantId, dto);
  }

  @Post('orders')
  @RequirePermissions('transportation:write')
  async createTransportOrder(@Body() dto: CreateTransportOrderDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.transportationService.createTransportOrder(tenantId, dto);
  }

  @Post('orders/:id/assign')
  @RequirePermissions('transportation:write')
  async assignDriver(
    @Param('id') id: string,
    @Body('driverId') driverId: string,
    @Body('vehicleId') vehicleId: string,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.transportationService.assignDriver(tenantId, id, driverId, vehicleId);
  }

  @Post('orders/:orderId/waypoints/:waypointId/epod')
  @RequirePermissions('transportation:write')
  async submitEpod(
    @Param('orderId') orderId: string,
    @Param('waypointId') waypointId: string,
    @Body() dto: SubmitEpodDto,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.transportationService.completeDeliveryWithEpod(tenantId, orderId, waypointId, dto);
  }
}
