/**
 * @fileoverview REST API Controller for Support SLA Module (Wave 4.3)
 * @module modules/support/support.controller
 */

import { Controller, Post, Get, Body, Param, UseGuards } from '@nestjs/common';
import { SupportService } from './support.service';
import { CreateSlaPolicyDto } from './dtos/create-sla-policy.dto';
import { CreateTicketDto } from './dtos/create-ticket.dto';
import { AddCommentDto } from './dtos/add-comment.dto';
import { ResolveTicketDto } from './dtos/resolve-ticket.dto';
import { RequestContext } from '../../common/context/request-context';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';

@Controller('api/v1/support')
@UseGuards(RbacGuard)
export class SupportController {
  constructor(private readonly supportService: SupportService) {}

  @Post('slas')
  @RequirePermissions('support:manage')
  async createSlaPolicy(@Body() dto: CreateSlaPolicyDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.supportService.createSlaPolicy(tenantId, dto);
  }

  @Get('slas')
  @RequirePermissions('support:read')
  async listSlaPolicies() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.supportService.listSlaPolicies(tenantId);
  }

  @Post('tickets')
  @RequirePermissions('support:write')
  async createTicket(@Body() dto: CreateTicketDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.supportService.createTicket(tenantId, dto);
  }

  @Get('tickets')
  @RequirePermissions('support:read')
  async listTickets() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.supportService.listTickets(tenantId);
  }

  @Get('tickets/:id')
  @RequirePermissions('support:read')
  async getTicket(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.supportService.getTicket(tenantId, id);
  }

  @Post('tickets/:id/comments')
  @RequirePermissions('support:write')
  async addComment(@Param('id') id: string, @Body() dto: AddCommentDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.supportService.addComment(tenantId, id, dto);
  }

  @Post('tickets/:id/resolve')
  @RequirePermissions('support:write')
  async resolveTicket(@Param('id') id: string, @Body() dto: ResolveTicketDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.supportService.resolveTicket(tenantId, id, dto);
  }

  @Post('sla/evaluate')
  @RequirePermissions('support:manage')
  async evaluateSlaBreaches() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.supportService.evaluateSlaBreaches(tenantId);
  }
}
