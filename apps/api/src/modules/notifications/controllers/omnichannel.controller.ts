/**
 * @fileoverview Omnichannel Notification Controller
 * @module modules/notifications/controllers/omnichannel.controller
 */

import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OmnichannelDispatcherService } from '../services/omnichannel-dispatcher.service';
import { OmnichannelDispatchDto } from '../dto/omnichannel-dispatch.dto';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import { CurrentTenant } from '../../../common/decorators/current-tenant.decorator';

@ApiTags('Omnichannel Notification Dispatcher')
@ApiBearerAuth()
@Controller('notifications/omnichannel')
export class OmnichannelController {
  constructor(private readonly dispatcherService: OmnichannelDispatcherService) {}

  @Post('dispatch')
  @RequirePermissions('notifications:write')
  @ApiOperation({ summary: 'Dispatch notification with prioritized automatic channel failover' })
  dispatch(@CurrentTenant() tenantId: string, @Body() dto: OmnichannelDispatchDto) {
    return this.dispatcherService.dispatch(tenantId, dto);
  }

  @Get(':dispatchId')
  @RequirePermissions('notifications:read')
  @ApiOperation({ summary: 'Retrieve delivery audit status for a dispatch' })
  getStatus(@CurrentTenant() tenantId: string, @Param('dispatchId') dispatchId: string) {
    return this.dispatcherService.getStatus(tenantId, dispatchId);
  }
}
