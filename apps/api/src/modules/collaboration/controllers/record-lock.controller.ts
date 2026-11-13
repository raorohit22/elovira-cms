/**
 * @fileoverview Record Editing Locks Controller
 * @module modules/collaboration/controllers/record-lock.controller
 */

import { Controller, Post, Get, Body, Param, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RecordLockService } from '../services/record-lock.service';
import { AcquireLockDto, ReleaseLockDto } from '../dto/record-lock.dto';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import { CurrentTenant } from '../../../common/decorators/current-tenant.decorator';

@ApiTags('Collaborative Record Locks & Presence')
@ApiBearerAuth()
@Controller('collaboration/locks')
export class RecordLockController {
  constructor(private readonly lockService: RecordLockService) {}

  @Post('acquire')
  @RequirePermissions('collaboration:write')
  @ApiOperation({ summary: 'Acquire time-bound exclusive edit lock on a record' })
  acquireLock(
    @CurrentTenant() tenantId: string,
    @Req() req: { user?: { sub: string } },
    @Body() dto: AcquireLockDto,
  ) {
    const userId = req.user?.sub || 'usr_anonymous';
    return this.lockService.acquireLock(tenantId, dto.entityType, dto.recordId, userId, dto.ttlSeconds);
  }

  @Post('release')
  @RequirePermissions('collaboration:write')
  @ApiOperation({ summary: 'Release exclusive edit lock on a record' })
  releaseLock(
    @CurrentTenant() tenantId: string,
    @Req() req: { user?: { sub: string } },
    @Body() dto: ReleaseLockDto,
  ) {
    const userId = req.user?.sub || 'usr_anonymous';
    return this.lockService.releaseLock(tenantId, dto.entityType, dto.recordId, userId);
  }

  @Get(':entityType/:recordId')
  @RequirePermissions('collaboration:read')
  @ApiOperation({ summary: 'Inspect active edit lock status on a record' })
  getLockStatus(
    @CurrentTenant() tenantId: string,
    @Param('entityType') entityType: string,
    @Param('recordId') recordId: string,
  ) {
    return this.lockService.getLockStatus(tenantId, entityType, recordId);
  }
}
