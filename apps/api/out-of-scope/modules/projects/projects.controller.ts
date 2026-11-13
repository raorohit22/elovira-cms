/**
 * @fileoverview REST API Controller for Enterprise Project Management
 * @module modules/projects/projects.controller
 */

import { Controller, Post, Get, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { RequestContext } from '../../common/context/request-context';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { RbacGuard } from '../../common/guards/rbac.guard';
import {
  CreateProjectDto,
  CreateTaskDto,
  AddTaskDependencyDto,
  CreateActivityTypeDto,
  SubmitTimesheetDto,
  BillTimesheetDto,
} from './projects.dto';

@Controller('projects')
@UseGuards(RbacGuard)
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  @RequirePermissions('projects:write')
  async createProject(@Body() dto: CreateProjectDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.projectsService.createProject(tenantId, dto);
  }

  @Get(':id')
  @RequirePermissions('projects:read')
  async getProject(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.projectsService.getProject(tenantId, id);
  }

  @Post('tasks')
  @RequirePermissions('projects:write')
  async createTask(@Body() dto: CreateTaskDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.projectsService.createTask(tenantId, dto);
  }

  @Post('timesheets')
  @RequirePermissions('projects:write')
  async submitTimesheet(@Body() dto: SubmitTimesheetDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.projectsService.submitTimesheet(tenantId, dto);
  }

  @Post('timesheets/:id/bill')
  @RequirePermissions('projects:write')
  async billTimesheet(@Param('id') id: string, @Body() dto: BillTimesheetDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.projectsService.billTimesheet(tenantId, id, dto);
  }
}
