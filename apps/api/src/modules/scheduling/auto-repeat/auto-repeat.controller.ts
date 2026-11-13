/**
 * @fileoverview Auto-Repeat & Recurring Document Controller
 * @module modules/scheduling/auto-repeat/auto-repeat.controller
 */

import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AutoRepeatService } from './auto-repeat.service';
import { CreateAutoRepeatDto } from './dto/create-auto-repeat.dto';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import { CurrentTenant } from '../../../common/decorators/current-tenant.decorator';

@ApiTags('Auto-Repeat & Recurring Documents')
@ApiBearerAuth()
@Controller('scheduling/auto-repeat')
export class AutoRepeatController {
  constructor(private readonly autoRepeatService: AutoRepeatService) {}

  @Post()
  @RequirePermissions('scheduling:write')
  @ApiOperation({ summary: 'Register an automated recurring document schedule' })
  createRule(@CurrentTenant() tenantId: string, @Body() dto: CreateAutoRepeatDto) {
    return this.autoRepeatService.createRule(tenantId, dto);
  }

  @Post(':id/execute')
  @RequirePermissions('scheduling:write')
  @ApiOperation({ summary: 'Trigger execution of a recurring document schedule' })
  executeRule(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.autoRepeatService.executeRule(tenantId, id);
  }

  @Get()
  @RequirePermissions('scheduling:read')
  @ApiOperation({ summary: 'List all recurring document schedules for tenant' })
  listRules(@CurrentTenant() tenantId: string) {
    return this.autoRepeatService.listRules(tenantId);
  }
}
