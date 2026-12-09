/**
 * @fileoverview Localization, Internationalization & Currency Controller (Module 20)
 * @module modules/localization/localization.controller
 */

import { Controller, Post, Get, Put, Patch, Delete, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { RequestContext } from '../../common/context/request-context';
import { LocalizationService } from './localization.service';
import { RegisterLocaleDto } from './dtos/register-locale.dto';
import { UpsertTranslationDto } from './dtos/upsert-translation.dto';
import { RegisterCurrencyDto } from './dtos/register-currency.dto';

@ApiTags('Localization')
@ApiBearerAuth()
@Controller('localization')
export class LocalizationController {
  constructor(private readonly localizationService: LocalizationService) {}

  @Post('locales')
  @RequirePermissions('localization:write')
  @ApiOperation({ summary: 'Register or update a supported locale' })
  async registerLocale(@Body() dto: RegisterLocaleDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.localizationService.registerLocale(tenantId, dto);
  }

  @Get('locales')
  @RequirePermissions('localization:read')
  @ApiOperation({ summary: 'List all supported locales for caller tenant' })
  async listLocales() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.localizationService.listLocales(tenantId);
  }

  @Patch('locales/:code/default')
  @RequirePermissions('localization:write')
  @ApiOperation({ summary: 'Set default active locale for tenant' })
  async setDefaultLocale(@Param('code') code: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.localizationService.setDefaultLocale(tenantId, code);
  }

  @Delete('locales/:code')
  @RequirePermissions('localization:write')
  @ApiOperation({ summary: 'Delete a configured locale' })
  async deleteLocale(@Param('code') code: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.localizationService.deleteLocale(tenantId, code);
  }

  @Post('translations')
  @RequirePermissions('localization:write')
  @ApiOperation({ summary: 'Upsert translations for a namespace key' })
  async upsertTranslation(@Body() dto: UpsertTranslationDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    await this.localizationService.upsertTranslation(tenantId, dto);
    return { success: true };
  }

  @Public()
  @Get('dictionary')
  @ApiOperation({ summary: 'Retrieve full translation dictionary for requested locale and optional namespace' })
  async getDictionary(
    @Query('locale') locale = 'en-US',
    @Query('namespace') namespace?: string,
    @Query('tenantId') rawTenantId?: string,
  ) {
    const tenantId = RequestContext.getTenantId() || rawTenantId || 'system';
    return this.localizationService.getDictionary(tenantId, locale, namespace);
  }

  @Get('translate')
  @RequirePermissions('localization:read')
  @ApiOperation({ summary: 'Translate key into requested locale with variable interpolation' })
  async translate(
    @Query('namespace') namespace: string,
    @Query('key') key: string,
    @Query('locale') locale: string,
    @Query('params') rawParams?: string,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    let params: Record<string, string | number> | undefined;
    if (rawParams) {
      try {
        params = JSON.parse(rawParams) as Record<string, string | number>;
      } catch {
        params = undefined;
      }
    }
    const text = await this.localizationService.translateAsync(tenantId, namespace, key, locale, params);
    return { text };
  }

  @Post('currencies')
  @RequirePermissions('localization:write')
  @ApiOperation({ summary: 'Register a currency and its base exchange rate' })
  async registerCurrency(@Body() dto: RegisterCurrencyDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.localizationService.registerCurrency(tenantId, dto);
  }

  @Get('currencies')
  @RequirePermissions('localization:read')
  @ApiOperation({ summary: 'List registered tenant currencies' })
  async listCurrencies() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.localizationService.listCurrencies(tenantId);
  }

  @Delete('currencies/:code')
  @RequirePermissions('localization:write')
  @ApiOperation({ summary: 'Delete a registered currency' })
  async deleteCurrency(@Param('code') code: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.localizationService.deleteCurrency(tenantId, code);
  }

  @Get('currencies/convert')
  @RequirePermissions('localization:read')
  @ApiOperation({ summary: 'Convert amount between currencies' })
  convert(
    @Query('amount') amount: number,
    @Query('from') from: string,
    @Query('to') to: string,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    const converted = this.localizationService.convertCurrency(tenantId, Number(amount), from, to);
    const formatted = this.localizationService.formatCurrency(tenantId, converted, to);
    return { amount: converted, formatted };
  }

  @Get('settings')
  @RequirePermissions('localization:read')
  @ApiOperation({ summary: 'Retrieve regional formatting preferences for tenant' })
  async getSettings() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.localizationService.getSettings(tenantId);
  }

  @Put('settings')
  @RequirePermissions('localization:write')
  @ApiOperation({ summary: 'Update regional formatting preferences for tenant' })
  async updateSettings(@Body() body: Record<string, string>) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.localizationService.updateSettings(tenantId, body);
  }
}
