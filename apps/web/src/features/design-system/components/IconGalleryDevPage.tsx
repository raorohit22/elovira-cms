/**
 * @file IconGalleryDevPage.tsx
 * @description Development-only interactive showcase for Elovira's complete proprietary
 * animated SVG icon library (37 icons across Batches 1–3). Mounted exclusively in dev builds on `/__dev/icons`.
 */

import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { ELOVIRA_ICON_CATALOG, type IconCategory } from '@elovira/ui/icons';
import { Badge, Button, Input } from '@elovira/ui';
import { IconGalleryCard, type SurfacePreviewMode } from './IconGalleryCard';

type CategoryFilter = 'all' | IconCategory;
type BatchFilter = 'all' | 1 | 2 | 3;

const BATCH_TABS: readonly { value: BatchFilter; label: string }[] = [
  { value: 'all', label: 'All (50)' },
  { value: 1, label: 'Batch 1 · Clinical Core (7)' },
  { value: 2, label: 'Batch 2 · Ops & Diagnostics (13)' },
  { value: 3, label: 'Batch 3 · Governance & Masters (30)' },
];

const CATEGORY_TABS: readonly CategoryFilter[] = [
  'all',
  'clinical',
  'operations',
  'diagnostics',
  'finance',
  'platform',
];

/** Development-only showcase verifying Default, Hover, Active, Light/Dark, and Scale variants. */
export function IconGalleryDevPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [batchFilter, setBatchFilter] = useState<BatchFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [surfaceMode, setSurfaceMode] = useState<SurfacePreviewMode>('both');
  const [globalLoopPreview, setGlobalLoopPreview] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const filteredIcons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ELOVIRA_ICON_CATALOG.filter((item) => {
      if (batchFilter !== 'all' && item.batch !== batchFilter) {
        return false;
      }
      if (categoryFilter !== 'all' && item.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.label.toLowerCase().includes(q) ||
        item.key.toLowerCase().includes(q) ||
        item.modules.some((m) => m.toLowerCase().includes(q))
      );
    });
  }, [batchFilter, categoryFilter, searchQuery]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#03041a] dark:text-slate-100">
      <header className="sticky top-0 z-20 border-b border-border/80 bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="default" className="bg-blue-600 text-[10px] text-white">
                DEV ONLY
              </Badge>
              <span className="font-mono text-xs text-muted-foreground">/__dev/icons</span>
              <Badge variant="outline" className="text-[10px]">
                {filteredIcons.length} / {ELOVIRA_ICON_CATALOG.length} Icons
              </Badge>
            </div>
            <h1 className="mt-1 text-lg font-semibold tracking-tight">
              Elovira Proprietary Animated Icon Library — Full Suite Review
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant={globalLoopPreview ? 'default' : 'outline'}
              onClick={() => setGlobalLoopPreview((v) => !v)}
              disabled={reducedMotion}
            >
              {globalLoopPreview ? 'Stop All Animations' : 'Play All Animations'}
            </Button>
            <Button
              type="button"
              size="sm"
              variant={reducedMotion ? 'destructive' : 'outline'}
              onClick={() => setReducedMotion((v) => !v)}
            >
              {reducedMotion ? 'Reduced Motion: ON' : 'Reduced Motion: OFF'}
            </Button>
            <Button asChild size="sm" variant="ghost">
              <Link to="/">Back to App</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6">
        {/* Batch, Category & Surface Toolbar */}
        <div className="space-y-3 rounded-xl border border-border/80 bg-card p-3.5 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Batch filter">
              {BATCH_TABS.map(({ value, label }) => (
                <Button
                  key={String(value)}
                  type="button"
                  size="sm"
                  variant={batchFilter === value ? 'default' : 'outline'}
                  className="h-8 px-2.5 text-xs"
                  onClick={() => setBatchFilter(value)}
                >
                  {label}
                </Button>
              ))}
            </div>

            <div className="flex items-center gap-1" role="group" aria-label="Surface preview mode">
              {(
                [
                  ['both', 'Light + Dark'],
                  ['light', 'Light Only'],
                  ['dark', 'Dark Only'],
                ] as const
              ).map(([mode, label]) => (
                <Button
                  key={mode}
                  type="button"
                  size="sm"
                  variant={surfaceMode === mode ? 'default' : 'outline'}
                  className="h-8 px-2.5 text-xs"
                  onClick={() => setSurfaceMode(mode)}
                >
                  {label}
                </Button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-border/60 pt-2.5">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search all 50 icons by name, key, or module..."
              aria-label="Filter icons"
              className="h-8 max-w-sm text-xs"
            />
            <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Category filter">
              {CATEGORY_TABS.map((cat) => (
                <Button
                  key={cat}
                  type="button"
                  size="sm"
                  variant={categoryFilter === cat ? 'default' : 'outline'}
                  className="h-7 px-2.5 text-xs capitalize"
                  onClick={() => setCategoryFilter(cat)}
                >
                  {cat}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Full 37-Icon Interactive Spec Grid */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filteredIcons.map((meta) => (
            <IconGalleryCard
              key={meta.key}
              meta={meta}
              surfaceMode={surfaceMode}
              globalLoopPreview={globalLoopPreview}
              reducedMotion={reducedMotion}
            />
          ))}
        </div>

        {filteredIcons.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card/60 p-8 text-center">
            <p className="text-sm font-medium">No icons matched your filter.</p>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="mt-3 h-8 text-xs"
              onClick={() => {
                setSearchQuery('');
                setBatchFilter('all');
                setCategoryFilter('all');
              }}
            >
              Reset Filters
            </Button>
          </div>
        ) : null}
      </main>
    </div>
  );
}

export default IconGalleryDevPage;
