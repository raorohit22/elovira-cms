/**
 * @fileoverview In-Place Client Workspace Command Handlers
 * @module features/global-search/utils/workspace-commands
 */

import { toast } from '@elovira/ui';
import { fastLockApi } from '@/features/fast-lock/services/fast-lock-api';
import { useEnterpriseContext } from '@/store/enterprise-context';
import { useFastLockStore } from '@/store/fast-lock';
import { useLayoutStore } from '@/store/layout';

interface BranchRef {
  id: string;
  name: string;
}

/** Executes interactive client-side workspace commands directly against verified stores. */
export async function executeWorkspaceCommandAction(
  actionKey: string,
  branches: readonly BranchRef[],
  onNavigate: (path: string) => void,
): Promise<boolean> {
  if (actionKey === 'workspace.cycle_density') {
    const order = ['compact', 'ultra-compact', 'comfortable'] as const;
    const store = useLayoutStore.getState();
    const idx = order.indexOf(store.contentDensity);
    const next = order[(idx + 1) % order.length];
    store.setContentDensity(next);
    toast.success(`UI Density changed to ${next.replace('-', ' ')}`);
    return true;
  }

  if (actionKey === 'workspace.toggle_sidebar') {
    const store = useLayoutStore.getState();
    store.toggleDesktopCollapse();
    toast.success(store.desktopSidebarCollapsed ? 'Sidebar expanded' : 'Sidebar collapsed');
    return true;
  }

  if (actionKey === 'workspace.toggle_theme') {
    const store = useLayoutStore.getState();
    const nextMode = store.resolvedTheme === 'dark' ? 'light' : 'dark';
    store.setThemeMode(nextMode);
    toast.success(`Switched theme to ${nextMode} mode`);
    return true;
  }

  if (actionKey === 'workspace.switch_branch') {
    const enterprise = useEnterpriseContext.getState();
    const cycleIds = ['', ...branches.map((b) => b.id)];
    const currentIndex = cycleIds.indexOf(enterprise.selectedBranchId);
    const nextBranchId = cycleIds[(currentIndex + 1) % cycleIds.length];
    const label = branches.find((b) => b.id === nextBranchId)?.name || 'All Authorized Branches';
    enterprise.setSelectedBranchId(nextBranchId);
    toast.success(`Active branch context: ${label}`);
    return true;
  }

  if (actionKey === 'workspace.fast_lock') {
    const fastLock = useFastLockStore.getState();
    if (!fastLock.status?.hasPin) {
      onNavigate('/profile-settings');
      toast.info('Set up a 6-digit PIN under Profile Settings to use Fast Lock.');
      return true;
    }
    try {
      const lockedStatus = await fastLockApi.lock('MANUAL');
      fastLock.applyServerStatus(lockedStatus);
      return true;
    } catch {
      toast.error('Unable to lock workstation session right now.');
      return false;
    }
  }

  return false;
}
