/**
 * @fileoverview Module, Package & Plugin Management Controller (Module 31)
 * @module modules/plugins/plugins.controller
 * @description
 * RESTful interface for installing plugin packages, managing lifecycle activation, and querying hooks.
 */

import { Controller, Post, Get, Patch, Delete, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { RequestContext } from '../../common/context/request-context';
import { PluginsService } from './plugins.service';
import { RegisterPluginDto } from './dtos/register-plugin.dto';

@ApiTags('Plugins')
@ApiBearerAuth()
@Controller('plugins')
export class PluginsController {
  constructor(private readonly pluginsService: PluginsService) {}

  @Post()
  @RequirePermissions('plugins:write')
  @ApiOperation({ summary: 'Install and register a new plugin package' })
  async installPlugin(@Body() dto: RegisterPluginDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.pluginsService.installPlugin(tenantId, dto);
  }

  @Get()
  @RequirePermissions('plugins:read')
  @ApiOperation({ summary: 'List all installed plugins for caller tenant' })
  async listPlugins() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.pluginsService.listPlugins(tenantId);
  }

  @Patch(':id/toggle')
  @RequirePermissions('plugins:write')
  @ApiOperation({ summary: 'Activate or disable an installed plugin' })
  async togglePlugin(
    @Param('id') id: string,
    @Body('activate') activate: boolean,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.pluginsService.togglePlugin(tenantId, id, activate);
  }

  @Delete(':id')
  @RequirePermissions('plugins:write')
  @ApiOperation({ summary: 'Uninstall a plugin package' })
  async uninstallPlugin(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    await this.pluginsService.uninstallPlugin(tenantId, id);
    return { success: true };
  }
}
