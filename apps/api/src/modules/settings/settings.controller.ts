import { Controller, Post, Put, Get, Param, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SettingsService } from './settings.service';
import { UpdateSettingDto } from './dtos/update-setting.dto';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';

@ApiTags('Configuration & Settings')
@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Post()
  @ApiBearerAuth()
  @RequirePermissions('settings:write')
  @ApiOperation({ summary: 'Update or create a tenant-scoped configuration setting' })
  async setSetting(
    @Body() dto: UpdateSettingDto,
    @CurrentTenant() tenantId: string,
  ) {
    return this.settingsService.setSetting(dto, tenantId || 'system');
  }

  @Put(':key')
  @ApiBearerAuth()
  @RequirePermissions('settings:write')
  @ApiOperation({ summary: 'Update or create a named tenant-scoped configuration setting' })
  async putSetting(
    @Param('key') key: string,
    @Body() body: { value: unknown; isEncrypted?: boolean; description?: string },
    @CurrentTenant() tenantId: string,
  ) {
    return this.settingsService.setSetting(
      { key, value: body.value, isEncrypted: body.isEncrypted, description: body.description },
      tenantId || 'system',
    );
  }

  @Get('ops/cache-stats')
  @ApiBearerAuth()
  @RequirePermissions('settings:read')
  @ApiOperation({ summary: 'Retrieve live cache and memory telemetry' })
  async getCacheStats(@CurrentTenant() tenantId: string) {
    return this.settingsService.getCacheStats(tenantId || 'system');
  }

  @Post('ops/cache-clear')
  @ApiBearerAuth()
  @RequirePermissions('settings:write')
  @ApiOperation({ summary: 'Clear transient server and settings caches' })
  async clearCache(@CurrentTenant() tenantId: string) {
    return this.settingsService.clearCache(tenantId || 'system');
  }

  @Get(':key')
  @ApiBearerAuth()
  @RequirePermissions('settings:read')
  @ApiOperation({ summary: 'Retrieve a specific setting value' })
  async getSetting(
    @Param('key') key: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.settingsService.getSetting(key, tenantId || 'system');
  }

  @Get()
  @ApiBearerAuth()
  @RequirePermissions('settings:read')
  @ApiOperation({ summary: 'List all settings in the current scope' })
  async listSettings(@CurrentTenant() tenantId: string) {
    return this.settingsService.listSettings(tenantId || 'system');
  }
}
