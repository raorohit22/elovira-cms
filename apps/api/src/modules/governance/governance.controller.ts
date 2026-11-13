/**
 * @fileoverview Privacy, Data Governance & Compliance Controller (Module 27)
 * @module modules/governance/governance.controller
 * @description
 * RESTful interface for user consent management and GDPR/CCPA Subject Access Requests.
 */

import { Controller, Post, Get, Patch, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { RequestContext } from '../../common/context/request-context';
import { GovernanceService } from './governance.service';
import { RecordConsentDto } from './dtos/record-consent.dto';
import { CreateSarDto } from './dtos/create-sar.dto';
import { SarStatus } from './governance.types';

@ApiTags('Governance')
@ApiBearerAuth()
@Controller('governance')
export class GovernanceController {
  constructor(private readonly governanceService: GovernanceService) {}

  @Post('consent')
  @RequirePermissions('governance:write')
  @ApiOperation({ summary: 'Record user consent grant or withdrawal' })
  async recordConsent(@Body() dto: RecordConsentDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.governanceService.recordConsent(tenantId, dto);
  }

  @Get('consent/:userId')
  @RequirePermissions('governance:read')
  @ApiOperation({ summary: 'Retrieve consent records for a user' })
  async getUserConsents(@Param('userId') userId: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.governanceService.getUserConsents(tenantId, userId);
  }

  @Post('sar')
  @RequirePermissions('governance:write')
  @ApiOperation({ summary: 'File a Subject Access Request (SAR)' })
  async createSubjectAccessRequest(@Body() dto: CreateSarDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.governanceService.createSubjectAccessRequest(tenantId, dto);
  }

  @Patch('sar/:id/status')
  @RequirePermissions('governance:write')
  @ApiOperation({ summary: 'Update Subject Access Request status' })
  async updateSarStatus(
    @Param('id') id: string,
    @Body('status') status: SarStatus,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.governanceService.updateSarStatus(tenantId, id, status);
  }
}
