/**
 * @fileoverview Hierarchy and Organization Tree Controller
 * @module modules/hierarchy/hierarchy.controller
 * @description
 * RESTful API endpoints for managing multi-tenant organizational hierarchies, departments,
 * cost centers, and nested relational structures using the Nested Set Model.
 */

import { Controller, Post, Get, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { NestedSetService } from './nested-set.service';
import { CreateHierarchyNodeDto } from './dtos/create-node.dto';
import { MoveHierarchyNodeDto } from './dtos/move-node.dto';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';

@ApiTags('Hierarchy & Organizational Trees')
@Controller('hierarchy')
export class HierarchyController {
  constructor(private readonly hierarchyService: NestedSetService) {}

  @Post()
  @ApiBearerAuth()
  @RequirePermissions('hierarchy:create')
  @ApiOperation({ summary: 'Create a new node within the organizational hierarchy' })
  async createNode(
    @Body() dto: CreateHierarchyNodeDto,
    @CurrentTenant() tenantId: string,
  ) {
    return this.hierarchyService.createNode(dto, tenantId || 'system');
  }

  @Get('tree')
  @ApiBearerAuth()
  @RequirePermissions('hierarchy:read')
  @ApiOperation({ summary: 'Retrieve the complete nested JSON tree for current tenant' })
  async getTree(@CurrentTenant() tenantId: string) {
    return this.hierarchyService.getTreeHierarchy(tenantId || 'system');
  }

  @Get(':id')
  @ApiBearerAuth()
  @RequirePermissions('hierarchy:read')
  @ApiOperation({ summary: 'Get a single hierarchy node by ID' })
  async getNode(
    @Param('id') id: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.hierarchyService.getNode(id, tenantId || 'system');
  }

  @Get(':id/subtree')
  @ApiBearerAuth()
  @RequirePermissions('hierarchy:read')
  @ApiOperation({ summary: 'Get all descendants under this node (O(1) range query)' })
  async getSubtree(
    @Param('id') id: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.hierarchyService.getSubtree(id, tenantId || 'system');
  }

  @Get(':id/ancestors')
  @ApiBearerAuth()
  @RequirePermissions('hierarchy:read')
  @ApiOperation({ summary: 'Get breadcrumb path from root to this node' })
  async getAncestors(
    @Param('id') id: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.hierarchyService.getAncestors(id, tenantId || 'system');
  }

  @Put(':id/move')
  @ApiBearerAuth()
  @RequirePermissions('hierarchy:write')
  @ApiOperation({ summary: 'Relocate a node and its descendants to a new parent' })
  async moveNode(
    @Param('id') id: string,
    @Body() dto: MoveHierarchyNodeDto,
    @CurrentTenant() tenantId: string,
  ) {
    return this.hierarchyService.moveNode(id, dto.newParentId ?? null, tenantId || 'system');
  }

  @Delete(':id')
  @ApiBearerAuth()
  @RequirePermissions('hierarchy:delete')
  @ApiQuery({ name: 'cascade', required: false, type: Boolean })
  @ApiOperation({ summary: 'Delete a hierarchy node (with optional cascade)' })
  async deleteNode(
    @Param('id') id: string,
    @Query('cascade') cascade: string,
    @CurrentTenant() tenantId: string,
  ) {
    const isCascade = cascade === 'true' || cascade === '1';
    return this.hierarchyService.deleteNode(id, tenantId || 'system', isCascade);
  }

  @Post('rebuild')
  @ApiBearerAuth()
  @RequirePermissions('hierarchy:manage')
  @ApiOperation({ summary: 'Manually trigger recalculation of left/right bounds' })
  async rebuildTree(@CurrentTenant() tenantId: string) {
    return this.hierarchyService.rebuildTree(tenantId || 'system');
  }
}
