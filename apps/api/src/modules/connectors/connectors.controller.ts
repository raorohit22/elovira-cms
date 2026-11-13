/**
 * @fileoverview Integration Engine, API Gateway & Connectors Controller (Module 28)
 * @module modules/connectors/connectors.controller
 * @description
 * RESTful interface for registering partner API connectors and testing request dispatches.
 */

import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { RequestContext } from '../../common/context/request-context';
import { ConnectorsService } from './connectors.service';
import { CreateConnectorDto } from './dtos/create-connector.dto';
import { DispatchRequestDto } from './dtos/dispatch-request.dto';

@ApiTags('Connectors')
@ApiBearerAuth()
@Controller('connectors')
export class ConnectorsController {
  constructor(private readonly connectorsService: ConnectorsService) {}

  @Post()
  @RequirePermissions('connectors:write')
  @ApiOperation({ summary: 'Register an external API connector' })
  async registerConnector(@Body() dto: CreateConnectorDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.connectorsService.registerConnector(tenantId, dto);
  }

  @Get()
  @RequirePermissions('connectors:read')
  @ApiOperation({ summary: 'List all connectors for caller tenant' })
  async listConnectors() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.connectorsService.listConnectors(tenantId);
  }

  @Post(':id/dispatch')
  @RequirePermissions('connectors:write')
  @ApiOperation({ summary: 'Dispatch a request through a configured connector' })
  async dispatch(
    @Param('id') id: string,
    @Body() dto: DispatchRequestDto,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.connectorsService.dispatch(tenantId, id, dto.endpoint, dto.method, dto.body);
  }

  @Get(':id/logs')
  @RequirePermissions('connectors:read')
  @ApiOperation({ summary: 'Retrieve dispatch execution history for a connector' })
  async getLogs(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.connectorsService.getExecutionLogs(tenantId, id);
  }
}
