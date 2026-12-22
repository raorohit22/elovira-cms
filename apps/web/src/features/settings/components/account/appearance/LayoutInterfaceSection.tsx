/**
 * @fileoverview Layout & Interface Customization Section
 * @module features/settings/components/account/appearance/LayoutInterfaceSection
 * @description
 * Provides Settings -> Appearance & Personalization controls for selecting any of Elovira's
 * five shell layout modes, adjusting density & radius tokens, and composing sidebar behavior settings.
 */

import React from 'react';
import { Check, LayoutTemplate, SlidersHorizontal } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@elovira/ui';
import { cn } from '@/lib/utils';
import { useLayoutStore } from '@/store/layout';
import { DENSITY_OPTIONS, LAYOUT_OPTIONS, RADIUS_OPTIONS } from '../../../constants/appearance-presets';
import { LayoutBehaviorCard } from './LayoutBehaviorCard';
import { WorkspacePreferencesCard } from './WorkspacePreferencesCard';

export const LayoutInterfaceSection: React.FC = () => {
  const {
    layoutMode,
    contentDensity,
    borderRadius,
    setLayoutMode,
    setContentDensity,
    setBorderRadius,
  } = useLayoutStore();

  return (
    <div className="space-y-4">
      <Card className="rounded-xs shadow-none border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <LayoutTemplate className="h-4 w-4 text-primary" />
            Navigation &amp; Shell Layout
          </CardTitle>
          <CardDescription className="text-xs">
            Choose shell presentation mode across workspace breakpoints (Shortcut: Alt + B toggles drawer/rail).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3"
            role="radiogroup"
            aria-label="Shell layout mode"
          >
            {LAYOUT_OPTIONS.map((layout) => {
              const selected = layoutMode === layout.value;
              return (
                <button
                  key={layout.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setLayoutMode(layout.value)}
                  className={cn(
                    'group flex flex-col gap-2 rounded-md border p-2.5 text-left transition-colors',
                    selected ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'border-border hover:bg-muted/50',
                  )}
                >
                  <div className="relative flex w-full justify-center overflow-hidden rounded-sm border border-border bg-background p-1">
                    <img src={layout.img} alt={layout.label} className="w-full h-14 object-contain" />
                    {selected ? (
                      <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <Check className="h-3 w-3" />
                      </span>
                    ) : null}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-foreground">{layout.label}</p>
                    <p className="text-[11px] text-muted-foreground leading-snug">{layout.description}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <LayoutBehaviorCard />

      <Card className="rounded-xs shadow-none border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-primary" />
            Interface Density &amp; Surface Geometry
          </CardTitle>
          <CardDescription className="text-xs">
            Tune data table spacing, page gutters, and component corner radius across Elovira views.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="space-y-2 lg:col-span-7">
            <p className="text-xs font-semibold text-foreground">Content &amp; Table Density</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5" role="radiogroup" aria-label="Content density">
              {DENSITY_OPTIONS.map((opt) => {
                const selected = contentDensity === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setContentDensity(opt.value)}
                    className={cn(
                      'rounded-md border p-2.5 text-left transition-colors',
                      selected ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'border-border hover:bg-muted/50',
                    )}
                  >
                    <p className="text-xs font-semibold text-foreground">{opt.label}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">{opt.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 lg:col-span-5">
            <p className="text-xs font-semibold text-foreground">Corner Radius Style</p>
            <div className="grid grid-cols-3 gap-2.5" role="radiogroup" aria-label="Corner radius">
              {RADIUS_OPTIONS.map((opt) => {
                const selected = borderRadius === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setBorderRadius(opt.value)}
                    className={cn(
                      'flex flex-col items-start gap-2 border p-2.5 text-left transition-colors rounded-md',
                      selected ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'border-border hover:bg-muted/50',
                    )}
                  >
                    <div className={cn('h-5 w-8 border-2 border-primary/70 bg-primary/10', opt.sampleClass)} />
                    <span className="text-[11px] font-semibold text-foreground">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      <WorkspacePreferencesCard />
    </div>
  );
};
