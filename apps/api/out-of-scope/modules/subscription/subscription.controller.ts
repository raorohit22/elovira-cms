import { Controller, Post, Get, Body, Param, Headers, Query, UsePipes, ValidationPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader, ApiParam } from '@nestjs/swagger';
import { SubscriptionService } from './subscription.service';
import { CreateSubscriptionPlanDto } from './dtos/create-subscription-plan.dto';
import { CreateSubscriptionDto } from './dtos/create-subscription.dto';
import { UpgradeSubscriptionDto } from './dtos/upgrade-subscription.dto';
import { ProcessBillingRunDto } from './dtos/process-billing-run.dto';
import { RecordPaymentFailureDto } from './dtos/record-payment-failure.dto';

@ApiTags('Subscriptions & Recurring Billing')
@ApiHeader({ name: 'x-tenant-id', required: false, description: 'Target tenant identifier' })
@Controller('subscriptions')
@UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
export class SubscriptionController {
  constructor(private readonly subscriptionService: SubscriptionService) {}

  @Post('plans')
  @ApiOperation({ summary: 'Create a new subscription plan' })
  async createPlan(
    @Headers('x-tenant-id') tenantId: string = 'default',
    @Body() dto: CreateSubscriptionPlanDto,
  ) {
    return this.subscriptionService.createPlan(tenantId, dto);
  }

  @Get('plans')
  @ApiOperation({ summary: 'List all subscription plans for tenant' })
  async listPlans(@Headers('x-tenant-id') tenantId: string = 'default') {
    return this.subscriptionService.listPlans(tenantId);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new customer subscription' })
  async createSubscription(
    @Headers('x-tenant-id') tenantId: string = 'default',
    @Body() dto: CreateSubscriptionDto,
  ) {
    return this.subscriptionService.createSubscription(tenantId, dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve subscription by ID' })
  @ApiParam({ name: 'id', description: 'Subscription ID' })
  async getSubscription(
    @Headers('x-tenant-id') tenantId: string = 'default',
    @Param('id') id: string,
  ) {
    return this.subscriptionService.getSubscription(tenantId, id);
  }

  @Post(':id/upgrade')
  @ApiOperation({ summary: 'Upgrade or downgrade subscription with prorated adjustment' })
  @ApiParam({ name: 'id', description: 'Subscription ID' })
  async upgradeSubscription(
    @Headers('x-tenant-id') tenantId: string = 'default',
    @Param('id') id: string,
    @Body() dto: UpgradeSubscriptionDto,
  ) {
    return this.subscriptionService.upgradeSubscription(tenantId, id, dto);
  }

  @Post(':id/cancel')
  @ApiOperation({ summary: 'Cancel a subscription immediately or at period end' })
  @ApiParam({ name: 'id', description: 'Subscription ID' })
  async cancelSubscription(
    @Headers('x-tenant-id') tenantId: string = 'default',
    @Param('id') id: string,
    @Query('immediately') immediately?: string,
  ) {
    return this.subscriptionService.cancelSubscription(tenantId, id, immediately === 'true');
  }

  @Post('billing-run')
  @ApiOperation({ summary: 'Execute recurring billing batch run' })
  async processBillingRun(
    @Headers('x-tenant-id') tenantId: string = 'default',
    @Body() dto: ProcessBillingRunDto,
  ) {
    const asOf = dto.asOfDate ? new Date(dto.asOfDate) : undefined;
    return this.subscriptionService.processBillingRun(tenantId, asOf);
  }

  @Post('invoices/:invoiceId/failure')
  @ApiOperation({ summary: 'Record payment failure and apply dunning retry policy' })
  @ApiParam({ name: 'invoiceId', description: 'Subscription Invoice ID' })
  async handlePaymentFailure(
    @Headers('x-tenant-id') tenantId: string = 'default',
    @Param('invoiceId') invoiceId: string,
    @Body() dto: RecordPaymentFailureDto,
  ) {
    return this.subscriptionService.handlePaymentFailure(tenantId, invoiceId, dto);
  }
}
