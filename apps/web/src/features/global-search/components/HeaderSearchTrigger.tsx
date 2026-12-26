/**
 * @fileoverview Prominent Topbar Command Search Trigger & Mobile Trigger
 * @module features/global-search/components/HeaderSearchTrigger
 */

import { Search } from 'lucide-react';
import { Button } from '@elovira/ui';
import { cn } from '@/lib/utils';
import { useGlobalSearchStore } from '@/store/global-search';
import { getGlobalSearchShortcutTokens } from '../hooks/useGlobalSearchShortcut';

/** Prominent enterprise command search bar rendered inside the application header. */
export function HeaderSearchTrigger() {
  const openSearch = useGlobalSearchStore((s) => s.openSearch);
  const shortcutKeys = getGlobalSearchShortcutTokens();

  return (
    <button
      type="button"
      onClick={() => openSearch()}
      data-testid="header-global-search-trigger"
      aria-label="Open global search and command center (Ctrl+K or Cmd+K)"
      aria-haspopup="dialog"
      className={cn(
        'group hidden lg:flex h-9 flex-1 min-w-[160px] max-w-[260px] xl:max-w-[340px] 2xl:max-w-[420px] items-center justify-between gap-2 rounded-md border px-2.5 text-left transition-all duration-150',
        'border-[var(--topbar-control-border)] bg-[var(--topbar-control-bg)] text-[var(--topbar-fg)] shadow-2xs',
        'hover:border-primary/60 hover:bg-[var(--topbar-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60',
      )}
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <Search className="h-4 w-4 shrink-0 text-[var(--topbar-muted)] group-hover:text-primary transition-colors" />
        <span className="truncate text-[13px] text-[var(--topbar-muted)]">
          Search patients, appointments, invoices, records...
        </span>
      </span>

      <span
        aria-hidden="true"
        className="flex shrink-0 items-center gap-0.5 rounded border border-[var(--topbar-control-border)] bg-[var(--topbar-bg)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--topbar-muted)] shadow-2xs"
      >
        {shortcutKeys.map((token) => (
          <kbd key={token} className="font-sans leading-none">
            {token}
          </kbd>
        ))}
      </span>
    </button>
  );
}

/** Compact mobile topbar icon button launching the same Command Center modal. */
export function MobileHeaderSearchButton({ className }: { className?: string }) {
  const openSearch = useGlobalSearchStore((s) => s.openSearch);

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      onClick={() => openSearch()}
      data-testid="mobile-global-search-trigger"
      className={cn('lg:hidden', className)}
      data-title="Search (Ctrl+K)"
      aria-label="Open global search"
    >
      <Search className="h-4 w-4" />
    </Button>
  );
}
