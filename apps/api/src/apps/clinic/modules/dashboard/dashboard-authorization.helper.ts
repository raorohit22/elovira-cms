/**
 * @fileoverview Permission Evaluation & Default Widget Catalog for Unified Dashboard
 * @module apps/clinic/modules/dashboard/dashboard-authorization.helper
 */

import { ForbiddenException } from '@nestjs/common';
import type {
  DashboardSectionId,
  DashboardViewId,
  DashboardWidgetPreference,
  DashboardWidgetSize,
} from '@elovira/contracts';
import { AuthenticatedUser } from '../../../../common/types/auth.types';
import { hasAnyPermission } from '../../../../common/utils/permission-matcher';

const SECTION_PERMISSION_REQUIREMENTS: Readonly<Record<DashboardSectionId, readonly string[]>> = {
  executive: ['clinic:dashboard:read'],
  clinical: ['clinic:doctor-portal:read', 'clinic:encounters:read', 'clinic:vitals:read'],
  front_desk: ['clinic:appointments:read', 'clinic:queue:read'],
  workforce: ['clinic:practitioners:read', 'clinic:staff:read'],
  financial: ['clinic:finance:read', 'clinic:invoices:read', 'accounting:read'],
  pharmacy: ['clinic:pharmacy:read'],
  diagnostics: ['clinic:lab:read', 'clinic:radiology:read'],
  patients: ['clinic:patients:read'],
  // Exclude read-only role_member (`users:read` only) from administration KPIs
  administration: ['iam:roles:read', 'settings:read', 'audit:read', 'users:write'],
  reports: ['clinic:reports:read'],
};

const VIEW_REQUIRED_SECTIONS: Readonly<Record<DashboardViewId, readonly DashboardSectionId[]>> = {
  overview: ['executive', 'clinical', 'front_desk', 'workforce', 'financial', 'pharmacy', 'diagnostics', 'patients', 'administration', 'reports'],
  clinical: ['clinical'],
  'front-desk': ['front_desk'],
  workforce: ['workforce'],
  financial: ['financial'],
  pharmacy: ['pharmacy'],
  diagnostics: ['diagnostics'],
  patients: ['patients'],
  admin: ['administration'],
  reports: ['reports'],
};

export interface DashboardWidgetCatalogItem {
  widgetId: string;
  section: DashboardSectionId;
  defaultSize: DashboardWidgetSize;
}

export const DASHBOARD_WIDGET_CATALOG: readonly DashboardWidgetCatalogItem[] = [
  { widgetId: 'exec_kpis', section: 'executive', defaultSize: 'full' },
  { widgetId: 'exec_appt_chart', section: 'executive', defaultSize: 'lg' },
  { widgetId: 'clin_overview', section: 'clinical', defaultSize: 'full' },
  { widgetId: 'clin_doctor_workbench', section: 'clinical', defaultSize: 'full' },
  { widgetId: 'clin_nurse_triage', section: 'clinical', defaultSize: 'full' },
  { widgetId: 'clin_departments_chart', section: 'clinical', defaultSize: 'md' },
  { widgetId: 'fd_overview', section: 'front_desk', defaultSize: 'full' },
  { widgetId: 'fd_upcoming_appts', section: 'front_desk', defaultSize: 'md' },
  { widgetId: 'fd_all_appts_table', section: 'front_desk', defaultSize: 'lg' },
  { widgetId: 'wf_overview', section: 'workforce', defaultSize: 'full' },
  { widgetId: 'wf_popular_doctors', section: 'workforce', defaultSize: 'lg' },
  { widgetId: 'wf_doctors_schedule', section: 'workforce', defaultSize: 'md' },
  { widgetId: 'wf_leave_requests', section: 'workforce', defaultSize: 'md' },
  { widgetId: 'fin_overview', section: 'financial', defaultSize: 'full' },
  { widgetId: 'fin_income_treatment', section: 'financial', defaultSize: 'md' },
  { widgetId: 'fin_recent_transactions', section: 'financial', defaultSize: 'md' },
  { widgetId: 'pharm_overview', section: 'pharmacy', defaultSize: 'full' },
  { widgetId: 'diag_overview', section: 'diagnostics', defaultSize: 'full' },
  { widgetId: 'pat_overview', section: 'patients', defaultSize: 'md' },
  { widgetId: 'pat_top_patients', section: 'patients', defaultSize: 'md' },
  { widgetId: 'admin_overview', section: 'administration', defaultSize: 'full' },
  { widgetId: 'rep_overview', section: 'reports', defaultSize: 'full' },
];

const CATALOG_MAP = new Map(DASHBOARD_WIDGET_CATALOG.map((w) => [w.widgetId, w]));

/**
 * Resolves all dashboard sections the authenticated caller is permitted to view.
 */
export function resolveAuthorizedSections(user: AuthenticatedUser): DashboardSectionId[] {
  const granted = new Set(user.permissions || []);
  const denied = new Set(user.deniedPermissions || []);
  const allSections = Object.keys(SECTION_PERMISSION_REQUIREMENTS) as DashboardSectionId[];

  if (user.isSuperAdmin || granted.has('*')) {
    return allSections.filter((s) => !denied.size || hasAnyPermission(granted, SECTION_PERMISSION_REQUIREMENTS[s], denied));
  }

  return allSections.filter((section) =>
    hasAnyPermission(granted, SECTION_PERMISSION_REQUIREMENTS[section], denied),
  );
}

/**
 * Resolves secondary in-dashboard tabs visible for the given authorized sections.
 */
export function resolveAvailableViews(authorizedSections: readonly DashboardSectionId[]): DashboardViewId[] {
  const sectionSet = new Set(authorizedSections);
  const views: DashboardViewId[] = [];
  for (const viewId of Object.keys(VIEW_REQUIRED_SECTIONS) as DashboardViewId[]) {
    if (VIEW_REQUIRED_SECTIONS[viewId].some((sec) => sectionSet.has(sec))) {
      views.push(viewId);
    }
  }
  return views;
}

/**
 * Verifies optional branch filter against caller's authorized branches (`allowedBranches`).
 */
export function validateRequestedBranchScope(
  user: AuthenticatedUser,
  requestedBranchId?: string,
): string | null {
  const trimmed = requestedBranchId?.trim();
  const allowed = user.allowedBranches || [];
  if (!trimmed || trimmed === 'all') {
    return null;
  }
  if (user.isSuperAdmin || allowed.length === 0 || allowed.includes('*') || allowed.includes(trimmed)) {
    return trimmed;
  }
  throw new ForbiddenException(`Access denied: Branch '${trimmed}' is outside your authorized scope`);
}

/**
 * Builds role-prioritized default layout filtered strictly to caller's authorized sections.
 */
export function buildDefaultWidgetLayout(
  user: AuthenticatedUser,
  authorizedSections: readonly DashboardSectionId[],
): DashboardWidgetPreference[] {
  const allowed = new Set(authorizedSections);
  const prioritized = [...DASHBOARD_WIDGET_CATALOG].filter((item) => allowed.has(item.section));
  const roles = new Set(user.roles || []);

  if (roles.has('role_pharmacist')) {
    prioritized.sort((a, b) => (a.section === 'pharmacy' ? -1 : b.section === 'pharmacy' ? 1 : 0));
  } else if (roles.has('role_lab_tech')) {
    prioritized.sort((a, b) => (a.section === 'diagnostics' ? -1 : b.section === 'diagnostics' ? 1 : 0));
  }

  return prioritized.map((item, index) => ({
    widgetId: item.widgetId,
    order: index,
    visible: true,
    size: item.defaultSize,
  }));
}

/**
 * Sanitizes client-supplied layout preferences against catalog & authorized sections.
 */
export function sanitizeWidgetLayout(
  incoming: readonly DashboardWidgetPreference[],
  authorizedSections: readonly DashboardSectionId[],
): DashboardWidgetPreference[] {
  const allowedSections = new Set(authorizedSections);
  const seen = new Set<string>();
  const cleaned: DashboardWidgetPreference[] = [];

  for (const item of incoming) {
    const meta = CATALOG_MAP.get(item.widgetId);
    if (!meta || !allowedSections.has(meta.section) || seen.has(item.widgetId)) continue;
    seen.add(item.widgetId);
    cleaned.push({
      widgetId: item.widgetId,
      order: Number.isFinite(item.order) ? item.order : cleaned.length,
      visible: Boolean(item.visible),
      size: item.size || meta.defaultSize,
    });
  }
  return cleaned.sort((a, b) => a.order - b.order).map((item, idx) => ({ ...item, order: idx }));
}
