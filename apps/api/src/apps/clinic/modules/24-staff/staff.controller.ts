import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { StaffService } from './staff.service';

@ApiTags('Clinic: 24. Staff & Access')
@ApiBearerAuth()
@Controller(['clinic/staff', 'staff'])
export class StaffController {
  constructor(private readonly staffService: StaffService) {}

  @Get()
  @RequirePermissions('clinic:staff:read')
  @ApiOperation({ summary: 'List clinic medical and administrative staff members' })
  async list() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.staffService.listStaff(tenantId);
  }
}

@ApiTags('Clinic: Departments')
@ApiBearerAuth()
@Controller(['clinic/departments', 'departments'])
export class DepartmentsController {
  constructor(private readonly staffService: StaffService) {}

  @Get()
  @RequirePermissions('clinic:staff:read')
  @ApiOperation({ summary: 'List clinic departments' })
  async list() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.staffService.listDepartments(tenantId);
  }
}

@ApiTags('Clinic: Assets & Equipment')
@ApiBearerAuth()
@Controller(['clinic/assets', 'assets'])
export class AssetsController {
  constructor(private readonly staffService: StaffService) {}

  @Get()
  @RequirePermissions('clinic:staff:read')
  @ApiOperation({ summary: 'List clinical fixed assets and medical devices' })
  async list() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.staffService.listAssets(tenantId);
  }
}

@ApiTags('Clinic: Expenses')
@ApiBearerAuth()
@Controller(['clinic/expenses', 'expenses'])
export class ExpensesController {
  constructor(private readonly staffService: StaffService) {}

  @Get()
  @RequirePermissions('clinic:staff:read')
  @ApiOperation({ summary: 'List operational expense claims and procurement requests' })
  async list() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.staffService.listExpenses(tenantId);
  }

  @Post()
  @RequirePermissions('clinic:staff:write')
  @ApiOperation({ summary: 'Create a clinic expense claim' })
  async create(
    @Body() body: { purpose: string; category: string; department?: string; claimantName: string; claimantStaffId?: string; totalAmount: number; status?: string },
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.staffService.createExpense(tenantId, body);
  }

  @Patch(':id')
  @RequirePermissions('clinic:staff:write')
  @ApiOperation({ summary: 'Update a clinic expense claim' })
  async update(
    @Param('id') id: string,
    @Body() body: { purpose?: string; category?: string; claimantName?: string; totalAmount?: number; status?: string },
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.staffService.updateExpense(tenantId, id, body);
  }

  @Delete(':id')
  @RequirePermissions('clinic:staff:write')
  @ApiOperation({ summary: 'Delete a clinic expense claim' })
  async remove(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.staffService.deleteExpense(tenantId, id);
  }

  @Get('categories')
  @RequirePermissions('clinic:staff:read')
  @ApiOperation({ summary: 'List expense categories' })
  async categories() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.staffService.listExpenseCategories(tenantId);
  }

  @Post('categories')
  @RequirePermissions('clinic:staff:write')
  @ApiOperation({ summary: 'Create or update an expense category' })
  async saveCategory(@Body() body: { id?: string; name: string; status?: 'Active' | 'Inactive' }) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.staffService.saveExpenseCategory(tenantId, body);
  }

  @Delete('categories/:id')
  @RequirePermissions('clinic:staff:write')
  @ApiOperation({ summary: 'Delete an expense category' })
  async removeCategory(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.staffService.deleteExpenseCategory(tenantId, id);
  }
}

@ApiTags('Clinic: HRM Operations')
@ApiBearerAuth()
@Controller(['clinic/hrm', 'hrm'])
export class HrmOperationsController {
  constructor(private readonly staffService: StaffService) {}

  @Get('designation')
  @RequirePermissions('clinic:staff:read')
  @ApiOperation({ summary: 'List staff designations' })
  async designations() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.staffService.listDesignations(tenantId);
  }

  @Get('attendance')
  @RequirePermissions('clinic:staff:read')
  @ApiOperation({ summary: 'List daily staff attendance logs' })
  async attendance() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.staffService.listAttendance(tenantId);
  }

  @Get('leaves')
  @RequirePermissions('clinic:staff:read')
  @ApiOperation({ summary: 'List staff leave applications' })
  async leaves() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.staffService.listLeaves(tenantId);
  }

  @Get('holidays')
  @RequirePermissions('clinic:staff:read')
  @ApiOperation({ summary: 'List annual official clinic holidays' })
  async holidays() {
    return [
      { id: 'hol_01', name: "New Year's Day", date: '2026-01-01', day: 'Thursday', status: 'Completed' },
      { id: 'hol_02', name: 'Memorial Day', date: '2026-05-25', day: 'Monday', status: 'Upcoming' },
      { id: 'hol_03', name: 'Independence Day', date: '2026-07-04', day: 'Saturday', status: 'Upcoming' },
      { id: 'hol_04', name: 'Labor Day', date: '2026-09-07', day: 'Monday', status: 'Upcoming' },
      { id: 'hol_05', name: 'Thanksgiving Day', date: '2026-11-26', day: 'Thursday', status: 'Upcoming' },
      { id: 'hol_06', name: 'Christmas Day', date: '2026-12-25', day: 'Friday', status: 'Upcoming' },
    ];
  }

  @Get('payroll')
  @RequirePermissions('clinic:staff:read')
  @ApiOperation({ summary: 'List monthly staff payroll salary slips' })
  async payroll() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.staffService.listPayroll(tenantId);
  }
}
