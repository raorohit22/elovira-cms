/**
 * @fileoverview Data Migration & Synchronization Controller (Module 34)
 * @module modules/migrations/migrations.controller
 * @description
 * RESTful interface for registering versioned migrations, triggering pipeline runs, and syncing checkpoints.
 */

import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { RequestContext } from '../../common/context/request-context';
import { MigrationsService } from './migrations.service';
import { CreateMigrationDto } from './dtos/create-migration.dto';
import { SaveCheckpointDto } from './dtos/save-checkpoint.dto';

@ApiTags('Migrations')
@ApiBearerAuth()
@Controller('migrations')
export class MigrationsController {
  constructor(private readonly migrationsService: MigrationsService) {}

  @Post()
  @RequirePermissions('migrations:write')
  @ApiOperation({ summary: 'Register a versioned migration plan' })
  async registerMigration(@Body() dto: CreateMigrationDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.migrationsService.registerMigration(tenantId, dto);
  }

  @Post(':id/execute')
  @RequirePermissions('migrations:write')
  @ApiOperation({ summary: 'Execute a registered migration plan' })
  async executeMigration(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.migrationsService.executeMigration(tenantId, id);
  }

  @Get()
  @RequirePermissions('migrations:read')
  @ApiOperation({ summary: 'List all migration plans for caller tenant' })
  async listMigrations() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.migrationsService.listMigrations(tenantId);
  }

  @Post('checkpoints')
  @RequirePermissions('migrations:write')
  @ApiOperation({ summary: 'Save remote data synchronization checkpoint cursor' })
  async saveCheckpoint(@Body() dto: SaveCheckpointDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.migrationsService.saveCheckpoint(tenantId, dto);
  }

  @Get('checkpoints/:source')
  @RequirePermissions('migrations:read')
  @ApiOperation({ summary: 'Get remote data synchronization checkpoint' })
  async getCheckpoint(@Param('source') source: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.migrationsService.getCheckpoint(tenantId, source);
  }
}
