/**
 * @fileoverview Shared Master Data Counts, Uniqueness & Referential Usage Guards
 * @module modules/masters/providers/masters-counts-and-guards.repository
 */

import { ConflictException, Injectable, NotFoundException, Optional } from '@nestjs/common';
import { DatabaseService } from '../../../infrastructure/database/database.service';

export interface TableQueryCountSpec {
  readonly key: string;
  readonly table: string;
  readonly includeShared?: boolean;
}

const DOMAIN_COUNT_QUERIES: readonly TableQueryCountSpec[] = [
  { key: 'countries', table: 'cln_countries', includeShared: true },
  { key: 'states', table: 'cln_states', includeShared: true },
  { key: 'cities', table: 'cln_cities', includeShared: true },
  { key: 'pincodes', table: 'cln_pincodes' },
  { key: 'specialties', table: 'cln_specializations' },
  { key: 'departments', table: 'hr_departments' },
  { key: 'designations', table: 'hr_designations' },
  { key: 'doctors-directory', table: 'cln_practitioners' },
  { key: 'diagnoses', table: 'cln_terminology_concepts', includeShared: true },
  { key: 'procedures', table: 'cln_procedures_catalog' },
  { key: 'medicines', table: 'cln_pharmacy_items' },
  { key: 'uoms', table: 'cat_uoms', includeShared: true },
  { key: 'suppliers', table: 'his_healthcare_suppliers' },
  { key: 'lab-tests', table: 'cln_lab_tests' },
  { key: 'reference-ranges', table: 'cln_lab_reference_ranges' },
  { key: 'payment-methods', table: 'cln_payment_methods' },
  { key: 'expense-categories', table: 'cln_expense_categories' },
  { key: 'insurance-providers', table: 'cln_insurance_providers' },
  { key: 'tax-categories', table: 'reg_tax_rules' },
  { key: 'currencies', table: 'currency_definitions' },
  { key: 'services', table: 'cln_tariffs' },
  { key: 'service-packages', table: 'his_service_packages' },
  { key: 'cancellation-reasons', table: 'cln_cancellation_reasons' },
];

@Injectable()
export class MastersCountsAndGuardsRepository {
  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  /** Computes fast live per-master record counts for the Header Masters Drawer. */
  async getLiveMasterCounts(tenantId: string): Promise<Record<string, number>> {
    const counts: Record<string, number> = {};
    if (!this.dbService?.getPool?.()) return counts;

    const unionParts = DOMAIN_COUNT_QUERIES.map((spec) =>
      spec.includeShared
        ? `SELECT '${spec.key}' AS master_key, COUNT(*)::int AS cnt FROM ${spec.table} WHERE tenant_id = $1 OR (is_global_shared = true AND tenant_id = 'system')`
        : `SELECT '${spec.key}' AS master_key, COUNT(*)::int AS cnt FROM ${spec.table} WHERE tenant_id = $1`,
    );

    const refRes = await this.dbService.query<{ table_code: string; cnt: number }>(
      `SELECT table_code, COUNT(*)::int AS cnt
       FROM reference_items
       WHERE tenant_id = $1 OR (is_global_shared = true AND tenant_id = 'system')
       GROUP BY table_code`,
      [tenantId],
      tenantId,
    );
    for (const row of refRes.rows) {
      counts[`REF:${row.table_code}`] = Number(row.cnt || 0);
    }

    const domainRes = await this.dbService.query<{ master_key: string; cnt: number }>(
      unionParts.join(' UNION ALL '),
      [tenantId],
      tenantId,
    );
    for (const row of domainRes.rows) {
      counts[row.master_key] = Number(row.cnt || 0);
    }
    return counts;
  }

  /** Blocks deleting a lookup code when dependent operational/catalog tables actively reference it. */
  async assertLookupNotReferenced(tenantId: string, tableCode: string, code: string, label: string): Promise<void> {
    if (!this.dbService?.getPool?.()) return;
    const normCode = code.trim().toUpperCase();
    const normLabel = label.trim().toLowerCase();
    const checks: ReadonlyArray<{ sql: string; params: unknown[]; msg: string }> =
      this.buildLookupUsageChecks(tenantId, tableCode.toUpperCase(), normCode, normLabel);

    for (const check of checks) {
      const res = await this.dbService.query<{ cnt: string }>(check.sql, check.params, tenantId);
      const count = Number(res.rows[0]?.cnt || 0);
      if (count > 0) {
        throw new ConflictException(`${check.msg} (${count} linked record(s)). Deactivate or archive instead.`);
      }
    }
  }

  /** Safely deletes a domain row or raises 404/409 with helpful deactivation guidance on FK conflict. */
  async safeDeleteByTenant(tenantId: string, table: string, id: string, entityLabel: string): Promise<{ deleted: boolean; id: string }> {
    if (!this.dbService?.getPool?.()) {
      throw new NotFoundException(`${entityLabel} '${id}' not found`);
    }
    try {
      const res = await this.dbService.query(
        `DELETE FROM ${table} WHERE tenant_id = $1 AND id = $2`,
        [tenantId, id],
        tenantId,
      );
      if ((res.rowCount || 0) === 0) {
        throw new NotFoundException(`${entityLabel} '${id}' not found`);
      }
      return { deleted: true, id };
    } catch (err) {
      const pgErr = err as { code?: string };
      if (pgErr.code === '23503') {
        throw new ConflictException(
          `${entityLabel} cannot be deleted because operational records depend on it. Deactivate or archive it instead.`,
        );
      }
      throw err;
    }
  }

  private buildLookupUsageChecks(
    tenantId: string,
    tableCode: string,
    normCode: string,
    normLabel: string,
  ): ReadonlyArray<{ sql: string; params: unknown[]; msg: string }> {
    switch (tableCode) {
      case 'DOSAGE_FORMS':
        return [{
          sql: `SELECT COUNT(*)::text AS cnt FROM cln_pharmacy_items WHERE tenant_id = $1 AND (UPPER(dosage_form) = $2 OR LOWER(dosage_form) = $3)`,
          params: [tenantId, normCode, normLabel],
          msg: `Dosage form '${normLabel}' is assigned to pharmacy medicines`,
        }];
      case 'ADMINISTRATION_ROUTES':
        return [{
          sql: `SELECT COUNT(*)::text AS cnt FROM cln_prescription_items WHERE tenant_id = $1 AND UPPER(route) = $2`,
          params: [tenantId, normCode],
          msg: `Route '${normLabel}' is used in issued prescriptions`,
        }];
      case 'LAB_TEST_CATEGORIES':
        return [{
          sql: `SELECT COUNT(*)::text AS cnt FROM cln_lab_tests WHERE tenant_id = $1 AND (UPPER(category) = $2 OR UPPER(COALESCE(test_category_code,'')) = $2)`,
          params: [tenantId, normCode],
          msg: `Test category '${normLabel}' is used by lab tests`,
        }];
      case 'SPECIMEN_TYPES':
        return [{
          sql: `SELECT COUNT(*)::text AS cnt FROM cln_lab_tests WHERE tenant_id = $1 AND (UPPER(specimen_type) = $2 OR UPPER(COALESCE(specimen_type_code,'')) = $2)`,
          params: [tenantId, normCode],
          msg: `Specimen type '${normLabel}' is referenced by lab tests`,
        }];
      case 'SERVICE_CATEGORIES':
        return [{
          sql: `SELECT COUNT(*)::text AS cnt FROM cln_tariffs WHERE tenant_id = $1 AND UPPER(category) = $2`,
          params: [tenantId, normCode],
          msg: `Service category '${normLabel}' is assigned to clinical services`,
        }];
      case 'SUPPLIER_CATEGORIES':
        return [{
          sql: `SELECT COUNT(*)::text AS cnt FROM his_healthcare_suppliers WHERE tenant_id = $1 AND (UPPER(category) = $2 OR LOWER(category) = $3)`,
          params: [tenantId, normCode, normLabel],
          msg: `Supplier category '${normLabel}' is assigned to healthcare suppliers`,
        }];
      default:
        return [];
    }
  }
}
