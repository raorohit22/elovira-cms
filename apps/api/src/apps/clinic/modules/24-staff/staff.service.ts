import { Injectable, NotFoundException, Optional } from '@nestjs/common';
import { SettingsService } from '../../../../modules/settings/settings.service';
import { ClinicOperationsRepository } from '../../repositories/clinic-operations.repository';
import { ClinicRepository } from '../../repositories/clinic.repository';

export interface ExpenseCategoryEntry {
  id: string;
  name: string;
  code: string;
  status: 'Active' | 'Inactive';
}

const DEFAULT_EXPENSE_CATEGORIES: ExpenseCategoryEntry[] = [
  { id: 'cat_consumables', name: 'Medical Consumables', code: 'CONSUMABLES', status: 'Active' },
  { id: 'cat_laboratory', name: 'Laboratory Reagents', code: 'LABORATORY', status: 'Active' },
  { id: 'cat_facilities', name: 'Facility & Equipment Maintenance', code: 'FACILITIES', status: 'Active' },
  { id: 'cat_pharmacy', name: 'Pharmacy Cold-Chain Storage', code: 'PHARMACY', status: 'Active' },
  { id: 'cat_office', name: 'Administrative & Office Supplies', code: 'OFFICE', status: 'Active' },
];

const EXPENSE_CAT_SETTING_KEY = 'finance.expense_categories';

@Injectable()
export class StaffService {
  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly operationsRepository?: ClinicOperationsRepository,
    @Optional() private readonly settingsService?: SettingsService,
  ) {}

  async listStaff(tenantId: string) {
    return this.operationsRepository ? this.operationsRepository.listEmployees(tenantId) : [];
  }

  async listDepartments(tenantId: string) {
    return this.operationsRepository ? this.operationsRepository.listDepartments(tenantId) : [];
  }

  async listDesignations(tenantId: string) {
    return this.operationsRepository ? this.operationsRepository.listDesignations(tenantId) : [];
  }

  async listAttendance(tenantId: string) {
    return this.operationsRepository ? this.operationsRepository.listAttendance(tenantId) : [];
  }

  async listLeaves(tenantId: string) {
    return this.operationsRepository ? this.operationsRepository.listLeaves(tenantId) : [];
  }

  async listPayroll(tenantId: string) {
    return this.operationsRepository ? this.operationsRepository.listPayroll(tenantId) : [];
  }

  async listAssets(tenantId: string) {
    return this.operationsRepository ? this.operationsRepository.listAssets(tenantId) : [];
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
    const stored = (await this.settingsService?.getSetting(EXPENSE_CAT_SETTING_KEY, tenantId)) as ExpenseCategoryEntry[] | null;
    if (Array.isArray(stored) && stored.length > 0) return stored;
    return DEFAULT_EXPENSE_CATEGORIES;
  }

  async saveExpenseCategory(
    tenantId: string,
    dto: { id?: string; name: string; status?: 'Active' | 'Inactive' },
  ): Promise<ExpenseCategoryEntry> {
    const list = await this.listExpenseCategories(tenantId);
    const id = dto.id || `cat_${Date.now().toString(36)}`;
    const code = dto.name.trim().toUpperCase().replace(/[^A-Z0-9]+/g, '_');
    const entry: ExpenseCategoryEntry = { id, name: dto.name.trim(), code, status: dto.status || 'Active' };
    const next = list.some((c) => c.id === id) ? list.map((c) => (c.id === id ? entry : c)) : [entry, ...list];
    await this.settingsService?.setSetting({ key: EXPENSE_CAT_SETTING_KEY, value: next }, tenantId);
    return entry;
  }

  async deleteExpenseCategory(tenantId: string, id: string) {
    const list = await this.listExpenseCategories(tenantId);
    const next = list.filter((c) => c.id !== id);
    await this.settingsService?.setSetting({ key: EXPENSE_CAT_SETTING_KEY, value: next }, tenantId);
    return { deleted: true, id };
  }
}
