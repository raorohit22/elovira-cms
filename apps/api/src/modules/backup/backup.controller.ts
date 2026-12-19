/**
 * @fileoverview Backup, Restore & Disaster Recovery Controller (Module 30)
 * @module modules/backup/backup.controller
 */

import { Body, Controller, Delete, Get, Param, Post, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { RequestContext } from '../../common/context/request-context';
import { buildContentDisposition } from '../documents/engine/content-disposition.helper';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { BackupService } from './backup.service';
import { CreateBackupDto } from './dtos/create-backup.dto';

@ApiTags('Backup')
@ApiBearerAuth()
@Controller('backup')
export class BackupController {
  constructor(private readonly backupService: BackupService) {}

  @Post('snapshots')
  @RequirePermissions('backup:write')
  @ApiOperation({ summary: 'Create a physical pg_dump database backup snapshot' })
  async createSnapshot(@Body() dto: CreateBackupDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.backupService.createSnapshot(tenantId, dto);
  }

  @Get('snapshots')
  @RequirePermissions('backup:read')
  @ApiOperation({ summary: 'List all backup snapshots for caller tenant' })
  async listSnapshots() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.backupService.listSnapshots(tenantId);
  }

  @Get('snapshots/:id/download')
  @RequirePermissions('backup:read')
  @ApiOperation({ summary: 'Download verified SQL backup snapshot archive' })
  async downloadSnapshot(@Param('id') id: string, @Res() res: Response) {
    const tenantId = RequestContext.getTenantId() || 'system';
    const result = await this.backupService.getSnapshotContent(tenantId, id);
    res.setHeader('Content-Type', 'application/sql');
    res.setHeader('Content-Disposition', buildContentDisposition('attachment', result.filename));
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(result.buffer);
  }

  @Delete('snapshots/:id')
  @RequirePermissions('backup:write')
  @ApiOperation({ summary: 'Delete a backup snapshot artifact' })
  async deleteSnapshot(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.backupService.deleteSnapshot(tenantId, id);
  }

  @Post('snapshots/:id/verify')
  @RequirePermissions('backup:write')
  @ApiOperation({ summary: 'Verify cryptographic SHA-256 checksum of a snapshot' })
  async verifySnapshot(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.backupService.verifySnapshot(tenantId, id);
  }

  @Post('snapshots/:id/simulate-restore')
  @RequirePermissions('backup:write')
  @ApiOperation({ summary: 'Simulate disaster recovery restore rehearsal into scratch database' })
  async simulateRestore(
    @Param('id') id: string,
    @Body() body?: { forceLiveDrill?: boolean },
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.backupService.simulateRestore(tenantId, id, {
      forceLiveDrill: body?.forceLiveDrill,
    });
  }

  @Post('prune')
  @RequirePermissions('backup:write')
  @ApiOperation({ summary: 'Prune aged backup snapshots exceeding retention threshold' })
  async pruneSnapshots() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.backupService.pruneOldSnapshots(tenantId);
  }
}
