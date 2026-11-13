/**
 * @fileoverview REST API Controller for Manufacturing Module (Wave 4.1)
 * @module modules/manufacturing/manufacturing.controller
 */

import { Controller, Post, Get, Body, Param, UseGuards } from '@nestjs/common';
import { ManufacturingService } from './manufacturing.service';
import { CreateWorkstationDto } from './dtos/create-workstation.dto';
import { CreateBomDto } from './dtos/create-bom.dto';
import { CreateWorkOrderDto } from './dtos/create-work-order.dto';
import { RequestContext } from '../../common/context/request-context';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';

@Controller('api/v1/manufacturing')
@UseGuards(RbacGuard)
export class ManufacturingController {
  constructor(private readonly manufacturingService: ManufacturingService) {}

  @Post('workstations')
  @RequirePermissions('manufacturing:write')
  async createWorkstation(@Body() dto: CreateWorkstationDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.manufacturingService.createWorkstation(tenantId, dto);
  }

  @Post('boms')
  @RequirePermissions('manufacturing:write')
  async createBom(@Body() dto: CreateBomDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.manufacturingService.createBom(tenantId, dto);
  }

  @Get('boms/:id')
  @RequirePermissions('manufacturing:read')
  async getBom(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.manufacturingService.getBom(tenantId, id);
  }

  @Post('work-orders')
  @RequirePermissions('manufacturing:write')
  async createWorkOrder(@Body() dto: CreateWorkOrderDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.manufacturingService.createWorkOrder(tenantId, dto);
  }

  @Post('work-orders/:id/complete')
  @RequirePermissions('manufacturing:write')
  async completeWorkOrder(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.manufacturingService.completeWorkOrder(tenantId, id);
  }
}
