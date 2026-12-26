import { Body, Controller, Delete, Get, Param, Patch, Post, Put } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequireAnyPermission, RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { AssetDto, StaffDto } from '../../repositories/hrm-assets.repository';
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
    return this.staffService.listStaff(RequestContext.getTenantId() || 'system');
  }

  @Post()
  @RequirePermissions('clinic:staff:write')
  @ApiOperation({ summary: 'Create clinic staff member' })
  async create(@Body() body: StaffDto) {
    return this.staffService.createStaff(RequestContext.getTenantId() || 'system', body);
  }

  @Patch(':id')
  @RequirePermissions('clinic:staff:write')
  @ApiOperation({ summary: 'Update clinic staff member' })
  async update(@Param('id') id: string, @Body() body: Partial<StaffDto>) {
    return this.staffService.updateStaff(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete(':id')
  @RequirePermissions('clinic:staff:write')
  @ApiOperation({ summary: 'Delete clinic staff member' })
  async remove(@Param('id') id: string) {
    return this.staffService.deleteStaff(RequestContext.getTenantId() || 'system', id);
  }
}

@ApiTags('Clinic: Departments')
@ApiBearerAuth()
@Controller(['clinic/departments', 'departments'])
export class DepartmentsController {
  constructor(private readonly staffService: StaffService) {}

  @Get()
  @RequireAnyPermission('masters.healthcare.read', 'clinic:staff:read')
  @ApiOperation({ summary: 'List clinic departments' })
  async list() {
    return this.staffService.listDepartments(RequestContext.getTenantId() || 'system');
  }

  @Post()
  @RequireAnyPermission('masters.healthcare.write', 'clinic:staff:write')
  async create(@Body() body: { code?: string; name: string; description?: string; status?: string }) {
    return this.staffService.createDepartment(RequestContext.getTenantId() || 'system', body);
  }

  @Patch(':id')
  @RequireAnyPermission('masters.healthcare.write', 'clinic:staff:write')
  async update(@Param('id') id: string, @Body() body: { code?: string; name?: string; description?: string; status?: string }) {
    return this.staffService.updateDepartment(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete(':id')
  @RequireAnyPermission('masters.healthcare.write', 'clinic:staff:write')
  async remove(@Param('id') id: string) {
    return this.staffService.deleteDepartment(RequestContext.getTenantId() || 'system', id);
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
    return this.staffService.listAssets(RequestContext.getTenantId() || 'system');
  }

  @Post()
  @RequirePermissions('clinic:staff:write')
  async create(@Body() body: AssetDto) {
    return this.staffService.createAsset(RequestContext.getTenantId() || 'system', body);
  }

  @Patch(':id')
  @RequirePermissions('clinic:staff:write')
  async update(@Param('id') id: string, @Body() body: Partial<AssetDto>) {
    return this.staffService.updateAsset(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete(':id')
  @RequirePermissions('clinic:staff:write')
  async remove(@Param('id') id: string) {
    return this.staffService.deleteAsset(RequestContext.getTenantId() || 'system', id);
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
  @RequireAnyPermission('masters.financial.read', 'clinic:staff:read')
  @ApiOperation({ summary: 'List expense categories' })
  async categories() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.staffService.listExpenseCategories(tenantId);
  }

  @Post('categories')
  @RequireAnyPermission('masters.financial.write', 'clinic:staff:write')
  @ApiOperation({ summary: 'Create or update an expense category' })
  async saveCategory(@Body() body: { id?: string; code?: string; name: string; status?: 'Active' | 'Inactive' }) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.staffService.saveExpenseCategory(tenantId, body);
  }

  @Delete('categories/:id')
  @RequireAnyPermission('masters.financial.write', 'clinic:staff:write')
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
  @RequireAnyPermission('masters.healthcare.read', 'clinic:staff:read')
  designations() {
    return this.staffService.listDesignations(RequestContext.getTenantId() || 'system');
  }

  @Post('designation')
  @RequireAnyPermission('masters.healthcare.write', 'clinic:staff:write')
  createDesignation(@Body() body: { code?: string; name: string; department: string; type?: string; description?: string; status?: string }) {
    return this.staffService.createDesignation(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('designation/:id')
  @RequireAnyPermission('masters.healthcare.write', 'clinic:staff:write')
  updateDesignation(@Param('id') id: string, @Body() body: { code?: string; name?: string; department?: string; type?: string; description?: string; status?: string }) {
    return this.staffService.updateDesignation(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('designation/:id')
  @RequireAnyPermission('masters.healthcare.write', 'clinic:staff:write')
  deleteDesignation(@Param('id') id: string) {
    return this.staffService.deleteDesignation(RequestContext.getTenantId() || 'system', id);
  }

  @Get('attendance')
  @RequirePermissions('clinic:staff:read')
  attendance() {
    return this.staffService.listAttendance(RequestContext.getTenantId() || 'system');
  }

  @Put('attendance')
  @RequirePermissions('clinic:staff:write')
  upsertAttendance(@Body() body: { employeeId: string; date: string; status: string }) {
    return this.staffService.upsertAttendance(RequestContext.getTenantId() || 'system', body);
  }

  @Get('leaves')
  @RequirePermissions('clinic:staff:read')
  leaves() {
    return this.staffService.listLeaves(RequestContext.getTenantId() || 'system');
  }

  @Post('leaves')
  @RequirePermissions('clinic:staff:write')
  createLeave(@Body() body: { employeeId: string; leaveTypeId: string; fromDate: string; toDate: string; totalDays: number; durationType?: string; reason?: string }) {
    return this.staffService.createLeave(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('leaves/:id')
  @RequirePermissions('clinic:staff:write')
  updateLeave(@Param('id') id: string, @Body() body: { status: string; approvedBy?: string }) {
    return this.staffService.updateLeaveStatus(RequestContext.getTenantId() || 'system', id, body.status, body.approvedBy);
  }

  @Delete('leaves/:id')
  @RequirePermissions('clinic:staff:write')
  deleteLeave(@Param('id') id: string) {
    return this.staffService.deleteLeave(RequestContext.getTenantId() || 'system', id);
  }

  @Get('leave-types')
  @RequirePermissions('clinic:staff:read')
  leaveTypes() {
    return this.staffService.listLeaveTypes(RequestContext.getTenantId() || 'system');
  }

  @Post('leave-types')
  @RequirePermissions('clinic:staff:write')
  createLeaveType(@Body() body: { name: string; maxDaysPerYear: number; isUnpaid?: boolean; description?: string; status?: string }) {
    return this.staffService.createLeaveType(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('leave-types/:id')
  @RequirePermissions('clinic:staff:write')
  updateLeaveType(@Param('id') id: string, @Body() body: { name?: string; maxDaysPerYear?: number; status?: string; description?: string }) {
    return this.staffService.updateLeaveType(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('leave-types/:id')
  @RequirePermissions('clinic:staff:write')
  deleteLeaveType(@Param('id') id: string) {
    return this.staffService.deleteLeaveType(RequestContext.getTenantId() || 'system', id);
  }

  @Get('holidays')
  @RequirePermissions('clinic:staff:read')
  holidays() {
    return this.staffService.listHolidays(RequestContext.getTenantId() || 'system');
  }

  @Post('holidays')
  @RequirePermissions('clinic:staff:write')
  createHoliday(@Body() body: { name: string; date: string; day?: string; description?: string; status?: string }) {
    return this.staffService.createHoliday(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('holidays/:id')
  @RequirePermissions('clinic:staff:write')
  updateHoliday(@Param('id') id: string, @Body() body: { name?: string; date?: string; day?: string; description?: string; status?: string }) {
    return this.staffService.updateHoliday(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('holidays/:id')
  @RequirePermissions('clinic:staff:write')
  deleteHoliday(@Param('id') id: string) {
    return this.staffService.deleteHoliday(RequestContext.getTenantId() || 'system', id);
  }

  @Get('payroll')
  @RequirePermissions('clinic:staff:read')
  payroll() {
    return this.staffService.listPayroll(RequestContext.getTenantId() || 'system');
  }

  @Post('payroll')
  @RequirePermissions('clinic:staff:write')
  createPayroll(@Body() body: { employeeId: string; baseSalary: number; netPay: number; status?: string }) {
    return this.staffService.createPayrollSlip(RequestContext.getTenantId() || 'system', body);
  }

  @Delete('payroll/:id')
  @RequirePermissions('clinic:staff:write')
  deletePayroll(@Param('id') id: string) {
    return this.staffService.deletePayrollSlip(RequestContext.getTenantId() || 'system', id);
  }
}
