/**
 * @file IconGalleryCard.tsx
 * @description Inspection card for the dev-only Icon Preview Gallery rendering Default,
 * Hover, Active, Light/Dark surfaces, and Sidebar (24px) / Shortcut (36px) / Module (48px) scales.
 */

import { useState } from 'react';
import { AnimatedIcon, ICON_SIZE_PRESETS, type IconCatalogMeta } from '@elovira/ui/icons';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from '@elovira/ui';
import { cn } from '@/lib/utils';

export type SurfacePreviewMode = 'both' | 'light' | 'dark';

export interface IconGalleryCardProps {
  meta: IconCatalogMeta;
  surfaceMode: SurfacePreviewMode;
  globalLoopPreview: boolean;
  reducedMotion: boolean;
}

interface SurfaceSpecimenRowProps {
  meta: IconCatalogMeta;
  tone: 'light' | 'dark';
  localAnimate: boolean;
  reducedMotion: boolean;
}

function SurfaceSpecimenRow({
  meta,
  tone,
  localAnimate,
  reducedMotion,
}: SurfaceSpecimenRowProps) {
  const isDark = tone === 'dark';

  return (
    <div
      data-theme={tone}
      className={cn(
        'rounded-lg border p-3 transition-colors',
        isDark
          ? 'dark border-slate-800 bg-[#0c0d27] text-slate-100'
          : 'border-slate-200 bg-white text-slate-900',
      )}
    >
      <div className="mb-2.5 flex items-center justify-between text-[11px] font-medium uppercase tracking-wider opacity-70">
        <span>{isDark ? 'Dark Surface' : 'Light Surface'}</span>
        <span>{isDark ? '#0c0d27' : '#ffffff'}</span>
      </div>

      {/* State Comparison: Default | Hover Trigger | Active Selected */}
      <div className="grid grid-cols-3 gap-2">
        <div
          className={cn(
            'flex flex-col items-center gap-1.5 rounded-md border p-2.5',
            isDark ? 'border-slate-800/80 bg-[#07091f]' : 'border-slate-100 bg-slate-50/80',
          )}
        >
          <AnimatedIcon
            name={meta.key}
            sizeVariant="sidebar"
            animationMode="none"
            reducedMotion={reducedMotion}
          />
          <span className="text-[11px] opacity-75">Default</span>
        </div>

        <button
          type="button"
          className={cn(
            'group flex flex-col items-center gap-1.5 rounded-md border p-2.5 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
            isDark
              ? 'border-indigo-500/30 bg-[#14173c] hover:border-indigo-400'
              : 'border-blue-100 bg-blue-50/50 hover:border-blue-300 hover:bg-blue-50',
          )}
        >
          <AnimatedIcon
            name={meta.key}
            sizeVariant="sidebar"
            animationMode="hover"
            isAnimating={localAnimate}
            reducedMotion={reducedMotion}
          />
          <span className="text-[11px] opacity-85">Hover</span>
        </button>

        <div
          className={cn(
            'flex flex-col items-center gap-1.5 rounded-md border p-2.5',
            isDark
              ? 'border-blue-500/60 bg-blue-950/60 text-blue-200'
              : 'border-blue-300 bg-blue-50/90 text-blue-950',
          )}
        >
          <AnimatedIcon
            name={meta.key}
            sizeVariant="sidebar"
            active
            animationMode="active"
            reducedMotion={reducedMotion}
          />
          <span className="text-[11px] font-medium">Active</span>
        </div>
      </div>

      {/* Dimension Presets: 24px Sidebar | 36px Shortcut | 48px Module Card */}
      <div
        className={cn(
          'mt-2.5 flex items-end justify-around rounded-md border px-2 py-2.5',
          isDark ? 'border-slate-800/80 bg-[#07091f]/70' : 'border-slate-100 bg-slate-50/50',
        )}
      >
        {(
          [
            ['Sidebar', ICON_SIZE_PRESETS.sidebar],
            ['Shortcut', ICON_SIZE_PRESETS.shortcut],
            ['Module', ICON_SIZE_PRESETS.module],
          ] as const
        ).map(([presetLabel, px]) => (
          <div
            key={presetLabel}
            data-icon-trigger="true"
            className="flex cursor-pointer flex-col items-center gap-1 px-1.5"
          >
            <AnimatedIcon
              name={meta.key}
              size={px}
              animationMode={localAnimate ? 'always' : 'hover'}
              reducedMotion={reducedMotion}
            />
            <span className="text-[10px] opacity-70">
              {presetLabel} · {px}px
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Card inspecting one Elovira animated icon across themes, interaction states, and sizes. */
export function IconGalleryCard({
  meta,
  surfaceMode,
  globalLoopPreview,
  reducedMotion,
}: IconGalleryCardProps) {
  const [cardLoop, setCardLoop] = useState(false);
  const effectiveAnimate = globalLoopPreview || cardLoop;

  return (
    <Card className="overflow-hidden border-border/80 shadow-xs">
      <CardHeader className="flex flex-row items-start justify-between gap-2 pb-2.5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <CardTitle className="text-sm font-semibold">{meta.label}</CardTitle>
            <Badge variant="outline" className="font-mono text-[10px]">
              {meta.key}
            </Badge>
            <Badge variant="outline" className="text-[10px]">
              Batch {meta.batch}
            </Badge>
            <Badge variant="secondary" className="text-[10px] capitalize">
              {meta.category}
            </Badge>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">{meta.motionSummary}</p>
        </div>
        <Button
          type="button"
          size="sm"
          variant={effectiveAnimate ? 'default' : 'outline'}
          className="h-7 shrink-0 px-2.5 text-xs"
          onClick={() => setCardLoop((prev) => !prev)}
          disabled={globalLoopPreview || reducedMotion}
        >
          {effectiveAnimate ? 'Playing' : 'Play'}
        </Button>
      </CardHeader>

      <CardContent className="space-y-3 pt-0">
        <div className="flex flex-wrap gap-1">
          {meta.modules.map((mod) => (
            <span
              key={mod}
              className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground"
            >
              {mod}
            </span>
          ))}
        </div>

        <div
          className={cn(
            'grid gap-2.5',
            surfaceMode === 'both' ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1',
          )}
        >
          {(surfaceMode === 'both' || surfaceMode === 'light') && (
            <SurfaceSpecimenRow
              meta={meta}
              tone="light"
              localAnimate={effectiveAnimate}
              reducedMotion={reducedMotion}
            />
          )}
          {(surfaceMode === 'both' || surfaceMode === 'dark') && (
            <SurfaceSpecimenRow
              meta={meta}
              tone="dark"
              localAnimate={effectiveAnimate}
              reducedMotion={reducedMotion}
            />
          )}
        </div>
      </CardContent>
    </Card>
  );
}
