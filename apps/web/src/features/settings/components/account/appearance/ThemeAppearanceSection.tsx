/**
 * @fileoverview Theme Appearance Settings Section (Color Mode, Accent, Sidebar & Topbar Surfaces)
 * @module features/settings/components/account/appearance/ThemeAppearanceSection
 */

import React from 'react';
import { Lock, Monitor, Moon, Palette, Sun } from 'lucide-react';
import { Alert, AlertDescription, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@elovira/ui';
import { cn } from '@/lib/utils';
import { useEnterpriseContext } from '@/store/enterprise-context';
import { useLayoutStore } from '@/store/layout';
import {
  GRADIENT_SIDEBAR_COLORS,
  GRADIENT_TOPBAR_COLORS,
  SOLID_SIDEBAR_COLORS,
  SOLID_TOPBAR_COLORS,
  THEME_COLORS,
  THEME_MODE_OPTIONS,
} from '../../../constants/appearance-presets';
import { ColorSwatchPicker } from './ColorSwatchPicker';

const MODE_ICONS = {
  light: Sun,
  dark: Moon,
  system: Monitor,
} as const;

export const ThemeAppearanceSection: React.FC = () => {
  const { branding } = useEnterpriseContext();
  const {
    themeMode,
    themeColor,
    sidebarColor,
    topbarColor,
    setThemeMode,
    setThemeColor,
    setSidebarColor,
    setTopbarColor,
  } = useLayoutStore();

  const paletteLockedByOrg = Boolean(branding.enforceOrgPalette);

  return (
    <div className="space-y-4">
      <Card className="rounded-xs shadow-none border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Palette className="h-4 w-4 text-primary" />
            Color Mode & Theme Palette
          </CardTitle>
          <CardDescription className="text-xs">
            Choose Light, Dark, or OS-synchronized System theme and customize workspace accent colors.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="radiogroup" aria-label="Color mode">
            {THEME_MODE_OPTIONS.map((opt) => {
              const Icon = MODE_ICONS[opt.value];
              const selected = themeMode === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setThemeMode(opt.value)}
                  className={cn(
                    'flex items-start gap-3 rounded-md border p-3 text-left transition-colors',
                    selected
                      ? 'border-primary bg-primary/5 ring-1 ring-primary'
                      : 'border-border hover:bg-muted/60',
                  )}
                >
                  <Icon className={cn('h-4 w-4 mt-0.5 shrink-0', selected ? 'text-primary' : 'text-muted-foreground')} />
                  <div>
                    <p className="text-xs font-semibold text-foreground">{opt.label}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{opt.description}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {paletteLockedByOrg ? (
            <Alert className="rounded-xs">
              <Lock className="h-4 w-4" />
              <AlertDescription className="text-xs">
                Primary accent color is governed by your organization&apos;s branding policy ({branding.appTitle}). Light/Dark mode and accessibility remain customizable.
              </AlertDescription>
            </Alert>
          ) : null}

          <ColorSwatchPicker
            label="Primary Accent Palette"
            options={THEME_COLORS}
            value={paletteLockedByOrg ? 'primary' : themeColor}
            onChange={setThemeColor}
            disabled={paletteLockedByOrg}
            sizeClass="h-10 w-10"
          />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="rounded-xs shadow-none border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Sidebar Surface</CardTitle>
            <CardDescription className="text-xs">Select solid or gradient backdrop for vertical navigation.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ColorSwatchPicker
              label="Solid Colors"
              options={SOLID_SIDEBAR_COLORS}
              value={sidebarColor}
              onChange={setSidebarColor}
            />
            <ColorSwatchPicker
              label="Gradient Schemes"
              options={GRADIENT_SIDEBAR_COLORS}
              value={sidebarColor}
              onChange={setSidebarColor}
            />
          </CardContent>
        </Card>

        <Card className="rounded-xs shadow-none border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Top Navigation Bar</CardTitle>
            <CardDescription className="text-xs">Select solid or gradient backdrop for the application header.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ColorSwatchPicker
              label="Solid Colors"
              options={SOLID_TOPBAR_COLORS}
              value={topbarColor}
              onChange={setTopbarColor}
            />
            <ColorSwatchPicker
              label="Gradient Schemes"
              options={GRADIENT_TOPBAR_COLORS}
              value={topbarColor}
              onChange={setTopbarColor}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
