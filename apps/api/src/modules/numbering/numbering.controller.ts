/**
 * @fileoverview Sequential Numbering & Naming Series Controller (Module 26)
 * @module modules/numbering/numbering.controller
 * @description
 * RESTful interface for configuring auto-increment series and minting sequential identifiers.
 */

import { Controller, Post, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { RequestContext } from '../../common/context/request-context';
import { NumberingService } from './numbering.service';
import { ConfigureSeriesDto } from './dtos/configure-series.dto';

@ApiTags('Numbering')
@ApiBearerAuth()
@Controller('numbering')
export class NumberingController {
  constructor(private readonly numberingService: NumberingService) {}

  @Post('series')
  @RequirePermissions('numbering:write')
  @ApiOperation({ summary: 'Configure or update a naming series rule' })
  async configureSeries(@Body() dto: ConfigureSeriesDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.numberingService.configureSeries(tenantId, dto);
  }

  @Post('series/:key/next')
  @RequirePermissions('numbering:write')
  @ApiOperation({ summary: 'Atomically generate the next formatted sequence number' })
  async generateNextNumber(@Param('key') key: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    const number = await this.numberingService.generateNextNumber(tenantId, key);
    return { number };
  }

  @Post('series/:key/reset')
  @RequirePermissions('numbering:write')
  @ApiOperation({ summary: 'Manually reset the sequence counter of a series' })
  async resetSeries(
    @Param('key') key: string,
    @Body('startNumber') startNumber?: number,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    await this.numberingService.resetSeries(tenantId, key, startNumber);
    return { success: true };
  }
}
