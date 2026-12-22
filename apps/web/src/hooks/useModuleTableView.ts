/**
 * @fileoverview Reusable DataTable View Hook Connecting Saved Views API, User Cache & Presets
 * @module hooks/useModuleTableView
 */

import { useCallback, useMemo, useState } from 'react';
import type { DataTableSavedViewItem, DataTableViewStateSnapshot } from '@elovira/ui/data-table';
import { toast } from '@elovira/ui';
import { usePermissions } from '@/hooks/use-permissions';
import { useDeleteViewMutation, useSaveViewMutation, useSavedViewsQuery } from '@/hooks/useSavedViews';
import { readModuleRuntimeState, writeModuleRuntimeState } from '@/lib/preferences-views-cache';
import { useAuthStore } from '@/store/auth';

export interface UseModuleTableViewOptions {
  /** Stable identifier per table, e.g., `'clinic.patients'` or `'admin.users'`. */
  moduleKey: string;
  /** Optional code-defined module quick presets (e.g., Active Patients, Pending). */
  presetViews?: DataTableSavedViewItem[];
  /** Callback fired when selecting a saved/preset view so parent filters/search also sync cleanly. */
  onApplyViewState?: (view: DataTableSavedViewItem | null) => void;
}

/**
 * Provides persistent personal & organization-shared saved views for any `<DataTable>` instance,
 * with user-scoped `localStorage` cache + runtime last-view memory.
 */
export function useModuleTableView({
  moduleKey,
  presetViews = [],
  onApplyViewState,
}: UseModuleTableViewOptions) {
  const user = useAuthStore((s) => s.user);
  const tenantId = user?.tenantId;
  const userId = user?.id;
  const { hasAnyPermission } = usePermissions();
  const canShareOrgViews = hasAnyPermission(['settings:write', 'branding:write', 'settings:*']);

  const { data: remoteViews = [] } = useSavedViewsQuery(moduleKey, 'table');
  const saveMutation = useSaveViewMutation(moduleKey);
  const deleteMutation = useDeleteViewMutation(moduleKey);

  // Undefined preserves initial runtime/server default resolution without an effect-triggered re-render.
  const [selectedViewId, setSelectedViewId] = useState<string | null | undefined>(() => {
    const runtime = readModuleRuntimeState(tenantId, userId, moduleKey);
    return runtime.lastViewId;
  });

  const savedViews = useMemo<DataTableSavedViewItem[]>(() => {
    const serverItems: DataTableSavedViewItem[] = remoteViews.map((v) => ({
      id: v.id,
      name: v.name,
      scope: v.scope,
      isDefault: v.isDefault,
      isPreset: false,
      state: v.state as DataTableViewStateSnapshot,
    }));
    return [...presetViews, ...serverItems];
  }, [presetViews, remoteViews]);

  const activeViewId = useMemo<string | null>(() => {
    if (selectedViewId !== undefined) return selectedViewId;
    const defaultRemote = savedViews.find((v) => !v.isPreset && v.isDefault);
    return defaultRemote?.id ?? null;
  }, [selectedViewId, savedViews]);

  const onSelectSavedView = useCallback(
    (view: DataTableSavedViewItem | null) => {
      const nextId = view?.id ?? null;
      setSelectedViewId(nextId);
      writeModuleRuntimeState(tenantId, userId, moduleKey, { lastViewId: nextId });
      onApplyViewState?.(view);
    },
    [moduleKey, onApplyViewState, tenantId, userId],
  );

  const onSaveCurrentView = useCallback(
    async (payload: {
      name: string;
      scope: 'personal' | 'organization';
      isDefault: boolean;
      state: DataTableViewStateSnapshot;
    }) => {
      try {
        const created = await saveMutation.mutateAsync({
          moduleKey,
          kind: 'table',
          scope: payload.scope,
          name: payload.name,
          state: payload.state,
          isDefault: payload.isDefault,
        });
        setSelectedViewId(created.id);
        writeModuleRuntimeState(tenantId, userId, moduleKey, { lastViewId: created.id });
        toast.success(`Saved view "${created.name}"`);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Unable to save table view');
      }
    },
    [moduleKey, saveMutation, tenantId, userId],
  );

  const onDeleteSavedView = useCallback(
    async (viewId: string) => {
      try {
        await deleteMutation.mutateAsync(viewId);
        if (activeViewId === viewId) {
          setSelectedViewId(null);
          writeModuleRuntimeState(tenantId, userId, moduleKey, { lastViewId: null });
        }
        toast.success('Saved view deleted');
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Unable to delete saved view');
      }
    },
    [activeViewId, deleteMutation, moduleKey, tenantId, userId],
  );

  return {
    tableId: moduleKey,
    savedViews,
    activeViewId,
    onSelectSavedView,
    onSaveCurrentView,
    onDeleteSavedView,
    canShareOrgViews,
  };
}
