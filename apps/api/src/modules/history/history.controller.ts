/**
 * @fileoverview Record History, Revision Comparison & Rollback Controller (Module 35)
 * @module modules/history/history.controller
 * @description
 * RESTful interface for recording point-in-time snapshots, inspecting field diffs, and triggering rollbacks.
 */

import { Controller, Post, Get, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { RequestContext } from '../../common/context/request-context';
import { HistoryService } from './history.service';
import { CreateRevisionDto } from './dtos/create-revision.dto';

@ApiTags('History')
@ApiBearerAuth()
@Controller('history')
export class HistoryController {
  constructor(private readonly historyService: HistoryService) {}

  @Post('snapshots')
  @RequirePermissions('history:write')
  @ApiOperation({ summary: 'Capture an entity revision snapshot' })
  async recordSnapshot(@Body() dto: CreateRevisionDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    const userId = RequestContext.getUserId() || 'usr_system';
    return this.historyService.recordSnapshot(tenantId, userId, dto);
  }

  @Get(':entityType/:entityId')
  @RequirePermissions('history:read')
  @ApiOperation({ summary: 'Retrieve revision history for an entity' })
  async getRevisions(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.historyService.getRevisions(tenantId, entityType, entityId);
  }

  @Get(':entityType/:entityId/diff')
  @RequirePermissions('history:read')
  @ApiOperation({ summary: 'Compute field-level difference between two revisions' })
  async compareRevisions(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
    @Query('revA') revA: number,
    @Query('revB') revB: number,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.historyService.compareRevisions(tenantId, entityType, entityId, Number(revA), Number(revB));
  }

  @Post(':entityType/:entityId/rollback')
  @RequirePermissions('history:write')
  @ApiOperation({ summary: 'Rollback an entity to a previous revision' })
  async rollback(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
    @Body('revisionNumber') revisionNumber: number,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    const userId = RequestContext.getUserId() || 'usr_system';
    return this.historyService.rollbackToRevision(tenantId, entityType, entityId, Number(revisionNumber), userId);
  }
}
