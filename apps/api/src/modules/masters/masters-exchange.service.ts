/**
 * @fileoverview Master Data CSV Import / Export & Bulk Lifecycle Exchange Service
 * @module modules/masters/masters-exchange.service
 */

import { BadRequestException, ForbiddenException, Injectable, NotFoundException, Optional } from '@nestjs/common';
import type {
  MasterBulkStatusRequest,
  MasterBulkStatusResult,
  MasterCsvImportResult,
  MasterLifecycleStatus,
  MasterRegistryEntry,
} from '@elovira/contracts';
import type { AuthenticatedUser } from '../../common/types/auth.types';
import { hasAnyPermission } from '../../common/utils/permission-matcher';
import { AuditService } from '../audit/audit.service';
import { DataExchangeService } from '../data-exchange/data-exchange.service';
import { ReferenceDataService } from '../reference-data/reference-data.service';
import { parseCsvText, serializeObjectsToCsv } from './masters-csv.helper';
import { ClinicalCatalogMastersRepository } from './providers/clinical-catalog-masters.repository';
import { FinancialServiceMastersRepository } from './providers/financial-service-masters.repository';

@Injectable()
export class MastersExchangeService {
  constructor(
    private readonly refDataService: ReferenceDataService,
    @Optional() private readonly clinicalRepo?: ClinicalCatalogMastersRepository,
    @Optional() private readonly financialRepo?: FinancialServiceMastersRepository,
    @Optional() private readonly dataExchange?: DataExchangeService,
    @Optional() private readonly auditService?: AuditService,
  ) {}

  assertEntryPermission(entry: MasterRegistryEntry, candidates: readonly string[], user?: AuthenticatedUser): void {
    if (!user) throw new ForbiddenException('Authenticated user context required');
    if (user.isSuperAdmin || (user.permissions || []).includes('*')) return;
    if (!hasAnyPermission(user.permissions || [], candidates)) {
      throw new ForbiddenException(`Insufficient permissions for master '${entry.name}'`);
    }
  }

  /** Bulk-updates status strictly on eligible lookup masters where financial/clinical safety is preserved. */
  async bulkSetStatus(
    tenantId: string,
    entry: MasterRegistryEntry,
    dto: MasterBulkStatusRequest,
    actorId: string,
  ): Promise<MasterBulkStatusResult> {
    if (!entry.allowBulkStatus || entry.backingKind !== 'reference-table' || !entry.tableCode) {
      throw new BadRequestException(
        `Bulk status updates are disabled for '${entry.name}' to protect clinical/financial integrity.`,
      );
    }

    let updatedCount = 0;
    for (const idOrCode of dto.idsOrCodes) {
      try {
        await this.refDataService.setItemStatus(tenantId, entry.tableCode, idOrCode, dto.status as MasterLifecycleStatus);
        updatedCount += 1;
      } catch (err) {
        if (!(err instanceof NotFoundException)) throw err;
      }
    }

    await this.auditService?.log({
      explicitTenantId: tenantId,
      actorId,
      action: 'master.bulk_status_updated',
      resource: entry.key,
      details: { count: updatedCount, status: dto.status },
    }).catch(() => undefined);

    return { updatedCount, status: dto.status, masterKey: entry.key };
  }

  /** Serializes an authorized master catalog into RFC-4180 CSV bytes. */
  async exportMasterCsv(tenantId: string, entry: MasterRegistryEntry): Promise<{ filename: string; csv: string }> {
    if (entry.backingKind === 'reference-table' && entry.tableCode) {
      const items = await this.refDataService.getItems(tenantId, entry.tableCode);
      const csv = serializeObjectsToCsv(
        ['code', 'label', 'description', 'parentCode', 'sortOrder', 'status'],
        items.map((item) => ({ ...item })),
      );
      return { filename: `${entry.key}-master.csv`, csv };
    }

    const domainExport = await this.getDomainRowsForCsv(tenantId, entry.key);
    const csv = serializeObjectsToCsv(domainExport.headers, domainExport.rows);
    return { filename: `${entry.key}-master.csv`, csv };
  }

  /** Validates and optionally persists CSV master imports using dry-run inspection + DataExchange audit trail. */
  async importMasterCsv(
    tenantId: string,
    entry: MasterRegistryEntry,
    csvContent: string,
    dryRun: boolean,
    actorId: string,
  ): Promise<MasterCsvImportResult> {
    if (entry.backingKind !== 'reference-table' || !entry.tableCode) {
      throw new BadRequestException(`CSV import is currently enabled for standardized lookup catalogs; '${entry.name}' requires domain form validation.`);
    }

    const parsed = parseCsvText(csvContent);
    if (parsed.rows.length === 0) {
      throw new BadRequestException('CSV file contains no data rows.');
    }

    const job = this.dataExchange
      ? await this.dataExchange.startImportJob(tenantId, {
          entityType: entry.tableCode,
          format: 'csv',
          totalRows: parsed.rows.length,
          isDryRun: dryRun,
        })
      : null;

    const errors: Array<{ row: number; code?: string; message: string }> = [];
    let validRows = 0;
    let importedCount = 0;
    const seenCodes = new Set<string>();

    for (let idx = 0; idx < parsed.rows.length; idx += 1) {
      const rowNum = idx + 2;
      const r = parsed.rows[idx];
      const code = (r.code || '').trim().toUpperCase();
      const label = (r.label || '').trim();
      if (!code || !label) {
        errors.push({ row: rowNum, code: code || undefined, message: 'Missing required column value: code or label' });
        continue;
      }
      if (seenCodes.has(code)) {
        errors.push({ row: rowNum, code, message: `Duplicate code '${code}' within CSV batch` });
        continue;
      }
      seenCodes.add(code);
      validRows += 1;

      if (!dryRun) {
        try {
          await this.refDataService.upsertItem(tenantId, entry.tableCode, {
            code,
            label,
            description: r.description || undefined,
            parentCode: r.parentCode || undefined,
            sortOrder: r.sortOrder ? Number(r.sortOrder) || idx + 1 : idx + 1,
            status: (r.status === 'Inactive' || r.status === 'Archived') ? r.status : 'Active',
          });
          importedCount += 1;
        } catch (err) {
          errors.push({ row: rowNum, code, message: (err as Error).message });
        }
      }
    }

    if (job && this.dataExchange) {
      await this.dataExchange.processChunk(tenantId, job.id, parsed.rows).catch(() => undefined);
    }

    if (!dryRun && importedCount > 0) {
      await this.auditService?.log({
        explicitTenantId: tenantId,
        actorId,
        action: 'master.csv_imported',
        resource: entry.key,
        details: { totalRows: parsed.rows.length, importedCount, errorCount: errors.length },
      }).catch(() => undefined);
    }

    return {
      masterKey: entry.key,
      dryRun,
      totalRows: parsed.rows.length,
      validRows,
      importedCount,
      skippedCount: parsed.rows.length - (dryRun ? validRows : importedCount),
      errors,
    };
  }

  private async getDomainRowsForCsv(
    tenantId: string,
    key: string,
  ): Promise<{ headers: readonly string[]; rows: Array<Record<string, unknown>> }> {
    switch (key) {
      case 'pincodes': {
        const list = (await this.clinicalRepo?.listPincodes(tenantId)) || [];
        return { headers: ['code', 'areaName', 'districtName', 'cityName', 'stateName', 'countryCode', 'status'], rows: list.map((r) => ({ ...r })) };
      }
      case 'procedures': {
        const list = (await this.clinicalRepo?.listProceduresCatalog(tenantId)) || [];
        return { headers: ['code', 'name', 'category', 'snomedCptCode', 'specialtyName', 'defaultDurationMinutes', 'basePrice', 'status'], rows: list.map((r) => ({ ...r })) };
      }
      case 'uoms': {
        const list = (await this.clinicalRepo?.listUoms(tenantId)) || [];
        return { headers: ['uomCode', 'uomName', 'isInteger', 'description', 'status'], rows: list.map((r) => ({ ...r })) };
      }
      case 'payment-methods': {
        const list = (await this.financialRepo?.listPaymentMethods(tenantId)) || [];
        return { headers: ['code', 'name', 'methodType', 'requiresReference', 'status'], rows: list.map((r) => ({ ...r })) };
      }
      case 'expense-categories': {
        const list = (await this.financialRepo?.listExpenseCategories(tenantId)) || [];
        return { headers: ['code', 'name', 'glAccountCode', 'description', 'status'], rows: list.map((r) => ({ ...r })) };
      }
      case 'insurance-providers': {
        const list = (await this.financialRepo?.listInsuranceProviders(tenantId)) || [];
        return { headers: ['code', 'name', 'payerType', 'phone', 'email', 'claimTurnaroundDays', 'status'], rows: list.map((r) => ({ ...r })) };
      }
      case 'cancellation-reasons': {
        const list = (await this.financialRepo?.listCancellationReasons(tenantId)) || [];
        return { headers: ['code', 'reason', 'appliesTo', 'isRequired', 'status'], rows: list.map((r) => ({ ...r })) };
      }
      default:
        throw new BadRequestException(`CSV export is not configured on '${key}'; use its dedicated module endpoint.`);
    }
  }
}
