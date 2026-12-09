/**
 * @fileoverview Omnichannel Notification & Gateway Configuration Controller
 * @module modules/notifications/controllers/omnichannel.controller
 */

import { Body, Controller, Get, Param, Post, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentTenant } from '../../../common/decorators/current-tenant.decorator';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import { OmnichannelDispatchDto } from '../dto/omnichannel-dispatch.dto';
import { OmnichannelDispatcherService } from '../services/omnichannel-dispatcher.service';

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

  @Get('logs')
  @RequirePermissions('notifications:read')
  @ApiOperation({ summary: 'List real outbound SMTP, SMS, and WhatsApp delivery logs' })
  listLogs(@CurrentTenant() tenantId: string, @Query('limit') limit?: string) {
    return this.dispatcherService.listDeliveryLogs(tenantId, Number(limit) || 50);
  }

  @Get('gateways')
  @RequirePermissions('settings:read')
  @ApiOperation({ summary: 'List configured outbound Email, SMS, and WhatsApp gateways (secrets redacted)' })
  listGateways(@CurrentTenant() tenantId: string) {
    return this.dispatcherService.listGatewayConfigs(tenantId);
  }

  @Put('gateways/:channel')
  @RequirePermissions('settings:write')
  @ApiOperation({ summary: 'Save encrypted SMTP, SendGrid, Twilio SMS, or WhatsApp credentials' })
  saveGateway(
    @CurrentTenant() tenantId: string,
    @Param('channel') channel: string,
    @Body() config: Record<string, unknown>,
  ) {
    return this.dispatcherService.saveGatewayConfig(tenantId, channel, config);
  }

  @Post('test-email')
  @RequirePermissions('settings:write')
  @ApiOperation({ summary: 'Send verification email via active SMTP / SendGrid gateway' })
  testEmail(@CurrentTenant() tenantId: string, @Body() body: { to: string }) {
    return this.dispatcherService.sendTestEmail(tenantId, body.to);
  }

  @Post('test-sms')
  @RequirePermissions('settings:write')
  @ApiOperation({ summary: 'Send verification SMS or WhatsApp message via active gateway' })
  testSms(
    @CurrentTenant() tenantId: string,
    @Body() body: { channel?: 'SMS' | 'WHATSAPP'; to: string; message?: string },
  ) {
    return this.dispatcherService.sendTestSmsOrWhatsapp(
      tenantId,
      body.channel === 'WHATSAPP' ? 'WHATSAPP' : 'SMS',
      body.to,
      body.message,
    );
  }

  @Get(':dispatchId')
  @RequirePermissions('notifications:read')
  @ApiOperation({ summary: 'Retrieve delivery audit status for a dispatch' })
  getStatus(@CurrentTenant() tenantId: string, @Param('dispatchId') dispatchId: string) {
    return this.dispatcherService.getStatus(tenantId, dispatchId);
  }
}
