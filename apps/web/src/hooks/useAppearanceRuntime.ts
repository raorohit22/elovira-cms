/**
 * @fileoverview Synchronizes Appearance Preferences Across OS Media Queries, Browser Tabs & IAM Profile
 * @module hooks/useAppearanceRuntime
 */

import { useEffect, useRef } from 'react';
import {
  APPEARANCE_STORAGE_KEY,
  applyAppearanceToDocument,
  type PersistedAppearancePreferences,
} from '@/lib/appearance-runtime';
import { useMyProfile } from '@/lib/hooks/use-iam-profile';
import { useAuthStore } from '@/store/auth';
import { useEnterpriseContext } from '@/store/enterprise-context';
import { useLayoutStore } from '@/store/layout';

export function useAppearanceRuntime(): void {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const authUserId = useAuthStore((s) => s.user?.id);
  const { data: me } = useMyProfile();
  const { branding } = useEnterpriseContext();
  const hydratedUserRef = useRef<string | null>(null);

  const themeMode = useLayoutStore((s) => s.themeMode);
  const contentDensity = useLayoutStore((s) => s.contentDensity);
  const tableRowDensity = useLayoutStore((s) => s.tableRowDensity);
  const defaultPageSize = useLayoutStore((s) => s.defaultPageSize);
  const pageWidthMode = useLayoutStore((s) => s.pageWidthMode);
  const defaultFilterBehavior = useLayoutStore((s) => s.defaultFilterBehavior);
  const dashboardDensity = useLayoutStore((s) => s.dashboardDensity);
  const toolbarMode = useLayoutStore((s) => s.toolbarMode);
  const borderRadius = useLayoutStore((s) => s.borderRadius);
  const reducedMotion = useLayoutStore((s) => s.reducedMotion);
  const highContrast = useLayoutStore((s) => s.highContrast);
  const fontScale = useLayoutStore((s) => s.fontScale);
  const layoutMode = useLayoutStore((s) => s.layoutMode);
  const sidebarColor = useLayoutStore((s) => s.sidebarColor);
  const topbarColor = useLayoutStore((s) => s.topbarColor);
  const themeColor = useLayoutStore((s) => s.themeColor);
  const sidebarWidth = useLayoutStore((s) => s.sidebarWidth);
  const compactSidebarWidth = useLayoutStore((s) => s.compactSidebarWidth);
  const miniHoverExpand = useLayoutStore((s) => s.miniHoverExpand);
  const stickyHeader = useLayoutStore((s) => s.stickyHeader);
  const fullWidthWorkspace = useLayoutStore((s) => s.fullWidthWorkspace);
  const groupExpansionMode = useLayoutStore((s) => s.groupExpansionMode);
  const rememberExpandedGroups = useLayoutStore((s) => s.rememberExpandedGroups);
  const navDensity = useLayoutStore((s) => s.navDensity);
  const showNavIcons = useLayoutStore((s) => s.showNavIcons);
  const showNavBadges = useLayoutStore((s) => s.showNavBadges);
  const refreshResolvedTheme = useLayoutStore((s) => s.refreshResolvedTheme);
  const hydratePreferences = useLayoutStore((s) => s.hydratePreferences);

  // 1. Keep document attributes & CSS geometry properties synchronized whenever store tokens change
  useEffect(() => {
    applyAppearanceToDocument(
      {
        themeMode,
        layoutMode,
        sidebarColor,
        topbarColor,
        themeColor,
        contentDensity,
        tableRowDensity,
        defaultPageSize,
        pageWidthMode,
        defaultFilterBehavior,
        dashboardDensity,
        toolbarMode,
        borderRadius,
        reducedMotion,
        highContrast,
        fontScale,
        sidebarWidth,
        compactSidebarWidth,
        miniHoverExpand,
        stickyHeader,
        fullWidthWorkspace,
        groupExpansionMode,
        rememberExpandedGroups,
        navDensity,
        showNavIcons,
        showNavBadges,
      },
      Boolean(branding.enforceOrgPalette),
    );
  }, [
    themeMode,
    layoutMode,
    sidebarColor,
    topbarColor,
    themeColor,
    contentDensity,
    tableRowDensity,
    defaultPageSize,
    pageWidthMode,
    defaultFilterBehavior,
    dashboardDensity,
    toolbarMode,
    borderRadius,
    reducedMotion,
    highContrast,
    fontScale,
    sidebarWidth,
    compactSidebarWidth,
    miniHoverExpand,
    stickyHeader,
    fullWidthWorkspace,
    groupExpansionMode,
    rememberExpandedGroups,
    navDensity,
    showNavIcons,
    showNavBadges,
    branding.enforceOrgPalette,
  ]);

  // 2. React to OS light/dark and reduced-motion changes live when set to 'system'
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const darkMq = window.matchMedia('(prefers-color-scheme: dark)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMediaChange = () => refreshResolvedTheme();

    darkMq.addEventListener('change', handleMediaChange);
    motionMq.addEventListener('change', handleMediaChange);
    return () => {
      darkMq.removeEventListener('change', handleMediaChange);
      motionMq.removeEventListener('change', handleMediaChange);
    };
  }, [refreshResolvedTheme]);

  // 3. Multi-tab synchronization when theme storage changes in another tab
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== APPEARANCE_STORAGE_KEY) return;
      void useLayoutStore.persist.rehydrate();
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // 4. Hydrate server-saved user preferences on login, or apply organization defaults when none saved
  useEffect(() => {
    if (!isAuthenticated) {
      hydratedUserRef.current = null;
      return;
    }
    if (!me || !authUserId || hydratedUserRef.current === authUserId) return;

    hydratedUserRef.current = authUserId;
    const metaPrefs = me.profile?.appearancePreferences as Partial<PersistedAppearancePreferences> | null | undefined;
    if (metaPrefs && typeof metaPrefs === 'object' && !Array.isArray(metaPrefs) && Object.keys(metaPrefs).length > 0) {
      hydratePreferences(metaPrefs);
      return;
    }

    const hasOrgDefaults =
      branding.defaultThemeMode ||
      branding.defaultLayoutMode ||
      branding.defaultSidebarColor ||
      branding.defaultTopbarColor ||
      branding.defaultDensity ||
      branding.defaultBorderRadius;

    if (hasOrgDefaults && typeof localStorage !== 'undefined' && !localStorage.getItem(APPEARANCE_STORAGE_KEY)) {
      hydratePreferences({
        themeMode: branding.defaultThemeMode,
        layoutMode: branding.defaultLayoutMode,
        sidebarColor: branding.defaultSidebarColor as PersistedAppearancePreferences['sidebarColor'],
        topbarColor: branding.defaultTopbarColor as PersistedAppearancePreferences['topbarColor'],
        themeColor: branding.defaultThemeColor as PersistedAppearancePreferences['themeColor'],
        contentDensity: branding.defaultDensity,
        borderRadius: branding.defaultBorderRadius,
      });
    }
  }, [isAuthenticated, authUserId, me, branding, hydratePreferences]);
}
