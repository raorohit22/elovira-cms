/**
 * @fileoverview Mini-Rail Hover & Keyboard Popover Flyout for Grouped Navigation
 * @module components/layout/SidebarMiniFlyout
 */

import { useEffect, useRef, useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@elovira/ui';
import { NavAnimatedIcon } from '@/components/common/NavAnimatedIcon';
import { MOTION_CLASSES } from '@/config/motion';
import { cn } from '@/lib/utils';
import type { NavItem } from '@/types/navigation';
import { SidebarNavItem } from './SidebarNavItem';

interface SidebarMiniFlyoutProps {
  item: NavItem;
  pathname: string;
  descendantActive: boolean;
  showNavIcons: boolean;
  showNavBadges: boolean;
  onNavigate?: () => void;
}

/**
 * Renders a compact icon trigger with animated floating flyout popover for Mini rail groups.
 */
export function SidebarMiniFlyout({
  item,
  pathname,
  descendantActive,
  showNavIcons,
  showNavBadges,
  onNavigate,
}: SidebarMiniFlyoutProps) {
  const [open, setOpen] = useState(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  useEffect(() => clearTimer, []);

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
              MOTION_CLASSES.navRow,
              MOTION_CLASSES.tooltipTarget,
              'relative flex w-full items-center justify-center rounded-xs px-2 py-2.5 text-[13px] font-medium',
              descendantActive
                ? 'bg-[var(--sidebar-group-active-bg)] text-[var(--sidebar-group-active-fg)] font-semibold'
                : 'text-[var(--sidebar-fg)] hover:bg-[var(--sidebar-hover-bg)] hover:text-[var(--sidebar-hover-fg)]',
            )}
          >
            {showNavIcons ? (
              <NavAnimatedIcon item={item} size={22} active={descendantActive} />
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
