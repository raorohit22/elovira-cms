/**
 * @fileoverview Accessible Viewport-Bounded Multi-Level Flyout Menus for Horizontal Navigation
 * @module components/layout/HorizontalFlyout
 */

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { NavAnimatedIcon } from '@/components/common/NavAnimatedIcon';
import { MOTION_CLASSES } from '@/config/motion';
import type { NavDensity } from '@/features/layout-engine/layout-config';
import { hasActiveDescendant, isNavPathMatch } from '@/lib/navigation-active';
import { cn } from '@/lib/utils';
import type { NavItem } from '@/types/navigation';
import {
  FLYOUT_ITEM_DENSITY,
  computeNestedFlyoutPosition,
  focusSiblingMenuItem,
  type PositionedPanelGeometry,
} from './horizontal-nav-position';

interface FlyoutProps {
  items: readonly NavItem[];
  pathname: string;
  side?: 'left' | 'right';
  showNavIcons: boolean;
  showNavBadges: boolean;
  navDensity: NavDensity;
  maxHeight?: number;
  onNavigate: () => void;
  onCloseTopLevel?: () => void;
  onSubtreeMouseEnter?: () => void;
  onSubtreeMouseLeave?: () => void;
}

function FlyoutSubmenuItem({
  item,
  pathname,
  parentSide = 'right',
  showNavIcons,
  showNavBadges,
  navDensity,
  onNavigate,
  onCloseTopLevel,
  onSubtreeMouseEnter,
  onSubtreeMouseLeave,
}: {
  item: NavItem;
  pathname: string;
  parentSide?: 'left' | 'right';
  showNavIcons: boolean;
  showNavBadges: boolean;
  navDensity: NavDensity;
  onNavigate: () => void;
  onCloseTopLevel?: () => void;
  onSubtreeMouseEnter?: () => void;
  onSubtreeMouseLeave?: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState<PositionedPanelGeometry>({
    top: 0,
    left: 0,
    maxHeight: 480,
    side: parentSide,
  });
  const itemRef = useRef<HTMLLIElement>(null);
  const flyoutRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasChildren = Boolean(item.children?.length);

  const isActive = item.path
    ? isNavPathMatch(item.path, pathname)
    : hasChildren && hasActiveDescendant(item.children!, pathname);

  const clearPendingClose = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  const handleEnter = () => {
    clearPendingClose();
    onSubtreeMouseEnter?.();
    setIsOpen(true);
  };

  const handleLeave = () => {
    clearPendingClose();
    timeoutRef.current = setTimeout(() => setIsOpen(false), 150);
    onSubtreeMouseLeave?.();
  };

  useLayoutEffect(() => {
    if (!isOpen || !itemRef.current || !flyoutRef.current || typeof window === 'undefined') return;
    const anchorRect = itemRef.current.getBoundingClientRect();
    const listEl = flyoutRef.current.querySelector('ul');
    const panelWidth = flyoutRef.current.offsetWidth || 224;
    const panelHeight = listEl ? listEl.scrollHeight : flyoutRef.current.scrollHeight || 240;

    setCoords(
      computeNestedFlyoutPosition({
        anchorRect,
        panelWidth,
        panelHeight,
        preferredSide: parentSide,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
      }),
    );
  }, [isOpen, parentSide, item.children]);

  useEffect(() => clearPendingClose, []);

  const handleParentKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusSiblingMenuItem(event.currentTarget, 1);
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      focusSiblingMenuItem(event.currentTarget, -1);
      return;
    }
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowRight') {
      event.preventDefault();
      handleEnter();
      requestAnimationFrame(() => {
        flyoutRef.current?.querySelector<HTMLElement>('[data-hnav-item="true"]')?.focus();
      });
      return;
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setIsOpen(false);
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      setIsOpen(false);
      onCloseTopLevel?.();
    }
  };

  const handleLinkKeyDown = (event: KeyboardEvent<HTMLAnchorElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusSiblingMenuItem(event.currentTarget, 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      focusSiblingMenuItem(event.currentTarget, -1);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      onCloseTopLevel?.();
    }
  };

  const renderMenuItemIcon = () =>
    showNavIcons ? (
      <NavAnimatedIcon
        item={item}
        size={18}
        active={isActive}
        fallbackClassName="h-3.5 w-3.5 shrink-0 text-muted-foreground"
      />
    ) : null;
  const densityClass = FLYOUT_ITEM_DENSITY[navDensity];

  return (
    <li
      ref={itemRef}
      role="none"
      className="relative"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      {hasChildren ? (
        <>
          <button
            type="button"
            role="menuitem"
            aria-haspopup="menu"
            aria-expanded={isOpen}
            data-hnav-item="true"
            onClick={() => (isOpen ? setIsOpen(false) : handleEnter())}
            onKeyDown={handleParentKeyDown}
            className={cn(
              'flex w-full items-center justify-between px-3.5 text-left select-none transition-colors',
              densityClass,
              isActive
                ? 'text-primary font-semibold bg-primary/5'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-primary',
            )}
          >
            <span className="flex items-center gap-2 min-w-0 truncate">
              {renderMenuItemIcon()}
              <span className="truncate">{item.title}</span>
              {showNavBadges && item.badge && (
                <span className="rounded px-1.5 py-0.5 text-[10px] font-semibold bg-primary/15 text-primary">
                  {item.badge}
                </span>
              )}
            </span>
            {coords.side === 'left' ? (
              <ChevronLeft className="h-3.5 w-3.5 ml-2 shrink-0" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 ml-2 shrink-0" />
            )}
          </button>

          {isOpen && typeof document !== 'undefined'
            ? createPortal(
                <div
                  ref={flyoutRef}
                  data-hnav-portal="true"
                  onMouseEnter={handleEnter}
                  onMouseLeave={handleLeave}
                  style={{ position: 'fixed', top: `${coords.top}px`, left: `${coords.left}px`, zIndex: 1200 }}
                >
                  <FlyoutSubmenuList
                    items={item.children!}
                    pathname={pathname}
                    side={coords.side}
                    showNavIcons={showNavIcons}
                    showNavBadges={showNavBadges}
                    navDensity={navDensity}
                    maxHeight={coords.maxHeight}
                    onNavigate={onNavigate}
                    onCloseTopLevel={onCloseTopLevel}
                    onSubtreeMouseEnter={handleEnter}
                    onSubtreeMouseLeave={handleLeave}
                  />
                </div>,
                document.body,
              )
            : null}
        </>
      ) : (
        <Link
          to={item.path || '/'}
          role="menuitem"
          data-hnav-item="true"
          onClick={onNavigate}
          onKeyDown={handleLinkKeyDown}
          className={cn(
            MOTION_CLASSES.navRow,
            'flex items-center gap-2 px-3.5 truncate',
            densityClass,
            isActive
              ? 'text-primary font-semibold bg-primary/10'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-primary',
          )}
        >
          {renderMenuItemIcon()}
          <span className="truncate">{item.title}</span>
          {showNavBadges && item.badge && (
            <span className="ml-auto rounded px-1.5 py-0.5 text-[10px] font-semibold bg-primary/15 text-primary">
              {item.badge}
            </span>
          )}
        </Link>
      )}
    </li>
  );
}

/** Scrollable, viewport-bounded flyout menu list keeping child popups unclipped via body portals. */
export function FlyoutSubmenuList({
  items,
  pathname,
  side = 'right',
  showNavIcons,
  showNavBadges,
  navDensity,
  maxHeight,
  onNavigate,
  onCloseTopLevel,
  onSubtreeMouseEnter,
  onSubtreeMouseLeave,
}: FlyoutProps) {
  return (
    <ul
      role="menu"
      style={maxHeight ? { maxHeight: `${maxHeight}px` } : undefined}
      className={cn(
        MOTION_CLASSES.flyoutSurface,
        'min-w-[224px] max-w-[280px] rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl py-1 text-xs overflow-y-auto overflow-x-hidden custom-scrollbar',
      )}
    >
      {items.map((item) => (
        <FlyoutSubmenuItem
          key={item.id}
          item={item}
          pathname={pathname}
          parentSide={side}
          showNavIcons={showNavIcons}
          showNavBadges={showNavBadges}
          navDensity={navDensity}
          onNavigate={onNavigate}
          onCloseTopLevel={onCloseTopLevel}
          onSubtreeMouseEnter={onSubtreeMouseEnter}
          onSubtreeMouseLeave={onSubtreeMouseLeave}
        />
      ))}
    </ul>
  );
}
