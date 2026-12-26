import { Injectable, NotFoundException, Optional } from '@nestjs/common';
import { SettingsService } from '../../../../modules/settings/settings.service';
import { EventBusService } from '../../../../modules/events/event-bus.service';
import { FinancialServiceMastersRepository } from '../../../../modules/masters/providers/financial-service-masters.repository';
import { ClinicOperationsRepository } from '../../repositories/clinic-operations.repository';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { AssetDto, HrmAssetsRepository, StaffDto } from '../../repositories/hrm-assets.repository';

export interface ExpenseCategoryEntry {
  id: string;
  name: string;
  code: string;
  status: 'Active' | 'Inactive';
}

const EXPENSE_CAT_SETTING_KEY = 'finance.expense_categories';

@Injectable()
export class StaffService {
  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly operationsRepository?: ClinicOperationsRepository,
    @Optional() private readonly settingsService?: SettingsService,
    @Optional() private readonly hrmAssetsRepo?: HrmAssetsRepository,
    @Optional() private readonly eventBus?: EventBusService,
    @Optional() private readonly financialMastersRepo?: FinancialServiceMastersRepository,
  ) {}

  async listStaff(tenantId: string) {
    return this.operationsRepository ? this.operationsRepository.listEmployees(tenantId) : [];
  }

  async createStaff(tenantId: string, dto: StaffDto) {
    if (!this.hrmAssetsRepo) throw new NotFoundException('HRM repository unavailable');
    return this.hrmAssetsRepo.createStaff(tenantId, dto);
  }

  async updateStaff(tenantId: string, id: string, dto: Partial<StaffDto>) {
    if (!this.hrmAssetsRepo) throw new NotFoundException('HRM repository unavailable');
    return this.hrmAssetsRepo.updateStaff(tenantId, id, dto);
  }

  async deleteStaff(tenantId: string, id: string) {
    if (!this.hrmAssetsRepo) throw new NotFoundException('HRM repository unavailable');
    return this.hrmAssetsRepo.deleteStaff(tenantId, id);
  }

  async listDepartments(tenantId: string) {
    return this.operationsRepository ? this.operationsRepository.listDepartments(tenantId) : [];
  }

  async createDepartment(tenantId: string, dto: { code?: string; name: string; description?: string; status?: string }) {
    if (!this.hrmAssetsRepo) throw new NotFoundException('HRM repository unavailable');
    return this.hrmAssetsRepo.createDepartment(tenantId, dto);
  }

  async updateDepartment(tenantId: string, id: string, dto: { code?: string; name?: string; description?: string; status?: string }) {
    if (!this.hrmAssetsRepo) throw new NotFoundException('HRM repository unavailable');
    return this.hrmAssetsRepo.updateDepartment(tenantId, id, dto);
  }

  async deleteDepartment(tenantId: string, id: string) {
    if (!this.hrmAssetsRepo) throw new NotFoundException('HRM repository unavailable');
    return this.hrmAssetsRepo.deleteDepartment(tenantId, id);
  }

  async listDesignations(tenantId: string) {
    if (this.hrmAssetsRepo) return this.hrmAssetsRepo.listDesignations(tenantId);
    return this.operationsRepository ? this.operationsRepository.listDesignations(tenantId) : [];
  }

  async createDesignation(tenantId: string, dto: { name: string; department: string; type?: string; description?: string; status?: string }) {
    if (!this.hrmAssetsRepo) throw new NotFoundException('HRM repository unavailable');
    return this.hrmAssetsRepo.createDesignation(tenantId, dto);
  }

  async updateDesignation(tenantId: string, id: string, dto: { name?: string; department?: string; type?: string; description?: string; status?: string }) {
    if (!this.hrmAssetsRepo) throw new NotFoundException('HRM repository unavailable');
    return this.hrmAssetsRepo.updateDesignation(tenantId, id, dto);
  }

  async deleteDesignation(tenantId: string, id: string) {
    if (!this.hrmAssetsRepo) throw new NotFoundException('HRM repository unavailable');
    return this.hrmAssetsRepo.deleteDesignation(tenantId, id);
  }

  async listAttendance(tenantId: string) {
    return this.operationsRepository ? this.operationsRepository.listAttendance(tenantId) : [];
  }

  async upsertAttendance(tenantId: string, dto: { employeeId: string; date: string; status: string }) {
    if (!this.hrmAssetsRepo) throw new NotFoundException('HRM repository unavailable');
    return this.hrmAssetsRepo.upsertAttendance(tenantId, dto);
  }

  async listLeaves(tenantId: string) {
    return this.operationsRepository ? this.operationsRepository.listLeaves(tenantId) : [];
  }

  async createLeave(tenantId: string, dto: { employeeId: string; leaveTypeId: string; fromDate: string; toDate: string; totalDays: number; durationType?: string; reason?: string }) {
    if (!this.hrmAssetsRepo) throw new NotFoundException('HRM repository unavailable');
    const created = await this.hrmAssetsRepo.createLeave(tenantId, dto);
    this.eventBus?.publish(
      'clinic.leave.status_changed',
      { leaveId: String(created?.id || ''), employeeId: dto.employeeId, status: 'Pending' },
      tenantId,
    ).catch(() => undefined);
    return created;
  }

  async updateLeaveStatus(tenantId: string, id: string, status: string, approvedBy?: string) {
    if (!this.hrmAssetsRepo) throw new NotFoundException('HRM repository unavailable');
    const updated = await this.hrmAssetsRepo.updateLeaveStatus(tenantId, id, status, approvedBy);
    this.eventBus?.publish(
      'clinic.leave.status_changed',
      { leaveId: id, employeeUserId: updated?.employeeId ? String(updated.employeeId) : undefined, status },
      tenantId,
    ).catch(() => undefined);
    return updated;
  }

  async deleteLeave(tenantId: string, id: string) {
    if (!this.hrmAssetsRepo) throw new NotFoundException('HRM repository unavailable');
    return this.hrmAssetsRepo.deleteLeave(tenantId, id);
  }

  async listLeaveTypes(tenantId: string) {
    if (!this.hrmAssetsRepo) return [];
    return this.hrmAssetsRepo.listLeaveTypes(tenantId);
  }

  async createLeaveType(tenantId: string, dto: { name: string; maxDaysPerYear: number; isUnpaid?: boolean; description?: string; status?: string }) {
    if (!this.hrmAssetsRepo) throw new NotFoundException('HRM repository unavailable');
    return this.hrmAssetsRepo.createLeaveType(tenantId, dto);
  }

  async updateLeaveType(tenantId: string, id: string, dto: { name?: string; maxDaysPerYear?: number; status?: string; description?: string }) {
    if (!this.hrmAssetsRepo) throw new NotFoundException('HRM repository unavailable');
    return this.hrmAssetsRepo.updateLeaveType(tenantId, id, dto);
  }

  async deleteLeaveType(tenantId: string, id: string) {
    if (!this.hrmAssetsRepo) throw new NotFoundException('HRM repository unavailable');
    return this.hrmAssetsRepo.deleteLeaveType(tenantId, id);
  }

  async listHolidays(tenantId: string) {
    if (!this.hrmAssetsRepo) return [];
    return this.hrmAssetsRepo.listHolidays(tenantId);
  }

  async createHoliday(tenantId: string, dto: { name: string; date: string; day?: string; description?: string; status?: string }) {
    if (!this.hrmAssetsRepo) throw new NotFoundException('HRM repository unavailable');
    return this.hrmAssetsRepo.createHoliday(tenantId, dto);
  }

  async updateHoliday(tenantId: string, id: string, dto: { name?: string; date?: string; day?: string; description?: string; status?: string }) {
    if (!this.hrmAssetsRepo) throw new NotFoundException('HRM repository unavailable');
    return this.hrmAssetsRepo.updateHoliday(tenantId, id, dto);
  }

  async deleteHoliday(tenantId: string, id: string) {
    if (!this.hrmAssetsRepo) throw new NotFoundException('HRM repository unavailable');
    return this.hrmAssetsRepo.deleteHoliday(tenantId, id);
  }

  async listPayroll(tenantId: string) {
    return this.operationsRepository ? this.operationsRepository.listPayroll(tenantId) : [];
  }

  async createPayrollSlip(tenantId: string, dto: { employeeId: string; baseSalary: number; netPay: number; status?: string }) {
    if (!this.hrmAssetsRepo) throw new NotFoundException('HRM repository unavailable');
    return this.hrmAssetsRepo.createPayrollSlip(tenantId, dto);
  }

  async deletePayrollSlip(tenantId: string, id: string) {
    if (!this.hrmAssetsRepo) throw new NotFoundException('HRM repository unavailable');
    return this.hrmAssetsRepo.deletePayrollSlip(tenantId, id);
  }

  async listAssets(tenantId: string) {
    return this.operationsRepository ? this.operationsRepository.listAssets(tenantId) : [];
  }

  async createAsset(tenantId: string, dto: AssetDto) {
    if (!this.hrmAssetsRepo) throw new NotFoundException('HRM repository unavailable');
    return this.hrmAssetsRepo.createAsset(tenantId, dto);
  }

  async updateAsset(tenantId: string, id: string, dto: Partial<AssetDto>) {
    if (!this.hrmAssetsRepo) throw new NotFoundException('HRM repository unavailable');
    return this.hrmAssetsRepo.updateAsset(tenantId, id, dto);
  }

  async deleteAsset(tenantId: string, id: string) {
    if (!this.hrmAssetsRepo) throw new NotFoundException('HRM repository unavailable');
    return this.hrmAssetsRepo.deleteAsset(tenantId, id);
  }

  async listExpenses(tenantId: string) {
    return this.operationsRepository ? this.operationsRepository.listExpenses(tenantId) : [];
  }

  async createExpense(
    tenantId: string,
    dto: { purpose: string; category: string; department?: string; claimantName: string; claimantStaffId?: string; totalAmount: number; status?: string },
  ) {
    if (!this.operationsRepository) throw new NotFoundException('Operations repository unavailable');
    return this.operationsRepository.createExpense(tenantId, dto);
  }

  async updateExpense(
    tenantId: string,
    id: string,
    dto: { purpose?: string; category?: string; claimantName?: string; totalAmount?: number; status?: string },
  ) {
    if (!this.operationsRepository) throw new NotFoundException('Operations repository unavailable');
    const updated = await this.operationsRepository.updateExpense(tenantId, id, dto);
    if (!updated) throw new NotFoundException(`Expense claim '${id}' not found`);
    return updated;
  }

  async deleteExpense(tenantId: string, id: string) {
    if (!this.operationsRepository) throw new NotFoundException('Operations repository unavailable');
    const deleted = await this.operationsRepository.deleteExpense(tenantId, id);
    if (!deleted) throw new NotFoundException(`Expense claim '${id}' not found`);
    return { deleted: true, id };
  }

  async listExpenseCategories(tenantId: string): Promise<ExpenseCategoryEntry[]> {
    if (this.financialMastersRepo?.isDatabaseAvailable()) {
      const rows = await this.financialMastersRepo.listExpenseCategories(tenantId);
      if (rows.length > 0) {
        return rows.map((r) => ({ id: r.id, name: r.name, code: r.code, status: r.status === 'Active' ? 'Active' : 'Inactive' }));
      }
    }
    const stored = (await this.settingsService?.getSetting(EXPENSE_CAT_SETTING_KEY, tenantId)) as ExpenseCategoryEntry[] | null;
    return Array.isArray(stored) ? stored : [];
  }

  async saveExpenseCategory(
    tenantId: string,
    dto: { id?: string; code?: string; name: string; status?: 'Active' | 'Inactive' },
  ): Promise<ExpenseCategoryEntry> {
    if (this.financialMastersRepo?.isDatabaseAvailable()) {
      const saved = await this.financialMastersRepo.upsertExpenseCategory(
        tenantId,
        { code: dto.code, name: dto.name, status: dto.status || 'Active' },
        dto.id,
      );
      return { id: saved.id, name: saved.name, code: saved.code, status: saved.status === 'Active' ? 'Active' : 'Inactive' };
    }
    const list = await this.listExpenseCategories(tenantId);
    const id = dto.id || `cat_${Date.now().toString(36)}`;
    const code = (dto.code || dto.name).trim().toUpperCase().replace(/[^A-Z0-9]+/g, '_');
    const entry: ExpenseCategoryEntry = { id, name: dto.name.trim(), code, status: dto.status || 'Active' };
    const next = list.some((c) => c.id === id) ? list.map((c) => (c.id === id ? entry : c)) : [entry, ...list];
    await this.settingsService?.setSetting({ key: EXPENSE_CAT_SETTING_KEY, value: next }, tenantId);
    return entry;
  }

  async deleteExpenseCategory(tenantId: string, id: string) {
    if (this.financialMastersRepo?.isDatabaseAvailable()) {
      return this.financialMastersRepo.deleteExpenseCategory(tenantId, id);
    }
    const list = await this.listExpenseCategories(tenantId);
    const next = list.filter((c) => c.id !== id);
    await this.settingsService?.setSetting({ key: EXPENSE_CAT_SETTING_KEY, value: next }, tenantId);
    return { deleted: true, id };
  }
}
