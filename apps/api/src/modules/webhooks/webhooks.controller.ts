import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { WebhookService } from './webhook.service';
import { RegisterWebhookDto } from './dtos/register-webhook.dto';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';

@ApiTags('Webhooks & Integrations')
@Controller('webhooks')
export class WebhooksController {
  constructor(private readonly webhookService: WebhookService) {}

  @Post()
  @ApiBearerAuth()
  @RequirePermissions('webhooks:create')
  @ApiOperation({ summary: 'Register a new outbound webhook endpoint' })
  async register(
    @Body() dto: RegisterWebhookDto,
    @CurrentTenant() tenantId: string,
  ) {
    return this.webhookService.registerEndpoint(dto, tenantId || 'system');
  }

  @Get()
  @ApiBearerAuth()
  @RequirePermissions('webhooks:read')
  @ApiOperation({ summary: 'List registered webhook endpoints for current tenant' })
  async listEndpoints(@CurrentTenant() tenantId: string) {
    return this.webhookService.listEndpoints(tenantId || 'system');
  }

  @Get(':id/logs')
  @ApiBearerAuth()
  @RequirePermissions('webhooks:read')
  @ApiOperation({ summary: 'Retrieve past delivery history logs for a webhook' })
  async getLogs(
    @Param('id') id: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.webhookService.getDeliveryLogs(id, tenantId || 'system');
  }

  @Post(':id/test')
  @ApiBearerAuth()
  @RequirePermissions('webhooks:create')
  @ApiOperation({ summary: 'Trigger a test webhook dispatch' })
  async testDispatch(
    @Param('id') id: string,
    @Body() payload: Record<string, any>,
  ) {
    return this.webhookService.simulateDelivery(id, 'webhook.test', payload || {});
  }
}
