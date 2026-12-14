/**
 * @fileoverview Security Operations, Rate Limiting & Threat Detection Controller (Module 37)
 * @module modules/security-ops/security-ops.controller
 * @description
 * RESTful interface for IP blocklist controls, incident alert logging, and SecOps triage.
 */

import { Controller, Post, Get, Patch, Delete, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RequirePermissions, RequireAnyPermission } from '../../common/decorators/require-permissions.decorator';
import { RequestContext } from '../../common/context/request-context';
import { SecurityOpsService } from './security-ops.service';
import { CreateIpRuleDto } from './dtos/create-ip-rule.dto';
import { CreateAlertDto } from './dtos/create-alert.dto';

@ApiTags('Security Operations')
@ApiBearerAuth()
@Controller('security-ops')
export class SecurityOpsController {
  constructor(private readonly securityOpsService: SecurityOpsService) {}

  @Post('ip-rules')
  @RequireAnyPermission('security:write', 'settings:write')
  @ApiOperation({ summary: 'Add an IP block or allow rule' })
  async addIpRule(@Body() dto: CreateIpRuleDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.securityOpsService.addIpRule(tenantId, dto);
  }

  @Get('ip-rules')
  @RequireAnyPermission('security:read', 'settings:read')
  @ApiOperation({ summary: 'List active IP rules' })
  async listIpRules() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.securityOpsService.listIpRules(tenantId);
  }

  @Get('ip-rules/check')
  @RequireAnyPermission('security:read', 'settings:read')
  @ApiOperation({ summary: 'Check if an IP address is blocked' })
  async checkIp(@Query('ip') ip: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    const isBlocked = await this.securityOpsService.isIpBlocked(tenantId, ip);
    return { ip, isBlocked };
  }

  @Patch('ip-rules/:id')
  @RequireAnyPermission('security:write', 'settings:write')
  @ApiOperation({ summary: 'Update an IP rule' })
  async updateIpRule(
    @Param('id') id: string,
    @Body() body: { ipAddress?: string; reason?: string; action?: 'block' | 'allow' },
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.securityOpsService.updateIpRule(tenantId, id, body);
  }

  @Delete('ip-rules/:id')
  @RequireAnyPermission('security:write', 'settings:write')
  @ApiOperation({ summary: 'Remove an IP rule' })
  async removeIpRule(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    await this.securityOpsService.removeIpRule(tenantId, id);
    return { success: true };
  }

  @Post('alerts')
  @RequireAnyPermission('security:write', 'settings:write')
  @ApiOperation({ summary: 'Log a security incident threat alert' })
  async recordSecurityAlert(@Body() dto: CreateAlertDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.securityOpsService.recordSecurityAlert(tenantId, dto);
  }

  @Get('alerts')
  @RequireAnyPermission('security:read', 'settings:read')
  @ApiOperation({ summary: 'List security alerts' })
  async listAlerts(@Query('unresolvedOnly') unresolvedOnly?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.securityOpsService.listAlerts(tenantId, unresolvedOnly === 'true');
  }

  @Patch('alerts/:id/resolve')
  @RequireAnyPermission('security:write', 'settings:write')
  @ApiOperation({ summary: 'Mark a security alert as resolved' })
  async resolveAlert(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.securityOpsService.resolveAlert(tenantId, id);
  }
}
