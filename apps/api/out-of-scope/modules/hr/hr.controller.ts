/**
 * @fileoverview REST API Controller for HR & Payroll Module (Wave 6)
 * @module modules/hr/hr.controller
 */

import { Controller, Post, Get, Patch, Body, Param, UseGuards } from '@nestjs/common';
import { HrService } from './hr.service';
import { CreateDepartmentDto } from './dtos/create-department.dto';
import { CreateEmployeeDto } from './dtos/create-employee.dto';
import { CreateShiftDto } from './dtos/create-shift.dto';
import { RecordAttendanceDto } from './dtos/record-attendance.dto';
import { CreateLeaveTypeDto } from './dtos/create-leave-type.dto';
import { AllocateLeaveDto } from './dtos/allocate-leave.dto';
import { ApplyLeaveDto } from './dtos/apply-leave.dto';
import { CreateSalaryStructureDto } from './dtos/create-salary-structure.dto';
import { ProcessPayrollDto } from './dtos/process-payroll.dto';
import { RequestContext } from '../../common/context/request-context';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';

@Controller('api/v1/hr')
@UseGuards(RbacGuard)
export class HrController {
  constructor(private readonly hrService: HrService) {}

  @Post('departments')
  @RequirePermissions('hr:manage')
  async createDepartment(@Body() dto: CreateDepartmentDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.hrService.createDepartment(tenantId, dto);
  }

  @Post('employees')
  @RequirePermissions('hr:write')
  async createEmployee(@Body() dto: CreateEmployeeDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.hrService.createEmployee(tenantId, dto);
  }

  @Get('employees')
  @RequirePermissions('hr:read')
  async listEmployees() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.hrService.listEmployees(tenantId);
  }

  @Get('employees/:id')
  @RequirePermissions('hr:read')
  async getEmployee(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.hrService.getEmployee(tenantId, id);
  }

  @Post('shifts')
  @RequirePermissions('hr:manage')
  async createShift(@Body() dto: CreateShiftDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.hrService.createShift(tenantId, dto);
  }

  @Post('attendance')
  @RequirePermissions('hr:write')
  async recordAttendance(@Body() dto: RecordAttendanceDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.hrService.recordAttendance(tenantId, dto);
  }

  @Post('leave-types')
  @RequirePermissions('hr:manage')
  async createLeaveType(@Body() dto: CreateLeaveTypeDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.hrService.createLeaveType(tenantId, dto);
  }

  @Post('leave-allocations')
  @RequirePermissions('hr:manage')
  async allocateLeave(@Body() dto: AllocateLeaveDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.hrService.allocateLeave(tenantId, dto);
  }

  @Post('leave-applications')
  @RequirePermissions('hr:write')
  async applyLeave(@Body() dto: ApplyLeaveDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.hrService.applyLeave(tenantId, dto);
  }

  @Post('leave-applications/:id/approve')
  @RequirePermissions('hr:manage')
  async approveLeave(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.hrService.approveLeave(tenantId, id, 'manager_auth');
  }

  @Post('salary-structures')
  @RequirePermissions('hr:manage')
  async setSalaryStructure(@Body() dto: CreateSalaryStructureDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.hrService.setSalaryStructure(tenantId, dto);
  }

  @Post('payroll/process')
  @RequirePermissions('hr:manage')
  async processPayroll(@Body() dto: ProcessPayrollDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.hrService.processPayroll(tenantId, dto);
  }
}
