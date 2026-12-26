/**
 * @file IconGalleryDevPage.tsx
 * @description Development-only interactive showcase for Elovira's proprietary custom
 * animated SVG icon system. Mounted exclusively under `import.meta.env.DEV` on `/__dev/icons`.
 */

import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { ELOVIRA_ICON_CATALOG, type IconCatalogMeta } from '@elovira/ui/icons';
import { Badge, Button, Input } from '@elovira/ui';
import { IconGalleryCard, type SurfacePreviewMode } from './IconGalleryCard';

type CategoryFilter = 'all' | IconCatalogMeta['category'];

const UPCOMING_BATCH_NOTES: readonly { batch: string; count: number; summary: string }[] = [
  {
    batch: 'Batch 2 (Pending Sign-off)',
    count: 13,
    summary:
      'Vitals, Telehealth, Health Checkup, Queue, Kiosk, Duty Roster, Services, Branches, Pharmacy, Inventory, Purchase, Lab, Radiology',
  },
  {
    batch: 'Batch 3 (Pending Sign-off)',
    count: 17,
    summary:
      'Billing, Payments, Accounts, Expenses, Insurance Claims, Assets, Employees, Payroll, Users, Roles, Security, Setup, Appearance, Notifications, Reports, Support, Dashboard',
  },
];

/** Development-only showcase verifying Default, Hover, Active, Light/Dark, and Scale variants. */
export function IconGalleryDevPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [surfaceMode, setSurfaceMode] = useState<SurfacePreviewMode>('both');
  const [globalLoopPreview, setGlobalLoopPreview] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const filteredIcons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ELOVIRA_ICON_CATALOG.filter((item) => {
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
  }, [categoryFilter, searchQuery]);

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
            </div>
            <h1 className="mt-1 text-lg font-semibold tracking-tight">
              Elovira Proprietary Animated Icon System — Batch 1 Review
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
        {/* Filter & Surface Controls Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/80 bg-card p-3.5 shadow-2xs">
          <div className="flex min-w-[240px] flex-1 flex-wrap items-center gap-2">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter Batch 1 icons by name, key, or module..."
              aria-label="Filter icons"
              className="h-8 max-w-xs text-xs"
            />
            <div className="flex items-center gap-1" role="group" aria-label="Category filter">
              {(['all', 'clinical', 'platform'] as const).map((cat) => (
                <Button
                  key={cat}
                  type="button"
                  size="sm"
                  variant={categoryFilter === cat ? 'default' : 'outline'}
                  className="h-8 px-2.5 text-xs capitalize"
                  onClick={() => setCategoryFilter(cat)}
                >
                  {cat}
                </Button>
              ))}
            </div>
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

        {/* Batch 1 Spec Grid */}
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

        {/* Roadmap Status Strip */}
        <section className="rounded-xl border border-dashed border-border bg-card/70 p-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Queued Batches (Gated Behind Batch 1 Visual Sign-Off)
          </h2>
          <div className="mt-2.5 grid gap-3 md:grid-cols-2">
            {UPCOMING_BATCH_NOTES.map((row) => (
              <div key={row.batch} className="rounded-lg border border-border/60 bg-background p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">{row.batch}</span>
                  <Badge variant="outline" className="text-[10px]">
                    {row.count}+ icons
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{row.summary}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default IconGalleryDevPage;
