/**
 * @fileoverview Centralized Settings -> Appearance & Personalization Experience
 * @module features/settings/components/account/appearance/AppearanceSettingsView
 */

import React, { useState } from 'react';
import { Eye, RotateCcw, Save } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  toast,
} from '@elovira/ui';
import { usePermissions } from '@/hooks/use-permissions';
import { useMyProfile, useUpdateMyProfile } from '@/lib/hooks/use-iam-profile';
import type { PersistedAppearancePreferences } from '@/lib/appearance-runtime';
import { useEnterpriseContext } from '@/store/enterprise-context';
import { useLayoutStore } from '@/store/layout';
import { AccessibilitySection } from './AccessibilitySection';
import { LayoutInterfaceSection } from './LayoutInterfaceSection';
import { OrgAppearanceDefaultsSection } from './OrgAppearanceDefaultsSection';
import { SavedTableViewsManagerCard } from './SavedTableViewsManagerCard';
import { ThemeAppearanceSection } from './ThemeAppearanceSection';

export const AppearanceSettingsView: React.FC = () => {
  const { hasAnyPermission } = usePermissions();
  const canViewOrgBranding = hasAnyPermission(['branding:read', 'branding:write']);
  const [scopeTab, setScopeTab] = useState<'personal' | 'organization'>('personal');

  const { branding } = useEnterpriseContext();
  const { data: me } = useMyProfile();
  const updateProfile = useUpdateMyProfile();

  const {
    themeMode,
    resolvedTheme,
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
    resetTheme,
  } = useLayoutStore();

  const currentPrefs: PersistedAppearancePreferences = {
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
  };

  const buildOrgOverrideDefaults = (): Partial<PersistedAppearancePreferences> => ({
    ...(branding.defaultThemeMode ? { themeMode: branding.defaultThemeMode } : {}),
    ...(branding.defaultLayoutMode ? { layoutMode: branding.defaultLayoutMode } : {}),
    ...(branding.defaultSidebarColor
      ? { sidebarColor: branding.defaultSidebarColor as PersistedAppearancePreferences['sidebarColor'] }
      : {}),
    ...(branding.defaultTopbarColor
      ? { topbarColor: branding.defaultTopbarColor as PersistedAppearancePreferences['topbarColor'] }
      : {}),
    ...(branding.defaultThemeColor
      ? { themeColor: branding.defaultThemeColor as PersistedAppearancePreferences['themeColor'] }
      : {}),
    ...(branding.defaultDensity ? { contentDensity: branding.defaultDensity } : {}),
    ...(branding.defaultBorderRadius ? { borderRadius: branding.defaultBorderRadius } : {}),
  });

  const handleSavePersonal = async () => {
    try {
      await updateProfile.mutateAsync({
        metadata: {
          appearancePreferences: currentPrefs,
        },
      });
      toast.success('Appearance preferences synced to your profile');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Saved locally, but failed to sync to server');
    }
  };

  const handleResetPersonal = async () => {
    const defaults = buildOrgOverrideDefaults();
    resetTheme(defaults);
    try {
      if (me) {
        await updateProfile.mutateAsync({
          metadata: {
            appearancePreferences: null,
          },
        });
      }
      toast.success('Appearance preferences restored to default configuration');
    } catch {
      toast.success('Appearance reset locally to defaults');
    }
  };

  return (
    <div className="space-y-5">
      {/* Live Workspace Preview Banner */}
      <Card className="rounded-xs shadow-none border-border bg-muted/30">
        <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
              <Eye className="h-4 w-4 text-primary" />
              Active Workspace Preview
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="outline" className="text-[11px] rounded-xs">
                Mode: {themeMode === 'system' ? `System (${resolvedTheme})` : themeMode}
              </Badge>
              <Badge variant="outline" className="text-[11px] rounded-xs">
                Layout: {layoutMode}
              </Badge>
              <Badge variant="outline" className="text-[11px] rounded-xs">
                Width: {layoutMode === 'full-width' || fullWidthWorkspace ? 'Edge-to-Edge' : pageWidthMode === 'wide' ? 'Wide (1440px)' : 'Standard'}
              </Badge>
              <Badge variant="outline" className="text-[11px] rounded-xs">
                Density: {contentDensity}
              </Badge>
              <Badge variant="outline" className="text-[11px] rounded-xs">
                Rows: {tableRowDensity} ({defaultPageSize}/pg)
              </Badge>
              <Badge variant="outline" className="text-[11px] rounded-xs">
                Dashboard: {dashboardDensity}
              </Badge>
              <Badge variant="outline" className="text-[11px] rounded-xs">
                Toolbar: {toolbarMode}
              </Badge>
              <Badge variant="outline" className="text-[11px] rounded-xs">
                Radius: {borderRadius}
              </Badge>
              <Badge variant="outline" className="text-[11px] rounded-xs">
                Accent: {branding.enforceOrgPalette ? 'Org Policy' : themeColor}
              </Badge>
              {highContrast ? (
                <Badge variant="secondary" className="text-[11px] rounded-xs">
                  High Contrast
                </Badge>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void handleResetPersonal()}
              disabled={updateProfile.isPending}
              className="rounded-xs text-xs gap-1.5"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Defaults
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => void handleSavePersonal()}
              disabled={updateProfile.isPending}
              className="rounded-xs text-xs gap-1.5 bg-primary text-primary-foreground"
            >
              <Save className="h-3.5 w-3.5" />
              {updateProfile.isPending ? 'Saving...' : 'Save Preferences'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {canViewOrgBranding ? (
        <Tabs value={scopeTab} onValueChange={(v) => setScopeTab(v as 'personal' | 'organization')}>
          <TabsList className="rounded-xs">
            <TabsTrigger value="personal" className="text-xs">
              Personal Preferences
            </TabsTrigger>
            <TabsTrigger value="organization" className="text-xs">
              Organization Defaults &amp; Branding
            </TabsTrigger>
          </TabsList>

          <TabsContent value="personal" className="space-y-4 mt-4">
            <ThemeAppearanceSection />
            <LayoutInterfaceSection />
            <SavedTableViewsManagerCard />
            <AccessibilitySection />
          </TabsContent>

          <TabsContent value="organization" className="mt-4">
            <OrgAppearanceDefaultsSection />
          </TabsContent>
        </Tabs>
      ) : (
        <div className="space-y-4">
          <ThemeAppearanceSection />
          <LayoutInterfaceSection />
          <SavedTableViewsManagerCard />
          <AccessibilitySection />
        </div>
      )}
    </div>
  );
};
