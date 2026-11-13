/**
 * @fileoverview Task & Approval Management Controller (Module 9)
 * @module modules/tasks/tasks.controller
 * @description
 * RESTful API endpoints for managing operational tasks, status lifecycles,
 * task dependencies, and governance approval workflows.
 */

import { Controller, Post, Get, Put, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dtos/create-task.dto';
import { UpdateTaskStatusDto } from './dtos/update-task-status.dto';
import { CreateApprovalRequestDto } from './dtos/create-approval.dto';
import { DecideApprovalDto } from './dtos/decide-approval.dto';
import { TaskStatus } from './tasks.types';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../common/types/auth.types';

@ApiTags('Tasks & Approvals Management (Module 9)')
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  // ==========================================
  // TASK ENDPOINTS
  // ==========================================

  @Post()
  @ApiBearerAuth()
  @RequirePermissions('tasks:create')
  @ApiOperation({ summary: 'Create a new operational task' })
  async createTask(
    @Body() dto: CreateTaskDto,
    @CurrentUser() user: AuthenticatedUser,
    @CurrentTenant() tenantId: string,
  ) {
    return this.tasksService.createTask(dto, user.id, tenantId || 'system');
  }

  @Get()
  @ApiBearerAuth()
  @RequirePermissions('tasks:read')
  @ApiQuery({ name: 'assigneeId', required: false })
  @ApiQuery({ name: 'status', required: false, enum: ['pending', 'in_progress', 'completed', 'cancelled'] })
  @ApiOperation({ summary: 'List tasks with optional filters' })
  async listTasks(
    @Query('assigneeId') assigneeId: string,
    @Query('status') status: TaskStatus,
    @CurrentTenant() tenantId: string,
  ) {
    return this.tasksService.listTasks(tenantId || 'system', { assigneeId, status });
  }

  @Get(':id')
  @ApiBearerAuth()
  @RequirePermissions('tasks:read')
  @ApiOperation({ summary: 'Get task details by ID' })
  async getTask(
    @Param('id') id: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.tasksService.getTask(id, tenantId || 'system');
  }

  @Put(':id/status')
  @ApiBearerAuth()
  @RequirePermissions('tasks:write')
  @ApiOperation({ summary: 'Update task lifecycle status' })
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateTaskStatusDto,
    @CurrentUser() user: AuthenticatedUser,
    @CurrentTenant() tenantId: string,
  ) {
    return this.tasksService.updateTaskStatus(id, dto, user.id, tenantId || 'system');
  }

  // ==========================================
  // APPROVAL ENDPOINTS
  // ==========================================

  @Post('approvals')
  @ApiBearerAuth()
  @RequirePermissions('approvals:request')
  @ApiOperation({ summary: 'Submit a formal approval request' })
  async createApproval(
    @Body() dto: CreateApprovalRequestDto,
    @CurrentUser() user: AuthenticatedUser,
    @CurrentTenant() tenantId: string,
  ) {
    return this.tasksService.createApprovalRequest(dto, user.id, tenantId || 'system');
  }

  @Get('approvals')
  @ApiBearerAuth()
  @RequirePermissions('approvals:read')
  @ApiQuery({ name: 'approverId', required: false })
  @ApiOperation({ summary: 'List approval requests' })
  async listApprovals(
    @Query('approverId') approverId: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.tasksService.listApprovals(tenantId || 'system', approverId);
  }

  @Put('approvals/:id/decide')
  @ApiBearerAuth()
  @RequirePermissions('approvals:decide')
  @ApiOperation({ summary: 'Record approval decision (approved, rejected, escalated)' })
  async decideApproval(
    @Param('id') id: string,
    @Body() dto: DecideApprovalDto,
    @CurrentUser() user: AuthenticatedUser,
    @CurrentTenant() tenantId: string,
  ) {
    return this.tasksService.decideApproval(id, dto, user.id, tenantId || 'system');
  }
}
