/**
 * @fileoverview Unified Enterprise Administration Command Center Orchestrator
 * @module features/dashboard-command/components/UnifiedDashboardCommandCenter
 */

import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import type {
  DashboardFilterState,
  DashboardViewId,
  DashboardWidgetPreference,
} from '@elovira/contracts';
import { Alert, AlertDescription, AlertTitle, Badge, Button, toast } from "@elovira/ui";
import { ShieldAlert, Sparkles } from 'lucide-react';
import { MemberDashboardView } from '@/features/dashboard/components/MemberDashboardView';
import {
  useDashboardBranchOptions,
  useDashboardDepartmentOptions,
  useDashboardPreferences,
  useResetDashboardPreferences,
  useSaveDashboardPreferences,
  useUnifiedDashboard,
} from '@/lib/hooks/use-unified-dashboard';
import { useAuthStore } from '@/store/auth';
import {
  DASHBOARD_VIEWS,
  WIDGET_META_MAP,
  getAuthorizedViewsClient,
  resolveDatePresetRange,
} from '../constants/dashboard-catalog';
import { DashboardFilterToolbar } from './DashboardFilterToolbar';
import { DashboardGridCanvas } from './DashboardGridCanvas';
import { DashboardPersonalizeDrawer } from './DashboardPersonalizeDrawer';
import { DashboardViewTabs } from './DashboardViewTabs';

const VALID_VIEW_IDS = new Set<string>(DASHBOARD_VIEWS.map((v) => v.id));

export function UnifiedDashboardCommandCenter() {
  const user = useAuthStore((s) => s.user);
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState<DashboardFilterState>(() => ({
    ...resolveDatePresetRange('30d'),
    branchId: 'all',
    departmentId: 'all',
  }));
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [draftLayout, setDraftLayout] = useState<DashboardWidgetPreference[] | null>(null);

  const authorizedViews = useMemo(() => getAuthorizedViewsClient(user), [user]);
  const authorizedViewMap = useMemo(
    () => new Map(authorizedViews.map((v) => [v.id, v])),
    [authorizedViews],
  );

  const rawViewParam = searchParams.get('view');
  const isRequestedViewDenied = Boolean(
    rawViewParam &&
      VALID_VIEW_IDS.has(rawViewParam) &&
      !authorizedViewMap.has(rawViewParam as DashboardViewId),
  );

  const activeView: DashboardViewId = useMemo(() => {
    if (rawViewParam && authorizedViewMap.has(rawViewParam as DashboardViewId)) {
      return rawViewParam as DashboardViewId;
    }
    return authorizedViews[0]?.id ?? 'overview';
  }, [rawViewParam, authorizedViewMap, authorizedViews]);

  const telemetryQuery = useUnifiedDashboard(filters, activeView);
  const preferencesQuery = useDashboardPreferences('overview');
  const saveMutation = useSaveDashboardPreferences();
  const resetMutation = useResetDashboardPreferences();
  const { data: branches = [] } = useDashboardBranchOptions();
  const { data: departments = [] } = useDashboardDepartmentOptions();

  const activeViewMeta = authorizedViewMap.get(activeView) ?? DASHBOARD_VIEWS[0];
  const baseLayout = preferencesQuery.data?.layout ?? [];
  const effectiveLayout = draftLayout ?? baseLayout;

  const displayedWidgets = useMemo(() => {
    const allowedSections = new Set(activeViewMeta.sections);
    const serverSections = new Set(telemetryQuery.data?.authorizedSections ?? []);
    const isExecutiveOverview = activeView === 'overview' && serverSections.has('executive');
    return effectiveLayout
      .filter((item) => {
        if (!item.visible) return false;
        const meta = WIDGET_META_MAP.get(item.widgetId);
        if (!meta || !allowedSections.has(meta.section) || !serverSections.has(meta.section)) {
          return false;
        }
        if (isExecutiveOverview && (item.widgetId === 'clin_doctor_workbench' || item.widgetId === 'clin_nurse_triage')) {
          return false;
        }
        if (item.widgetId === 'clin_doctor_workbench' && !telemetryQuery.data?.clinical?.doctorPortalAvailable) {
          return false;
        }
        if (item.widgetId === 'clin_nurse_triage' && !telemetryQuery.data?.clinical?.nurseTelemetry) {
          return false;
        }
        return true;
      })
      .sort((a, b) => a.order - b.order);
  }, [effectiveLayout, activeViewMeta.sections, telemetryQuery.data, activeView]);

  const handleSelectView = (viewId: DashboardViewId) => {
    const next = new URLSearchParams(searchParams);
    if (viewId === 'overview') next.delete('view');
    else next.set('view', viewId);
    setSearchParams(next, { replace: true });
  };

  const handleSaveLayout = async () => {
    const payloadLayout = (draftLayout ?? baseLayout).map((w, idx) => ({ ...w, order: idx }));
    try {
      await saveMutation.mutateAsync({ viewId: 'overview', layout: payloadLayout, filters });
      setDraftLayout(null);
      setIsCustomizing(false);
      setDrawerOpen(false);
      toast.success('Dashboard layout preferences saved');
    } catch {
      toast.error('Failed to save dashboard preferences');
    }
  };

  const handleResetLayout = async () => {
    try {
      await resetMutation.mutateAsync('overview');
      setDraftLayout(null);
      setIsCustomizing(false);
      setDrawerOpen(false);
      toast.success('Dashboard reset to role default layout');
    } catch {
      toast.error('Failed to reset dashboard layout');
    }
  };

  if (isRequestedViewDenied) {
    return (
      <Alert variant="destructive">
        <ShieldAlert className="h-4 w-4" />
        <AlertTitle>Section Access Restricted (403)</AlertTitle>
        <AlertDescription className="mt-1 flex flex-wrap items-center justify-between gap-2">
          <span>
            Your effective IAM permissions do not authorize viewing the &ldquo;{rawViewParam}&rdquo; dashboard section.
          </span>
          <Button type="button" size="sm" variant="outline" onClick={() => handleSelectView('overview')}>
            Return to Authorized Dashboard
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  if (!telemetryQuery.isLoading && authorizedViews.length === 0) {
    return <MemberDashboardView />;
  }

  return (
    <div className="space-y-[var(--density-section-gap,0.75rem)]">
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-[17px] sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Enterprise Clinic Command Center
            </h1>
            {preferencesQuery.data?.isCustom && (
              <Badge variant="outline" className="text-[10px] rounded-xs">
                <Sparkles className="mr-1 h-3 w-3 text-primary" />
                Personalized
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            Unified permission-aware operational, clinical & financial telemetry for {user?.fullName || user?.email}
          </p>
        </div>
        <Badge variant="outline" className="w-fit rounded-xs text-[11px]">
          {telemetryQuery.data?.authorizedSections.length ?? 0} Active Modules
        </Badge>
      </div>

      <DashboardFilterToolbar
        filters={filters}
        onFiltersChange={setFilters}
        branches={branches}
        departments={departments}
        allowedBranches={telemetryQuery.data?.scopeContext.allowedBranches ?? ['*']}
        isRefreshing={telemetryQuery.isFetching}
        onRefresh={() => telemetryQuery.refetch()}
        isCustomizing={isCustomizing}
        onToggleCustomizing={() => {
          setDraftLayout(baseLayout);
          setIsCustomizing(true);
        }}
        onOpenDrawer={() => setDrawerOpen(true)}
        onSaveLayout={handleSaveLayout}
        onResetLayout={handleResetLayout}
        isSavingLayout={saveMutation.isPending || resetMutation.isPending}
      />

      <DashboardViewTabs
        views={authorizedViews}
        activeView={activeView}
        onSelectView={handleSelectView}
      />

      <DashboardGridCanvas
        isLoading={telemetryQuery.isLoading}
        isError={telemetryQuery.isError}
        telemetry={telemetryQuery.data}
        displayedWidgets={displayedWidgets}
        fullLayout={effectiveLayout}
        activeView={activeView}
        activeViewLabel={activeViewMeta.label}
        isCustomizing={isCustomizing}
        onRetry={() => telemetryQuery.refetch()}
        onOpenDrawer={() => setDrawerOpen(true)}
        onResetLayout={handleResetLayout}
        onUpdateLayout={setDraftLayout}
      />

      <DashboardPersonalizeDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        layout={effectiveLayout}
        onChangeLayout={setDraftLayout}
        onSave={handleSaveLayout}
        onReset={handleResetLayout}
        isSaving={saveMutation.isPending || resetMutation.isPending}
      />
    </div>
  );
}
