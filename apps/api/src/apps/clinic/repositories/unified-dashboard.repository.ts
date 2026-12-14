/**
 * @fileoverview Unified Dashboard Repository & Preference Persistence Adapter
 * @module apps/clinic/repositories/unified-dashboard.repository
 */

import { randomUUID } from 'node:crypto';
import { ForbiddenException, Injectable, Optional } from '@nestjs/common';
import type {
  AdminDashboardTelemetry,
  DashboardSectionId,
  DashboardViewId,
  UnifiedDashboardPreferences,
  UnifiedDashboardTelemetry,
} from '@elovira/contracts';
import { AuthenticatedUser } from '../../../common/types/auth.types';
import { hasAnyPermission } from '../../../common/utils/permission-matcher';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import {
  buildDefaultWidgetLayout,
  resolveAuthorizedSections,
  resolveAvailableViews,
  sanitizeWidgetLayout,
  validateRequestedBranchScope,
} from '../modules/dashboard/dashboard-authorization.helper';
import type {
  SaveDashboardPreferencesDto,
  UnifiedDashboardQueryDto,
} from '../modules/dashboard/dashboard.dto';
import { ClinicDashboardRepository } from './clinic-dashboard.repository';
import { RoleTelemetryRepository } from './role-telemetry.repository';
import {
  fetchClinicalMetrics,
  fetchExecutiveCounts,
  fetchFrontDeskMetrics,
  type DashboardQueryScope,
} from './unified-dashboard-clinical.helper';
import {
  fetchDiagnosticsSection,
  fetchPatientsSection,
} from './unified-dashboard-diag-patients.helper';
import {
  fetchFinancialSection,
  fetchWorkforceSection,
  parseDashboardDateRange,
} from './unified-dashboard-ops.helper';
import {
  fetchAdministrationSection,
  fetchReportsSection,
} from './unified-dashboard-admin-reports.helper';

const VALID_VIEWS = new Set<DashboardViewId>([
  'overview', 'clinical', 'front-desk', 'workforce', 'financial',
  'pharmacy', 'diagnostics', 'patients', 'admin', 'reports',
]);

@Injectable()
export class UnifiedDashboardRepository {
  constructor(
    private readonly dbService: DatabaseService,
    @Optional() private readonly adminTelemetryRepo?: ClinicDashboardRepository,
    @Optional() private readonly roleTelemetryRepo?: RoleTelemetryRepository,
  ) {}

  async getUnifiedTelemetry(
    user: AuthenticatedUser,
    query: UnifiedDashboardQueryDto,
  ): Promise<UnifiedDashboardTelemetry> {
    const tenantId = user.tenantId || 'system';
    const authorizedSections = resolveAuthorizedSections(user);
    const availableViews = resolveAvailableViews(authorizedSections);
    const branchId = validateRequestedBranchScope(user, query.branchId);
    const departmentId = query.departmentId?.trim() && query.departmentId !== 'all' ? query.departmentId.trim() : null;
    const { fromIso, toIso } = parseDashboardDateRange(query.from, query.to);
    const scope: DashboardQueryScope = { tenantId, fromIso, toIso, branchId, departmentId };

    const activeSections = this.resolveRequestedSections(query.section, authorizedSections);
    const result = this.buildEmptyEnvelope(tenantId, user, scope, authorizedSections, availableViews);
    if (activeSections.size === 0) {
      return result;
    }

    await this.populateAuthorizedSections(result, user, scope, activeSections);
    return result;
  }

  async getPreferences(
    user: AuthenticatedUser,
    rawView?: string,
  ): Promise<UnifiedDashboardPreferences> {
    const viewId: DashboardViewId = VALID_VIEWS.has(rawView as DashboardViewId)
      ? (rawView as DashboardViewId)
      : 'overview';
    const authorizedSections = resolveAuthorizedSections(user);
    const defaults = buildDefaultWidgetLayout(user, authorizedSections);

    const res = await this.dbService.query<{
      layout_json: unknown;
      filters_json: unknown;
      updated_at: string;
    }>(
      `SELECT layout_json, filters_json, updated_at
       FROM user_dashboard_preferences
       WHERE tenant_id = $1 AND user_id = $2 AND view_id = $3
       LIMIT 1`,
      [user.tenantId || 'system', user.id, viewId],
      user.tenantId || 'system',
    );

    if (!res.rows[0]) {
      return { viewId, isCustom: false, layout: defaults, filters: { preset: '30d' }, updatedAt: null };
    }

    const row = res.rows[0];
    const parsedLayout = Array.isArray(row.layout_json) ? row.layout_json : [];
    const sanitized = sanitizeWidgetLayout(parsedLayout, authorizedSections);
    return {
      viewId,
      isCustom: true,
      layout: sanitized.length > 0 ? sanitized : defaults,
      filters: (row.filters_json as UnifiedDashboardPreferences['filters']) || { preset: '30d' },
      updatedAt: new Date(row.updated_at).toISOString(),
    };
  }

  async savePreferences(
    user: AuthenticatedUser,
    dto: SaveDashboardPreferencesDto,
  ): Promise<UnifiedDashboardPreferences> {
    const viewId: DashboardViewId = VALID_VIEWS.has(dto.viewId) ? dto.viewId : 'overview';
    const authorizedSections = resolveAuthorizedSections(user);
    const sanitizedLayout = sanitizeWidgetLayout(dto.layout || [], authorizedSections);
    const tenantId = user.tenantId || 'system';
    const filters = dto.filters || { preset: '30d' };
    const id = `udp_${randomUUID().replace(/-/g, '').slice(0, 16)}`;

    const res = await this.dbService.query<{ updated_at: string }>(
      `INSERT INTO user_dashboard_preferences (id, tenant_id, user_id, view_id, layout_json, filters_json, updated_at)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb, NOW())
       ON CONFLICT (tenant_id, user_id, view_id)
       DO UPDATE SET layout_json = EXCLUDED.layout_json, filters_json = EXCLUDED.filters_json, updated_at = NOW()
       RETURNING updated_at`,
      [id, tenantId, user.id, viewId, JSON.stringify(sanitizedLayout), JSON.stringify(filters)],
      tenantId,
    );

    return {
      viewId,
      isCustom: true,
      layout: sanitizedLayout,
      filters,
      updatedAt: new Date(res.rows[0]?.updated_at || new Date()).toISOString(),
    };
  }

  async resetPreferences(
    user: AuthenticatedUser,
    rawView?: string,
  ): Promise<UnifiedDashboardPreferences> {
    const viewId: DashboardViewId = VALID_VIEWS.has(rawView as DashboardViewId)
      ? (rawView as DashboardViewId)
      : 'overview';
    const tenantId = user.tenantId || 'system';
    await this.dbService.query(
      `DELETE FROM user_dashboard_preferences WHERE tenant_id = $1 AND user_id = $2 AND view_id = $3`,
      [tenantId, user.id, viewId],
      tenantId,
    );
    const authorizedSections = resolveAuthorizedSections(user);
    return {
      viewId,
      isCustom: false,
      layout: buildDefaultWidgetLayout(user, authorizedSections),
      filters: { preset: '30d' },
      updatedAt: null,
    };
  }

  private resolveRequestedSections(
    rawSection: string | undefined,
    authorizedSections: readonly DashboardSectionId[],
  ): Set<DashboardSectionId> {
    const authorizedSet = new Set(authorizedSections);
    if (!rawSection) return authorizedSet;
    const requested = rawSection.trim() as DashboardSectionId;
    if (!authorizedSet.has(requested)) {
      throw new ForbiddenException(`Access denied: Dashboard section '${requested}' is not authorized`);
    }
    return new Set([requested]);
  }

  private buildEmptyEnvelope(
    tenantId: string,
    user: AuthenticatedUser,
    scope: DashboardQueryScope,
    authorizedSections: DashboardSectionId[],
    availableViews: DashboardViewId[],
  ): UnifiedDashboardTelemetry {
    return {
      generatedAt: new Date().toISOString(),
      appliedFilters: {
        from: scope.fromIso,
        to: scope.toIso,
        branchId: scope.branchId,
        departmentId: scope.departmentId,
      },
      authorizedSections,
      availableViews,
      scopeContext: {
        isSuperAdmin: Boolean(user.isSuperAdmin),
        tenantId,
        allowedBranches: [...(user.allowedBranches || ['*'])],
        allowedDepartments: [...(user.allowedDepartments || ['*'])],
      },
    };
  }

  private async populateAuthorizedSections(
    target: UnifiedDashboardTelemetry,
    user: AuthenticatedUser,
    scope: DashboardQueryScope,
    sections: Set<DashboardSectionId>,
  ): Promise<void> {
    const granted = new Set(user.permissions || []);
    const denied = new Set(user.deniedPermissions || []);
    const canSeeBillingAmounts =
      Boolean(user.isSuperAdmin) ||
      hasAnyPermission(granted, ['clinic:dashboard:read', 'clinic:finance:read', 'clinic:invoices:read'], denied);

    const needsAdminShared = sections.has('executive') || (sections.has('patients') && canSeeBillingAmounts);
    const adminTelemetryPromise: Promise<AdminDashboardTelemetry | undefined> =
      needsAdminShared && this.adminTelemetryRepo
        ? this.adminTelemetryRepo.getAdminTelemetry(scope.tenantId)
        : Promise.resolve(undefined);

    const jobs: Promise<void>[] = [];
    if (sections.has('executive')) {
      jobs.push(
        Promise.all([fetchExecutiveCounts(this.dbService, scope), adminTelemetryPromise]).then(([counts, adminTel]) => {
          target.executive = { ...counts, adminTelemetry: adminTel };
        }),
      );
    }
    if (sections.has('clinical')) {
      const canNurse = Boolean(user.isSuperAdmin) || hasAnyPermission(granted, ['clinic:dashboard:read', 'clinic:vitals:read'], denied);
      const canDoc = Boolean(user.isSuperAdmin) || hasAnyPermission(granted, ['clinic:doctor-portal:read'], denied);
      jobs.push(
        Promise.all([
          fetchClinicalMetrics(this.dbService, scope),
          canNurse && this.roleTelemetryRepo ? this.roleTelemetryRepo.getNurseTelemetry(scope.tenantId) : Promise.resolve(undefined),
        ]).then(([metrics, nurseTelemetry]) => {
          target.clinical = { ...metrics, nurseTelemetry, doctorPortalAvailable: canDoc };
        }),
      );
    }
    if (sections.has('front_desk')) {
      jobs.push(
        Promise.all([
          fetchFrontDeskMetrics(this.dbService, scope),
          this.roleTelemetryRepo ? this.roleTelemetryRepo.getReceptionistTelemetry(scope.tenantId) : Promise.resolve(undefined),
        ]).then(([metrics, receptionistTelemetry]) => {
          target.frontDesk = { ...metrics, receptionistTelemetry };
        }),
      );
    }
    if (sections.has('workforce')) {
      jobs.push(fetchWorkforceSection(this.dbService, scope).then((w) => { target.workforce = w; }));
    }
    if (sections.has('financial')) {
      jobs.push(fetchFinancialSection(this.dbService, scope).then((f) => { target.financial = f; }));
    }
    if (sections.has('pharmacy') && this.roleTelemetryRepo) {
      jobs.push(this.roleTelemetryRepo.getPharmacistTelemetry(scope.tenantId).then((p) => { target.pharmacy = p; }));
    }
    if (sections.has('diagnostics')) {
      jobs.push(fetchDiagnosticsSection(this.dbService, scope).then((d) => { target.diagnostics = d; }));
    }
    if (sections.has('patients')) {
      jobs.push(
        Promise.all([fetchPatientsSection(this.dbService, scope), adminTelemetryPromise]).then(([p, adminTel]) => {
          target.patients = { ...p, topPatients: canSeeBillingAmounts ? adminTel?.topPatients ?? [] : [] };
        }),
      );
    }
    if (sections.has('administration')) {
      const canAudit = Boolean(user.isSuperAdmin) || hasAnyPermission(granted, ['audit:read'], denied);
      jobs.push(fetchAdministrationSection(this.dbService, scope.tenantId, user.id, canAudit).then((a) => { target.administration = a; }));
    }
    if (sections.has('reports')) {
      jobs.push(fetchReportsSection(this.dbService, scope).then((r) => { target.reports = r; }));
    }
    await Promise.all(jobs);
  }
}
