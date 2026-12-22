/**
 * @fileoverview Sidebar Dimensions, Navigation Density & Behavior Controls Card
 * @module features/settings/components/account/appearance/LayoutBehaviorCard
 */

import React from 'react';
import { PanelLeft } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
} from '@elovira/ui';
import { useLayoutStore, type GroupExpansionMode, type NavDensity } from '@/store/layout';
import {
  COMPACT_SIDEBAR_WIDTH_OPTIONS,
  GROUP_EXPANSION_OPTIONS,
  NAV_DENSITY_OPTIONS,
  SIDEBAR_WIDTH_OPTIONS,
} from '../../../constants/appearance-presets';

function TogglePreferenceRow({
  id,
  label,
  description,
  checked,
  onCheckedChange,
}: {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xs border border-border px-3 py-2.5">
      <div className="space-y-0.5">
        <Label htmlFor={id} className="text-xs font-semibold text-foreground cursor-pointer">
          {label}
        </Label>
        <p className="text-[11px] text-muted-foreground leading-snug">{description}</p>
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} className="mt-0.5 shrink-0" />
    </div>
  );
}

export const LayoutBehaviorCard: React.FC = () => {
  const {
    layoutMode,
    sidebarWidth,
    compactSidebarWidth,
    miniHoverExpand,
    stickyHeader,
    fullWidthWorkspace,
    groupExpansionMode,
    rememberExpandedGroups,
    navDensity,
    showNavIcons,
    setSidebarWidth,
    setCompactSidebarWidth,
    setMiniHoverExpand,
    setStickyHeader,
    setFullWidthWorkspace,
    setGroupExpansionMode,
    setRememberExpandedGroups,
    setNavDensity,
    setShowNavIcons,
  } = useLayoutStore();

  const isEdgeToEdge = layoutMode === 'full-width' || fullWidthWorkspace;

  return (
    <Card className="rounded-xs shadow-none border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <PanelLeft className="h-4 w-4 text-primary" />
          Sidebar, Navigation &amp; Workspace Behavior
        </CardTitle>
        <CardDescription className="text-xs">
          Configure navigation dimensions, mini overlay behavior, sticky chrome, and full-width workspace expansion.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="layout-sidebar-width" className="text-xs font-semibold">
              Expanded Sidebar Width
            </Label>
            <Select value={String(sidebarWidth)} onValueChange={(val) => setSidebarWidth(Number(val))}>
              <SelectTrigger id="layout-sidebar-width" className="h-8 text-xs rounded-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SIDEBAR_WIDTH_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={String(opt.value)} className="text-xs">
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="layout-compact-width" className="text-xs font-semibold">
              Mini Icon Rail Width
            </Label>
            <Select
              value={String(compactSidebarWidth)}
              onValueChange={(val) => setCompactSidebarWidth(Number(val))}
            >
              <SelectTrigger id="layout-compact-width" className="h-8 text-xs rounded-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {COMPACT_SIDEBAR_WIDTH_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={String(opt.value)} className="text-xs">
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="layout-nav-density" className="text-xs font-semibold">
              Navigation Item Density
            </Label>
            <Select value={navDensity} onValueChange={(val) => setNavDensity(val as NavDensity)}>
              <SelectTrigger id="layout-nav-density" className="h-8 text-xs rounded-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {NAV_DENSITY_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value} className="text-xs">
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="layout-group-expansion" className="text-xs font-semibold">
              Menu Group Expansion
            </Label>
            <Select
              value={groupExpansionMode}
              onValueChange={(val) => setGroupExpansionMode(val as GroupExpansionMode)}
            >
              <SelectTrigger id="layout-group-expansion" className="h-8 text-xs rounded-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {GROUP_EXPANSION_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value} className="text-xs">
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          <TogglePreferenceRow
            id="layout-mini-hover"
            label="Expand Mini Rail on Hover"
            description="Floating overlay expands labels on pointer hover without shifting content."
            checked={miniHoverExpand}
            onCheckedChange={setMiniHoverExpand}
          />
          <TogglePreferenceRow
            id="layout-sticky-header"
            label="Sticky Header & Horizontal Bar"
            description="Keeps command topbar and horizontal menu bar pinned while scrolling."
            checked={stickyHeader}
            onCheckedChange={setStickyHeader}
          />
          <TogglePreferenceRow
            id="layout-full-width-workspace"
            label="Edge-to-Edge Full-Width Content"
            description="Expands dashboards, tables, and forms edge-to-edge across wide screens (works with any navigation bar)."
            checked={isEdgeToEdge}
            onCheckedChange={setFullWidthWorkspace}
          />
          <TogglePreferenceRow
            id="layout-remember-groups"
            label="Remember Expanded Groups"
            description="Persists open submenu sections across browser reloads."
            checked={rememberExpandedGroups}
            onCheckedChange={setRememberExpandedGroups}
          />
          <TogglePreferenceRow
            id="layout-show-icons"
            label="Show Navigation Icons"
            description="Display module icons beside sidebar and horizontal dropdown items."
            checked={showNavIcons}
            onCheckedChange={setShowNavIcons}
          />
        </div>
      </CardContent>
    </Card>
  );
};
