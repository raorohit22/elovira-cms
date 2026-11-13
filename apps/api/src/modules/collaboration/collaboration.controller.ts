/**
 * @fileoverview Collaboration & Activity Feeds Controller (Module 36)
 * @module modules/collaboration/collaboration.controller
 * @description
 * RESTful API endpoints for record comments, @mentions, emoji reactions,
 * and unified chronological activity feeds.
 */

import { Controller, Post, Get, Delete, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { CollaborationService } from './collaboration.service';
import { AddCommentDto } from './dtos/add-comment.dto';
import { AddReactionDto } from './dtos/add-reaction.dto';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../common/types/auth.types';

@ApiTags('Collaboration & Activity Feeds (Module 36)')
@Controller('collaboration')
export class CollaborationController {
  constructor(private readonly collaborationService: CollaborationService) {}

  @Post('comments')
  @ApiBearerAuth()
  @RequirePermissions('collaboration:comment')
  @ApiOperation({ summary: 'Add a comment or internal note to a record' })
  async addComment(
    @Body() dto: AddCommentDto,
    @CurrentUser() user: AuthenticatedUser,
    @CurrentTenant() tenantId: string,
  ) {
    return this.collaborationService.addComment(dto, user.id, tenantId || 'system');
  }

  @Get('comments/:recordType/:recordId')
  @ApiBearerAuth()
  @RequirePermissions('collaboration:read')
  @ApiQuery({ name: 'includeInternal', required: false, type: Boolean })
  @ApiOperation({ summary: 'List threaded comments for a specific entity record' })
  async getRecordComments(
    @Param('recordType') recordType: string,
    @Param('recordId') recordId: string,
    @Query('includeInternal') includeInternal: string,
    @CurrentTenant() tenantId: string,
  ) {
    const isInternal = includeInternal !== 'false';
    return this.collaborationService.getRecordComments(recordType, recordId, tenantId || 'system', isInternal);
  }

  @Post('comments/:id/reactions')
  @ApiBearerAuth()
  @RequirePermissions('collaboration:react')
  @ApiOperation({ summary: 'Add an emoji reaction to a comment' })
  async addReaction(
    @Param('id') commentId: string,
    @Body() dto: AddReactionDto,
    @CurrentUser() user: AuthenticatedUser,
    @CurrentTenant() tenantId: string,
  ) {
    return this.collaborationService.addReaction(commentId, dto.emoji, user.id, tenantId || 'system');
  }

  @Delete('comments/:id/reactions/:emoji')
  @ApiBearerAuth()
  @RequirePermissions('collaboration:react')
  @ApiOperation({ summary: 'Remove an emoji reaction from a comment' })
  async removeReaction(
    @Param('id') commentId: string,
    @Param('emoji') emoji: string,
    @CurrentUser() user: AuthenticatedUser,
    @CurrentTenant() tenantId: string,
  ) {
    return this.collaborationService.removeReaction(commentId, emoji, user.id, tenantId || 'system');
  }

  @Get('activity/:recordType/:recordId')
  @ApiBearerAuth()
  @RequirePermissions('collaboration:read')
  @ApiOperation({ summary: 'Get activity feed for a specific record' })
  async getRecordActivity(
    @Param('recordType') recordType: string,
    @Param('recordId') recordId: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.collaborationService.getRecordActivityFeed(recordType, recordId, tenantId || 'system');
  }

  @Get('activity')
  @ApiBearerAuth()
  @RequirePermissions('collaboration:read')
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiOperation({ summary: 'Get tenant-wide recent activity stream' })
  async getTenantActivity(
    @Query('limit') limit: string,
    @CurrentTenant() tenantId: string,
  ) {
    const limitNum = limit ? parseInt(limit, 10) : 50;
    return this.collaborationService.getTenantActivityFeed(tenantId || 'system', limitNum);
  }
}
