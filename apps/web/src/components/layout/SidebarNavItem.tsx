/**
 * @fileoverview Permission-Filtered Vertical Sidebar & Mini-Rail Flyout Item
 * @module components/layout/SidebarNavItem
 * @description
 * Supports expanded accordion/multi-group navigation with optional persisted open state,
 * density & icon/badge configuration, and accessible right-side Popover flyouts when
 * rendering in Mini rail mode.
 */

import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@elovira/ui';
import type { NavDensity } from '@/features/layout-engine/layout-config';
import { hasActiveDescendant, isNavPathMatch } from '@/lib/navigation-active';
import { cn } from '@/lib/utils';
import { useLayoutStore } from '@/store/layout';
import type { NavItem } from '@/types/navigation';

interface SidebarNavItemProps {
  item: NavItem;
  pathname: string;
  isMini: boolean;
  level?: number;
  onNavigate?: () => void;
}

const DENSITY_CLASSES: Record<NavDensity, string> = {
  compact: 'py-1.5 text-xs',
  comfortable: 'py-2 text-[13px]',
  spacious: 'py-2.5 text-[13px]',
};

/** Compact rail Popover flyout ensuring all nested menus stay accessible in Mini mode. */
function MiniGroupFlyout({
  item,
  pathname,
  descendantActive,
  showNavIcons,
  showNavBadges,
  onNavigate,
}: {
  item: NavItem;
  pathname: string;
  descendantActive: boolean;
  showNavIcons: boolean;
  showNavBadges: boolean;
  onNavigate?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  useEffect(() => clearTimer, []);

  const Icon = showNavIcons ? item.icon : undefined;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <li
        onMouseEnter={() => {
          clearTimer();
          setOpen(true);
        }}
        onMouseLeave={() => {
          clearTimer();
          closeTimerRef.current = setTimeout(() => setOpen(false), 120);
        }}
      >
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label={item.title}
            aria-expanded={open}
            data-title={item.title}
            data-side="right"
            className={cn(
              'flex w-full items-center justify-center rounded-xs px-2 py-2.5 text-[13px] font-medium transition-colors',
              descendantActive
                ? 'bg-[var(--sidebar-group-active-bg)] text-[var(--sidebar-group-active-fg)] font-semibold'
                : 'text-[var(--sidebar-fg)] hover:bg-[var(--sidebar-hover-bg)] hover:text-[var(--sidebar-hover-fg)]',
            )}
          >
            {Icon ? (
              <Icon className="h-4 w-4 shrink-0" />
            ) : (
              <span className="text-[11px] font-semibold uppercase">
                {item.title.slice(0, 2)}
              </span>
            )}
          </button>
        </PopoverTrigger>
        <PopoverContent
          side="right"
          align="start"
          sideOffset={8}
          onMouseEnter={clearTimer}
          onMouseLeave={() => {
            clearTimer();
            closeTimerRef.current = setTimeout(() => setOpen(false), 120);
          }}
          className="w-60 p-2 rounded-xs shadow-xl border-[var(--sidebar-border)] bg-[var(--sidebar-bg)] text-[var(--sidebar-fg)]"
        >
          <div className="px-2.5 py-1.5 mb-1 border-b border-[var(--sidebar-border)] text-[11px] font-semibold uppercase tracking-wider text-[var(--sidebar-muted)]">
            {item.title}
          </div>
          <ul className="space-y-0.5 max-h-[70vh] overflow-y-auto custom-scrollbar">
            {item.children?.map((child) => (
              <SidebarNavItem
                key={child.id}
                item={child}
                pathname={pathname}
                isMini={false}
                level={1}
                showNavIconsOverride={showNavIcons}
                showNavBadgesOverride={showNavBadges}
                onNavigate={() => {
                  setOpen(false);
                  onNavigate?.();
                }}
              />
            ))}
          </ul>
        </PopoverContent>
      </li>
    </Popover>
  );
}

export function SidebarNavItem({
  item,
  pathname,
  isMini,
  level = 0,
  onNavigate,
  showNavIconsOverride,
  showNavBadgesOverride,
}: SidebarNavItemProps & {
  showNavIconsOverride?: boolean;
  showNavBadgesOverride?: boolean;
}) {
  const hasChildren = Boolean(item.children && item.children.length > 0);
  const descendantActive = hasChildren && hasActiveDescendant(item.children!, pathname);
  const selfActive = Boolean(item.path && isNavPathMatch(item.path, pathname));

  const groupExpansionMode = useLayoutStore((s) => s.groupExpansionMode);
  const rememberExpandedGroups = useLayoutStore((s) => s.rememberExpandedGroups);
  const expandedNavGroups = useLayoutStore((s) => s.expandedNavGroups);
  const toggleNavGroup = useLayoutStore((s) => s.toggleNavGroup);
  const navDensity = useLayoutStore((s) => s.navDensity);
  const storeShowIcons = useLayoutStore((s) => s.showNavIcons);
  const storeShowBadges = useLayoutStore((s) => s.showNavBadges);

  const showNavIcons = showNavIconsOverride ?? storeShowIcons;
  const showNavBadges = showNavBadgesOverride ?? storeShowBadges;

  const [sessionOpen, setSessionOpen] = useState<boolean | null>(null);
  const usePersistedOrAccordion = rememberExpandedGroups || groupExpansionMode === 'accordion';
  const isOpen = usePersistedOrAccordion
    ? expandedNavGroups.includes(item.id)
    : (sessionOpen ?? descendantActive);

  const Icon = showNavIcons ? item.icon : undefined;
  const densityClass = DENSITY_CLASSES[navDensity];

  if (hasChildren && isMini && level === 0) {
    return (
      <MiniGroupFlyout
        item={item}
        pathname={pathname}
        descendantActive={descendantActive}
        showNavIcons={showNavIcons}
        showNavBadges={showNavBadges}
        onNavigate={onNavigate}
      />
    );
  }

  if (hasChildren) {
    const handleToggle = () => {
      if (usePersistedOrAccordion) {
        toggleNavGroup(item.id);
      } else {
        setSessionOpen(!isOpen);
      }
    };

    return (
      <li className="space-y-0.5">
        <button
          type="button"
          onClick={handleToggle}
          aria-expanded={isOpen}
          className={cn(
            'flex w-full items-center justify-between rounded-xs px-3 font-medium transition-colors',
            densityClass,
            descendantActive
              ? 'bg-[var(--sidebar-group-active-bg)] text-[var(--sidebar-group-active-fg)] font-semibold'
              : 'text-[var(--sidebar-fg)] hover:bg-[var(--sidebar-hover-bg)] hover:text-[var(--sidebar-hover-fg)]',
            level > 0 && 'pl-6 text-xs',
          )}
        >
          <span className="flex items-center gap-2.5 min-w-0 truncate">
            {Icon && <Icon className="h-4 w-4 shrink-0" />}
            {!isMini && <span className="truncate">{item.title}</span>}
          </span>
          {!isMini && (
            <ChevronRight
              className={cn(
                'h-3.5 w-3.5 shrink-0 transition-transform duration-200',
                isOpen && 'rotate-90',
              )}
            />
          )}
        </button>

        {isOpen && !isMini && (
          <ul className="space-y-0.5 pl-2 border-l border-[var(--sidebar-border)] ml-4">
            {item.children!.map((child) => (
              <SidebarNavItem
                key={child.id}
                item={child}
                pathname={pathname}
                isMini={isMini}
                level={level + 1}
                showNavIconsOverride={showNavIcons}
                showNavBadgesOverride={showNavBadges}
                onNavigate={onNavigate}
              />
            ))}
          </ul>
        )}
      </li>
    );
  }

  return (
    <li>
      <Link
        to={item.path || '/'}
        onClick={onNavigate}
        title={isMini ? item.title : undefined}
        aria-label={isMini ? item.title : undefined}
        data-title={isMini ? item.title : undefined}
        data-side={isMini ? 'right' : undefined}
        className={cn(
          'flex items-center gap-2.5 rounded-xs font-medium transition-colors',
          isMini ? 'justify-center px-2 py-2.5' : cn('px-3', densityClass),
          selfActive
            ? 'bg-[var(--sidebar-active-bg)] text-[var(--sidebar-active-fg)] font-semibold shadow-xs'
            : 'text-[var(--sidebar-fg)] hover:bg-[var(--sidebar-hover-bg)] hover:text-[var(--sidebar-hover-fg)]',
          !isMini && level > 0 && 'pl-6 text-xs',
        )}
      >
        {Icon ? (
          <Icon className="h-4 w-4 shrink-0" />
        ) : isMini ? (
          <span className="text-[11px] font-semibold uppercase">
            {item.title.slice(0, 2)}
          </span>
        ) : null}
        {!isMini && <span className="truncate">{item.title}</span>}
        {!isMini && showNavBadges && item.badge && (
          <span className="ml-auto rounded px-1.5 py-0.5 text-[10px] font-semibold bg-[var(--sidebar-group-active-bg)] text-[var(--sidebar-group-active-fg)]">
            {item.badge}
          </span>
        )}
      </Link>
    </li>
  );
}
