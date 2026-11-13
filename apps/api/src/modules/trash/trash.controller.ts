/**
 * @fileoverview Entity Lifecycle, Soft Deletes & Trash Controller (Module 32)
 * @module modules/trash/trash.controller
 * @description
 * RESTful interface for inspecting soft-deleted records, atomic restoration, and permanent purges.
 */

import { Controller, Post, Get, Delete, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { RequestContext } from '../../common/context/request-context';
import { TrashService } from './trash.service';
import { SendToTrashDto } from './dtos/send-to-trash.dto';

@ApiTags('Trash')
@ApiBearerAuth()
@Controller('trash')
export class TrashController {
  constructor(private readonly trashService: TrashService) {}

  @Post()
  @RequirePermissions('trash:write')
  @ApiOperation({ summary: 'Move an entity to the trash bin' })
  async moveToTrash(@Body() dto: SendToTrashDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    const userId = RequestContext.getUserId() || 'usr_system';
    return this.trashService.moveToTrash(tenantId, userId, dto);
  }

  @Get()
  @RequirePermissions('trash:read')
  @ApiOperation({ summary: 'List all items in the trash bin' })
  async listTrash(@Query('entityType') entityType?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.trashService.listTrash(tenantId, entityType);
  }

  @Post(':id/restore')
  @RequirePermissions('trash:write')
  @ApiOperation({ summary: 'Restore a soft-deleted entity from the trash bin' })
  async restoreFromTrash(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    const payload = await this.trashService.restoreFromTrash(tenantId, id);
    return { success: true, restoredPayload: payload };
  }

  @Delete(':id/purge')
  @RequirePermissions('trash:write')
  @ApiOperation({ summary: 'Permanently purge a trash item' })
  async permanentPurge(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    await this.trashService.permanentPurge(tenantId, id);
    return { success: true };
  }

  @Delete('purge-all')
  @RequirePermissions('trash:write')
  @ApiOperation({ summary: 'Empty entire trash bin for caller tenant' })
  async emptyTrash() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.trashService.emptyTrash(tenantId);
  }
}
