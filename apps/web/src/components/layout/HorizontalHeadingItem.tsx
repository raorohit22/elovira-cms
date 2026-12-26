/**
 * @fileoverview Top-Level Interactive Heading Item for Horizontal Navigation Bar
 * @module components/layout/HorizontalHeadingItem
 */

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router';
import { ChevronDown, MoreHorizontal } from 'lucide-react';
import { NavAnimatedIcon } from '@/components/common/NavAnimatedIcon';
import { MOTION_CLASSES } from '@/config/motion';
import type { NavDensity } from '@/features/layout-engine/layout-config';
import { hasActiveDescendant, isNavPathMatch } from '@/lib/navigation-active';
import { cn } from '@/lib/utils';
import type { NavItem } from '@/types/navigation';
import { FlyoutSubmenuList } from './HorizontalFlyout';
import {
  computeTopDropdownPosition,
  type PositionedPanelGeometry,
} from './horizontal-nav-position';

function focusSiblingTopItem(current: HTMLElement, delta: -1 | 1): void {
  const bar = current.closest('ul[data-hnav-bar="true"]');
  if (!bar) return;
  const triggers = Array.from(
    bar.querySelectorAll<HTMLElement>(':scope > li > [data-hnav-top="true"]'),
  );
  const idx = triggers.indexOf(current);
  if (idx === -1 || triggers.length === 0) return;
  triggers[(idx + delta + triggers.length) % triggers.length]?.focus();
}

export interface HorizontalHeadingItemProps {
  item: NavItem;
  pathname: string;
  showNavIcons: boolean;
  showNavBadges: boolean;
  navDensity: NavDensity;
  isOverflowTrigger?: boolean;
}

/** Accessible top-level horizontal navigation link or viewport-bounded portaled dropdown trigger. */
export function HorizontalHeadingItem({
  item,
  pathname,
  showNavIcons,
  showNavBadges,
  navDensity,
  isOverflowTrigger = false,
}: HorizontalHeadingItemProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState<PositionedPanelGeometry>({
    top: 0,
    left: 0,
    maxHeight: 520,
    side: isOverflowTrigger ? 'right' : 'left',
  });
  const containerRef = useRef<HTMLLIElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasChildren = Boolean(item.children?.length);

  const isActive = item.path
    ? isNavPathMatch(item.path, pathname)
    : hasChildren && hasActiveDescendant(item.children!, pathname);

  const clearTimer = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const openMenu = useCallback(() => {
    clearTimer();
    setIsOpen(true);
  }, [clearTimer]);

  const scheduleClose = useCallback(() => {
    clearTimer();
    timeoutRef.current = setTimeout(() => setIsOpen(false), 160);
  }, [clearTimer]);

  const updatePosition = useCallback(() => {
    if (!buttonRef.current || !dropdownRef.current || typeof window === 'undefined') return;
    const triggerRect = buttonRef.current.getBoundingClientRect();
    const listEl = dropdownRef.current.querySelector('ul');
    const panelWidth = dropdownRef.current.offsetWidth || 224;
    const panelHeight = listEl ? listEl.scrollHeight : dropdownRef.current.scrollHeight || 280;

    setCoords(
      computeTopDropdownPosition({
        triggerRect,
        panelWidth,
        panelHeight,
        preferredAlign: isOverflowTrigger ? 'right' : 'left',
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
      }),
    );
  }, [isOverflowTrigger]);

  useLayoutEffect(() => {
    if (!isOpen) return;
    updatePosition();
  }, [isOpen, updatePosition, item.children]);

  useEffect(() => clearTimer, [clearTimer]);

  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return;
    const handleOutside = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (containerRef.current?.contains(target)) return;
      if (target?.closest?.('[data-hnav-portal="true"]')) return;
      setIsOpen(false);
    };
    const handleViewportChange = () => updatePosition();
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('resize', handleViewportChange);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('resize', handleViewportChange);
    };
  }, [isOpen, updatePosition]);

  const closeAndReturnFocus = useCallback(() => {
    setIsOpen(false);
    buttonRef.current?.focus();
  }, []);

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      setIsOpen(false);
      focusSiblingTopItem(event.currentTarget, 1);
      return;
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setIsOpen(false);
      focusSiblingTopItem(event.currentTarget, -1);
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      setIsOpen(false);
      return;
    }
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openMenu();
      requestAnimationFrame(() => {
        dropdownRef.current?.querySelector<HTMLElement>('[data-hnav-item="true"]')?.focus();
      });
    }
  };

  const handleLinkKeyDown = (event: KeyboardEvent<HTMLAnchorElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      focusSiblingTopItem(event.currentTarget, 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      focusSiblingTopItem(event.currentTarget, -1);
    }
  };

  const renderHeadingIcon = () => {
    if (isOverflowTrigger) {
      return <MoreHorizontal className="h-3.5 w-3.5 shrink-0" />;
    }
    return showNavIcons ? (
      <NavAnimatedIcon item={item} size={18} active={isActive} fallbackClassName="h-3.5 w-3.5 shrink-0" />
    ) : null;
  };
  const triggerClass = cn(
    MOTION_CLASSES.navRow,
    'flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xs whitespace-nowrap shrink-0',
    isActive
      ? 'bg-[var(--sidebar-active-bg)] text-[var(--sidebar-active-fg)] font-semibold shadow-xs'
      : 'text-[var(--sidebar-fg)] hover:bg-[var(--sidebar-hover-bg)] hover:text-[var(--sidebar-hover-fg)]',
  );

  return (
    <li
      ref={containerRef}
      role="none"
      className="relative shrink-0"
      onMouseEnter={openMenu}
      onMouseLeave={scheduleClose}
    >
      {hasChildren ? (
        <>
          <button
            ref={buttonRef}
            type="button"
            role="menuitem"
            data-hnav-top="true"
            aria-haspopup="menu"
            aria-expanded={isOpen}
            onClick={() => (isOpen ? setIsOpen(false) : openMenu())}
            onKeyDown={handleTriggerKeyDown}
            className={triggerClass}
          >
            {renderHeadingIcon()}
            <span>{item.title}</span>
            {showNavBadges && item.badge && (
              <span className="rounded px-1.5 py-0.5 text-[10px] font-semibold bg-[var(--sidebar-group-active-bg)] text-[var(--sidebar-group-active-fg)]">
                {item.badge}
              </span>
            )}
            <ChevronDown
              className={cn(
                'h-3 w-3 transition-transform duration-[var(--motion-accordion)] ease-[var(--motion-ease-expo)]',
                isOpen ? 'rotate-180 text-[var(--sidebar-fg)]' : 'text-[var(--sidebar-muted)]',
              )}
            />
          </button>

          {isOpen && typeof document !== 'undefined'
            ? createPortal(
                <div
                  ref={dropdownRef}
                  data-hnav-portal="true"
                  onMouseEnter={openMenu}
                  onMouseLeave={scheduleClose}
                  style={{
                    position: 'fixed',
                    top: `${coords.top}px`,
                    left: `${coords.left}px`,
                    zIndex: 1150,
                  }}
                >
                  <FlyoutSubmenuList
                    items={item.children!}
                    pathname={pathname}
                    side={
                      isOverflowTrigger ||
                      (typeof window !== 'undefined' && coords.left + 440 > window.innerWidth)
                        ? 'left'
                        : 'right'
                    }
                    showNavIcons={showNavIcons}
                    showNavBadges={showNavBadges}
                    navDensity={navDensity}
                    maxHeight={coords.maxHeight}
                    onNavigate={() => setIsOpen(false)}
                    onCloseTopLevel={closeAndReturnFocus}
                    onSubtreeMouseEnter={openMenu}
                    onSubtreeMouseLeave={scheduleClose}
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
          data-hnav-top="true"
          onKeyDown={handleLinkKeyDown}
          className={triggerClass}
        >
          {renderHeadingIcon()}
          <span>{item.title}</span>
          {showNavBadges && item.badge && (
            <span className="rounded px-1.5 py-0.5 text-[10px] font-semibold bg-primary/15 text-primary">
              {item.badge}
            </span>
          )}
        </Link>
      )}
    </li>
  );
}
