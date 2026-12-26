/**
 * @fileoverview Centralized Enterprise Master Data Management (MDM) Service
 * @module modules/masters/masters.service
 */

import { Injectable, NotFoundException, Optional } from '@nestjs/common';
import type {
  MasterLifecycleStatus,
  MasterLookupOption,
  MasterRegistryCategoryGroup,
  MasterRegistryEntry,
  MasterRegistryResponse,
} from '@elovira/contracts';
import type { AuthenticatedUser } from '../../common/types/auth.types';
import { hasAnyPermission } from '../../common/utils/permission-matcher';
import { AuditService } from '../audit/audit.service';
import { ReferenceDataService } from '../reference-data/reference-data.service';
import type { CreateReferenceItemDto } from '../reference-data/dtos/create-item.dto';
import { MASTER_CATEGORIES, REFERENCE_MASTER_KEYS } from './masters.constants';
import { MASTER_REGISTRY_DEFINITIONS } from './masters.registry';
import { MastersCountsAndGuardsRepository } from './providers/masters-counts-and-guards.repository';
import { ClinicalCatalogMastersRepository } from './providers/clinical-catalog-masters.repository';
import { FinancialServiceMastersRepository } from './providers/financial-service-masters.repository';
import type {
  UpsertCancellationReasonDto,
  UpsertExpenseCategoryDto,
  UpsertInsuranceProviderDto,
  UpsertLabReferenceRangeDto,
  UpsertPaymentMethodDto,
  UpsertPincodeDto,
  UpsertProcedureCatalogDto,
  UpsertUomDto,
} from './dto/masters.dto';

@Injectable()
export class MastersService {
  constructor(
    private readonly refDataService: ReferenceDataService,
    private readonly countsAndGuards: MastersCountsAndGuardsRepository,
    @Optional() private readonly clinicalRepo?: ClinicalCatalogMastersRepository,
    @Optional() private readonly financialRepo?: FinancialServiceMastersRepository,
    @Optional() private readonly auditService?: AuditService,
  ) {}

  resolveEntry(masterKey: string): MasterRegistryEntry {
    const found = MASTER_REGISTRY_DEFINITIONS.find((m) => m.key === masterKey);
    if (!found || !found.isEnabled) {
      throw new NotFoundException(`Master registry entry '${masterKey}' not found`);
    }
    return { ...found, itemCount: 0 };
  }

  resolveTableCode(keyOrCode: string): string {
    const lower = keyOrCode.trim().toLowerCase();
    return REFERENCE_MASTER_KEYS[lower] || keyOrCode.trim().toUpperCase();
  }

  /** Builds permission-filtered category groups with live counts for the Header Masters Drawer. */
  async getRegistryForUser(tenantId: string, user?: AuthenticatedUser): Promise<MasterRegistryResponse> {
    const counts = await this.countsAndGuards.getLiveMasterCounts(tenantId);
    const granted = user?.permissions || [];
    const unrestricted = Boolean(user?.isSuperAdmin || granted.includes('*'));

    const visibleEntries: MasterRegistryEntry[] = MASTER_REGISTRY_DEFINITIONS
      .filter((def) => def.isEnabled && (unrestricted || hasAnyPermission(granted, def.permissions.read)))
      .map((def) => ({
        ...def,
        itemCount:
          def.backingKind === 'reference-table' && def.tableCode
            ? counts[`REF:${def.tableCode}`] || 0
            : counts[def.key] || 0,
      }));

    const categories: MasterRegistryCategoryGroup[] = MASTER_CATEGORIES
      .map((cat) => ({
        category: cat.category,
        label: cat.label,
        description: cat.description,
        icon: cat.icon,
        items: visibleEntries.filter((entry) => entry.category === cat.category),
      }))
      .filter((group) => group.items.length > 0);

    return {
      totalMasters: visibleEntries.length,
      totalCategories: categories.length,
      categories,
    };
  }

  async searchRegistry(tenantId: string, query: string, user?: AuthenticatedUser): Promise<MasterRegistryEntry[]> {
    const registry = await this.getRegistryForUser(tenantId, user);
    const needle = query.trim().toLowerCase();
    const all = registry.categories.flatMap((c) => c.items);
    if (!needle) return all;
    return all.filter(
      (item) =>
        item.name.toLowerCase().includes(needle)
        || item.categoryLabel.toLowerCase().includes(needle)
        || item.description.toLowerCase().includes(needle),
    );
  }

  async listLookup(
    tenantId: string,
    keyOrCode: string,
    activeOnly = false,
    parentCode?: string,
  ): Promise<MasterLookupOption[]> {
    const tableCode = this.resolveTableCode(keyOrCode);
    const items = await this.refDataService.getItems(tenantId, tableCode, activeOnly, parentCode);
    return items.map((item) => ({
      id: item.id,
      code: item.code,
      label: item.label,
      description: item.description,
      parentCode: item.parentCode,
      sortOrder: item.sortOrder,
      isActive: item.isActive,
      status: item.status,
      isGlobalShared: item.isGlobalShared,
      isSystemShared: Boolean(item.isGlobalShared && item.tenantId === 'system' && tenantId !== 'system'),
      tenantId: item.tenantId,
      metadata: item.metadata,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    }));
  }

  async upsertLookup(tenantId: string, keyOrCode: string, dto: CreateReferenceItemDto) {
    const tableCode = this.resolveTableCode(keyOrCode);
    return this.refDataService.upsertItem(tenantId, tableCode, dto);
  }

  async updateLookup(tenantId: string, keyOrCode: string, idOrCode: string, dto: Partial<CreateReferenceItemDto>) {
    const tableCode = this.resolveTableCode(keyOrCode);
    return this.refDataService.updateItem(tenantId, tableCode, idOrCode, dto);
  }

  async setLookupStatus(
    tenantId: string,
    keyOrCode: string,
    idOrCode: string,
    status: MasterLifecycleStatus,
  ) {
    const tableCode = this.resolveTableCode(keyOrCode);
    return this.refDataService.setItemStatus(tenantId, tableCode, idOrCode, status);
  }

  async deleteLookup(tenantId: string, keyOrCode: string, idOrCode: string) {
    const tableCode = this.resolveTableCode(keyOrCode);
    const current = await this.refDataService.getItem(tenantId, tableCode, idOrCode);
    if (!current) {
      throw new NotFoundException(`Lookup item '${idOrCode}' not found in ${tableCode}`);
    }
    await this.countsAndGuards.assertLookupNotReferenced(tenantId, tableCode, current.code, current.label);
    return this.refDataService.deleteItem(tenantId, tableCode, idOrCode);
  }

  async listPincodes(tenantId: string) {
    return this.clinicalRepo ? this.clinicalRepo.listPincodes(tenantId) : [];
  }

  async savePincode(tenantId: string, dto: UpsertPincodeDto, actorId: string, existingId?: string) {
    const saved = await this.clinicalRepo!.upsertPincode(tenantId, dto, existingId);
    await this.logDomainAudit(tenantId, actorId, existingId ? 'master.pincode.updated' : 'master.pincode.created', 'pincodes', saved.id, saved);
    return saved;
  }

  async deletePincode(tenantId: string, id: string, actorId: string) {
    const res = await this.clinicalRepo!.deletePincode(tenantId, id);
    await this.logDomainAudit(tenantId, actorId, 'master.pincode.deleted', 'pincodes', id, res);
    return res;
  }

  async listProcedures(tenantId: string) {
    return this.clinicalRepo ? this.clinicalRepo.listProceduresCatalog(tenantId) : [];
  }

  async saveProcedure(tenantId: string, dto: UpsertProcedureCatalogDto, actorId: string, existingId?: string) {
    const saved = await this.clinicalRepo!.upsertProcedureCatalog(tenantId, dto, existingId);
    await this.logDomainAudit(tenantId, actorId, existingId ? 'master.procedure.updated' : 'master.procedure.created', 'procedures', saved.id, saved);
    return saved;
  }

  async deleteProcedure(tenantId: string, id: string, actorId: string) {
    const res = await this.clinicalRepo!.deleteProcedureCatalog(tenantId, id);
    await this.logDomainAudit(tenantId, actorId, 'master.procedure.deleted', 'procedures', id, res);
    return res;
  }

  async listUoms(tenantId: string) {
    return this.clinicalRepo ? this.clinicalRepo.listUoms(tenantId) : [];
  }

  async saveUom(tenantId: string, dto: UpsertUomDto, actorId: string, existingId?: string) {
    const saved = await this.clinicalRepo!.upsertUom(tenantId, dto, existingId);
    await this.logDomainAudit(tenantId, actorId, existingId ? 'master.uom.updated' : 'master.uom.created', 'uoms', saved.id, saved);
    return saved;
  }

  async deleteUom(tenantId: string, id: string, actorId: string) {
    const res = await this.clinicalRepo!.deleteUom(tenantId, id);
    await this.logDomainAudit(tenantId, actorId, 'master.uom.deleted', 'uoms', id, res);
    return res;
  }

  async listReferenceRanges(tenantId: string, labTestId?: string) {
    return this.clinicalRepo ? this.clinicalRepo.listLabReferenceRanges(tenantId, labTestId) : [];
  }

  async saveReferenceRange(tenantId: string, dto: UpsertLabReferenceRangeDto, actorId: string, existingId?: string) {
    const saved = await this.clinicalRepo!.upsertLabReferenceRange(tenantId, dto, existingId);
    await this.logDomainAudit(tenantId, actorId, existingId ? 'master.ref_range.updated' : 'master.ref_range.created', 'reference-ranges', saved.id, saved);
    return saved;
  }

  async deleteReferenceRange(tenantId: string, id: string, actorId: string) {
    const res = await this.clinicalRepo!.deleteLabReferenceRange(tenantId, id);
    await this.logDomainAudit(tenantId, actorId, 'master.ref_range.deleted', 'reference-ranges', id, res);
    return res;
  }

  async listPaymentMethods(tenantId: string) {
    return this.financialRepo ? this.financialRepo.listPaymentMethods(tenantId) : [];
  }

  async savePaymentMethod(tenantId: string, dto: UpsertPaymentMethodDto, actorId: string, existingId?: string) {
    const saved = await this.financialRepo!.upsertPaymentMethod(tenantId, dto, existingId);
    await this.logDomainAudit(tenantId, actorId, existingId ? 'master.payment_method.updated' : 'master.payment_method.created', 'payment-methods', saved.id, saved);
    return saved;
  }

  async deletePaymentMethod(tenantId: string, id: string, actorId: string) {
    const res = await this.financialRepo!.deletePaymentMethod(tenantId, id);
    await this.logDomainAudit(tenantId, actorId, 'master.payment_method.deleted', 'payment-methods', id, res);
    return res;
  }

  async listExpenseCategories(tenantId: string) {
    return this.financialRepo ? this.financialRepo.listExpenseCategories(tenantId) : [];
  }

  async saveExpenseCategory(tenantId: string, dto: UpsertExpenseCategoryDto, actorId: string, existingId?: string) {
    const saved = await this.financialRepo!.upsertExpenseCategory(tenantId, dto, existingId);
    await this.logDomainAudit(tenantId, actorId, existingId ? 'master.expense_category.updated' : 'master.expense_category.created', 'expense-categories', saved.id, saved);
    return saved;
  }

  async deleteExpenseCategory(tenantId: string, id: string, actorId: string) {
    const res = await this.financialRepo!.deleteExpenseCategory(tenantId, id);
    await this.logDomainAudit(tenantId, actorId, 'master.expense_category.deleted', 'expense-categories', id, res);
    return res;
  }

  async listInsuranceProviders(tenantId: string) {
    return this.financialRepo ? this.financialRepo.listInsuranceProviders(tenantId) : [];
  }

  async saveInsuranceProvider(tenantId: string, dto: UpsertInsuranceProviderDto, actorId: string, existingId?: string) {
    const saved = await this.financialRepo!.upsertInsuranceProvider(tenantId, dto, existingId);
    await this.logDomainAudit(tenantId, actorId, existingId ? 'master.insurance_provider.updated' : 'master.insurance_provider.created', 'insurance-providers', saved.id, saved);
    return saved;
  }

  async deleteInsuranceProvider(tenantId: string, id: string, actorId: string) {
    const res = await this.financialRepo!.deleteInsuranceProvider(tenantId, id);
    await this.logDomainAudit(tenantId, actorId, 'master.insurance_provider.deleted', 'insurance-providers', id, res);
    return res;
  }

  async listCancellationReasons(tenantId: string) {
    return this.financialRepo ? this.financialRepo.listCancellationReasons(tenantId) : [];
  }

  async saveCancellationReason(tenantId: string, dto: UpsertCancellationReasonDto, actorId: string, existingId?: string) {
    const saved = await this.financialRepo!.upsertCancellationReason(tenantId, dto, existingId);
    await this.logDomainAudit(tenantId, actorId, existingId ? 'master.cancellation_reason.updated' : 'master.cancellation_reason.created', 'cancellation-reasons', saved.id, saved);
    return saved;
  }

  async deleteCancellationReason(tenantId: string, id: string, actorId: string) {
    const res = await this.financialRepo!.deleteCancellationReason(tenantId, id);
    await this.logDomainAudit(tenantId, actorId, 'master.cancellation_reason.deleted', 'cancellation-reasons', id, res);
    return res;
  }

  private async logDomainAudit(
    tenantId: string,
    actorId: string,
    action: string,
    resource: string,
    resourceId: string,
    payload: unknown,
  ): Promise<void> {
    if (!this.auditService) return;
    await this.auditService.log({
      explicitTenantId: tenantId,
      actorId: actorId || 'system',
      action,
      resource,
      resourceId,
      afterState: payload as Record<string, unknown>,
    }).catch(() => undefined);
  }
}
