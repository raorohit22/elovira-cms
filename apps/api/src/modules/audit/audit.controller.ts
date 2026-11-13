/**
 * @fileoverview Security & Compliance Audit Controller (with Cryptographic Hash Chain)
 * @module modules/audit/audit.controller
 */

import { Controller, Get, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuditService } from './audit.service';
import { HashChainService } from './services/hash-chain.service';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';

@ApiTags('Audit, Compliance & Hash Chains')
@ApiBearerAuth()
@Controller('audit')
export class AuditController {
  constructor(
    private readonly auditService: AuditService,
    private readonly hashChainService: HashChainService,
  ) {}

  @Get()
  @RequirePermissions('audit:read')
  @ApiOperation({ summary: 'List security audit logs for the current tenant' })
  async getLogs(@CurrentTenant() tenantId: string) {
    return this.auditService.listLogs(tenantId || 'system');
  }

  @Post('hash-chain/block')
  @RequirePermissions('audit:write')
  @ApiOperation({ summary: 'Append a forward-linked cryptographic audit block' })
  async appendBlock(
    @CurrentTenant() tenantId: string,
    @Body() body: { payload: Record<string, unknown>; metadata?: Record<string, unknown> },
  ) {
    return this.hashChainService.appendBlock(tenantId, body.payload, body.metadata);
  }

  @Post('hash-chain/verify')
  @RequirePermissions('audit:read')
  @ApiOperation({ summary: 'Verify cryptographic hash integrity across the full audit chain' })
  async verifyChain(@CurrentTenant() tenantId: string) {
    return this.hashChainService.verifyChain(tenantId);
  }

  @Get('hash-chain')
  @RequirePermissions('audit:read')
  @ApiOperation({ summary: 'Retrieve full raw cryptographic audit blocks' })
  async getChain(@CurrentTenant() tenantId: string) {
    return this.hashChainService.getChain(tenantId);
  }
}
