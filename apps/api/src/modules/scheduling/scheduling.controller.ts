/**
 * @fileoverview Scheduling & Time Management Controller (Module 19)
 * @module modules/scheduling/scheduling.controller
 * @description
 * Exposes RESTful endpoints for scheduled job definitions, execution tracking,
 * and working-hours calendar management with strict tenant-isolation.
 */

import { Controller, Post, Get, Patch, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequirePermissions, RequireAnyPermission } from '../../common/decorators/require-permissions.decorator';
import { RequestContext } from '../../common/context/request-context';
import { SchedulingService } from './scheduling.service';
import { RegisterTaskDto } from './dtos/register-task.dto';
import { ConfigureCalendarDto } from './dtos/configure-calendar.dto';
import { ScheduleExecutionStatus } from './scheduling.types';

@ApiTags('Scheduling')
@ApiBearerAuth()
@Controller('scheduling')
export class SchedulingController {
  constructor(private readonly schedulingService: SchedulingService) {}

  @Post('tasks')
  @RequireAnyPermission('scheduling:write', 'settings:write')
  @ApiOperation({ summary: 'Register a new scheduled task' })
  async registerTask(@Body() dto: RegisterTaskDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.schedulingService.registerTask(tenantId, dto);
  }

  @Get('tasks')
  @RequireAnyPermission('scheduling:read', 'settings:read')
  @ApiOperation({ summary: 'List all scheduled tasks for caller tenant' })
  async listTasks() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.schedulingService.listTasks(tenantId);
  }

  @Patch('tasks/:id/toggle')
  @RequireAnyPermission('scheduling:write', 'settings:write')
  @ApiOperation({ summary: 'Enable or disable a scheduled task' })
  async toggleTask(@Param('id') id: string, @Body('isActive') isActive: boolean) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.schedulingService.toggleTask(tenantId, id, isActive);
  }

  @Post('tasks/:id/executions')
  @RequireAnyPermission('scheduling:write', 'settings:write')
  @ApiOperation({ summary: 'Audit a task execution run' })
  async recordExecution(
    @Param('id') id: string,
    @Body('status') status: ScheduleExecutionStatus,
    @Body('durationMs') durationMs: number,
    @Body('output') output?: string,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.schedulingService.recordExecution(tenantId, id, status, durationMs, output);
  }

  @Get('tasks/:id/executions')
  @RequirePermissions('scheduling:read')
  @ApiOperation({ summary: 'Retrieve execution history for a task' })
  async getExecutionHistory(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.schedulingService.getExecutionHistory(tenantId, id);
  }

  @Post('calendar')
  @RequirePermissions('scheduling:write')
  @ApiOperation({ summary: 'Configure business calendar and working hours' })
  async configureCalendar(@Body() dto: ConfigureCalendarDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.schedulingService.configureCalendar(tenantId, dto);
  }

  @Get('calendar')
  @RequirePermissions('scheduling:read')
  @ApiOperation({ summary: 'Get current operational business calendar' })
  async getCalendar() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.schedulingService.getCalendar(tenantId);
  }

  @Get('calendar/check')
  @RequirePermissions('scheduling:read')
  @ApiOperation({ summary: 'Check if a specific timestamp is within business hours' })
  async checkBusinessTime(@Query('timestamp') timestamp?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    const targetDate = timestamp ? new Date(timestamp) : new Date();
    return this.schedulingService.isBusinessTime(tenantId, targetDate);
  }
}
