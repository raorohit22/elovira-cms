/**
 * @fileoverview REST API Controller for Transactional Outbox (ADR-BM-04)
 * @module modules/outbox/outbox.controller
 */

import { Controller, Post, Get, UseGuards, Query } from '@nestjs/common';
import { OutboxService } from './outbox.service';
import { RequestContext } from '../../common/context/request-context';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';

@Controller('api/v1/outbox')
@UseGuards(RbacGuard)
export class OutboxController {
  constructor(private readonly outboxService: OutboxService) {}

  @Post('process')
  @RequirePermissions('system:manage')
  async processOutbox(@Query('batchLimit') batchLimit?: string) {
    const limit = batchLimit ? parseInt(batchLimit, 10) : 50;
    return this.outboxService.processPendingEvents(limit);
  }

  @Get('metrics')
  @RequirePermissions('system:read')
  async getMetrics() {
    const tenantId = RequestContext.getTenantId();
    return this.outboxService.getMetrics(tenantId);
  }

  @Get('events')
  @RequirePermissions('system:read')
  async listEvents() {
    const tenantId = RequestContext.getTenantId();
    return this.outboxService.listEvents(tenantId);
  }
}
