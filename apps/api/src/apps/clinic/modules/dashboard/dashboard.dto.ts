/**
 * @fileoverview Validated Query & Preferences DTOs for Unified Dashboard
 * @module apps/clinic/modules/dashboard/dashboard.dto
 */

import type {
  DashboardFilterState,
  DashboardViewId,
  DashboardWidgetPreference,
} from '@elovira/contracts';

export interface UnifiedDashboardQueryDto {
  from?: string;
  to?: string;
  branchId?: string;
  departmentId?: string;
  view?: DashboardViewId;
  section?: string;
}

export interface SaveDashboardPreferencesDto {
  viewId: DashboardViewId;
  layout: DashboardWidgetPreference[];
  filters?: DashboardFilterState;
}
