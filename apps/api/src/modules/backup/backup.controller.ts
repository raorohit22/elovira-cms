/**
 * @fileoverview Backup, Restore & Disaster Recovery Controller (Module 30)
 * @module modules/backup/backup.controller
 * @description
 * RESTful interface for triggering snapshots, verifying integrity, pruning retention,
 * and testing restore rehearsals.
 */

import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { RequestContext } from '../../common/context/request-context';
import { BackupService } from './backup.service';
import { CreateBackupDto } from './dtos/create-backup.dto';

@ApiTags('Backup')
@ApiBearerAuth()
@Controller('backup')
export class BackupController {
  constructor(private readonly backupService: BackupService) {}

  @Post('snapshots')
  @RequirePermissions('backup:write')
  @ApiOperation({ summary: 'Create a database backup snapshot' })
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

  @Post('snapshots/:id/verify')
  @RequirePermissions('backup:write')
  @ApiOperation({ summary: 'Verify cryptographic checksum of a snapshot' })
  async verifySnapshot(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.backupService.verifySnapshot(tenantId, id);
  }

  @Post('snapshots/:id/simulate-restore')
  @RequirePermissions('backup:write')
  @ApiOperation({ summary: 'Simulate disaster recovery restore rehearsal' })
  async simulateRestore(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.backupService.simulateRestore(tenantId, id);
  }

  @Post('prune')
  @RequirePermissions('backup:write')
  @ApiOperation({ summary: 'Prune aged backup snapshots exceeding retention threshold' })
  async pruneSnapshots() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.backupService.pruneOldSnapshots(tenantId);
  }
}
