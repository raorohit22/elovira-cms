import { Controller, Get, Query } from '@nestjs/common';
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
  @RequirePermissions('clinic:read')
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
  @RequirePermissions('clinic:read')
  @ApiOperation({ summary: 'List hospital and clinic departments' })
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
  @RequirePermissions('clinic:read')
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
  @RequirePermissions('clinic:read')
  @ApiOperation({ summary: 'List operational expense claims and procurement requests' })
  async list() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.staffService.listExpenses(tenantId);
  }

  @Get('categories')
  @RequirePermissions('clinic:read')
  @ApiOperation({ summary: 'List expense categories' })
  async categories() {
    return [
      { id: 'cat_consumables', name: 'Medical Consumables', code: 'CONSUMABLES', status: 'Active' },
      { id: 'cat_laboratory', name: 'Laboratory Reagents', code: 'LABORATORY', status: 'Active' },
      { id: 'cat_facilities', name: 'Facility & Equipment Maintenance', code: 'FACILITIES', status: 'Active' },
      { id: 'cat_pharmacy', name: 'Pharmacy Cold-Chain Storage', code: 'PHARMACY', status: 'Active' },
      { id: 'cat_office', name: 'Administrative & Office Supplies', code: 'OFFICE', status: 'Active' },
    ];
  }
}

@ApiTags('Clinic: HRM Operations')
@ApiBearerAuth()
@Controller(['clinic/hrm', 'hrm'])
export class HrmOperationsController {
  constructor(private readonly staffService: StaffService) {}

  @Get('designation')
  @RequirePermissions('clinic:read')
  @ApiOperation({ summary: 'List staff designations' })
  async designations() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.staffService.listDesignations(tenantId);
  }

  @Get('attendance')
  @RequirePermissions('clinic:read')
  @ApiOperation({ summary: 'List daily staff attendance logs' })
  async attendance() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.staffService.listAttendance(tenantId);
  }

  @Get('leaves')
  @RequirePermissions('clinic:read')
  @ApiOperation({ summary: 'List staff leave applications' })
  async leaves() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.staffService.listLeaves(tenantId);
  }

  @Get('holidays')
  @RequirePermissions('clinic:read')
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
  @RequirePermissions('clinic:read')
  @ApiOperation({ summary: 'List monthly staff payroll salary slips' })
  async payroll() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.staffService.listPayroll(tenantId);
  }
}
