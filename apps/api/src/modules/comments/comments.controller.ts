/**
 * @fileoverview Comments, Notes & Tagging Controller (Module 33)
 * @module modules/comments/comments.controller
 * @description
 * RESTful interface for posting comments, retrieving threads, and managing tag taxonomies.
 */

import { Controller, Post, Get, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { RequestContext } from '../../common/context/request-context';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dtos/create-comment.dto';
import { CreateTagDto } from './dtos/create-tag.dto';

@ApiTags('Comments')
@ApiBearerAuth()
@Controller('comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post()
  @RequirePermissions('comments:write')
  @ApiOperation({ summary: 'Create a comment or internal note on an entity' })
  async createComment(@Body() dto: CreateCommentDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    const authorId = RequestContext.getUserId() || 'usr_system';
    return this.commentsService.createComment(tenantId, authorId, dto);
  }

  @Get(':entityType/:entityId')
  @RequirePermissions('comments:read')
  @ApiOperation({ summary: 'Get all comments for an entity' })
  async getComments(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.commentsService.getComments(tenantId, entityType, entityId);
  }

  @Post('tags')
  @RequirePermissions('comments:write')
  @ApiOperation({ summary: 'Create a categorization tag' })
  async createTag(@Body() dto: CreateTagDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.commentsService.createTag(tenantId, dto);
  }

  @Get('tags')
  @RequirePermissions('comments:read')
  @ApiOperation({ summary: 'List all tags for caller tenant' })
  async listTags() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.commentsService.listTags(tenantId);
  }
}
