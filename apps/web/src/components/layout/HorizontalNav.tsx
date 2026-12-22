/**
 * @fileoverview Permission-Filtered Top Horizontal Navigation Bar
 * @module components/layout/HorizontalNav
 * @description
 * Single-row desktop horizontal menu with ResizeObserver-driven overflow collapsing
 * into an accessible "More" dropdown menu and sticky/static topbar coordination.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { ChevronDown } from 'lucide-react';
import { NAVIGATION_REGISTRY } from '@/config/navigation';
import { useCurrentUser } from '@/hooks/use-permissions';
import { filterNavigationSections } from '@/lib/navigation-filter';
import { cn } from '@/lib/utils';
import { useLayoutStore } from '@/store/layout';
import type { NavItem } from '@/types/navigation';
import { HorizontalHeadingItem } from './HorizontalHeadingItem';

const MORE_RESERVE_PX = 104;

/**
 * Single-row enterprise Horizontal Top Navigation Bar with dynamic overflow `"More"` dropdown.
 */
export function HorizontalNav() {
  const layoutMode = useLayoutStore((s) => s.layoutMode);
  const stickyHeader = useLayoutStore((s) => s.stickyHeader);
  const showNavIcons = useLayoutStore((s) => s.showNavIcons);
  const showNavBadges = useLayoutStore((s) => s.showNavBadges);
  const navDensity = useLayoutStore((s) => s.navDensity);
  const location = useLocation();
  const user = useCurrentUser();

  const headingItems = useMemo<NavItem[]>(() => {
    const visible = filterNavigationSections(NAVIGATION_REGISTRY, user);
    return visible.map((section) =>
      section.items.length === 1
        ? section.items[0]
        : {
            id: `h_${section.id}`,
            title: section.sectionTitle,
            children: section.items,
          },
    );
  }, [user]);

  const navWrapperRef = useRef<HTMLElement>(null);
  const measureRowRef = useRef<HTMLDivElement>(null);
  const [visibleCount, setVisibleCount] = useState<number>(headingItems.length);

  const recomputeOverflow = useCallback(() => {
    const container = navWrapperRef.current;
    const measureRow = measureRowRef.current;
    if (!container || !measureRow || headingItems.length === 0) {
      setVisibleCount(headingItems.length);
      return;
    }

    const containerWidth = container.clientWidth;
    if (containerWidth <= 0) {
      setVisibleCount(headingItems.length);
      return;
    }

    const nodes = Array.from(measureRow.children) as HTMLElement[];
    const totalNeeded = nodes.reduce((acc, el) => acc + el.offsetWidth + 4, 0);
    if (totalNeeded <= containerWidth) {
      setVisibleCount(headingItems.length);
      return;
    }

    const budget = Math.max(120, containerWidth - MORE_RESERVE_PX);
    let running = 0;
    let count = 0;
    for (const el of nodes) {
      const w = el.offsetWidth + 4;
      if (running + w > budget) break;
      running += w;
      count += 1;
    }
    setVisibleCount(Math.max(1, count));
  }, [headingItems]);

  useEffect(() => {
    if (layoutMode !== 'horizontal') return;
    recomputeOverflow();
    if (typeof ResizeObserver === 'undefined' || !navWrapperRef.current) return;
    const observer = new ResizeObserver(() => recomputeOverflow());
    observer.observe(navWrapperRef.current);
    return () => observer.disconnect();
  }, [layoutMode, recomputeOverflow]);

  if (layoutMode !== 'horizontal') {
    return null;
  }

  const clampedCount = Math.min(headingItems.length, Math.max(1, visibleCount));
  const visibleItems = headingItems.slice(0, clampedCount);
  const overflowItems = headingItems.slice(clampedCount);

  return (
    <div
      data-slot="horizontal-nav"
      style={{ background: 'var(--sidebar-bg)', borderColor: 'var(--sidebar-border)' }}
      className={cn(
        'hidden lg:block z-20 w-full border-b px-5 shadow-xs transition-colors duration-200',
        stickyHeader ? 'sticky top-[var(--topbar-height)]' : 'relative',
      )}
    >
      <div className="relative max-w-full mx-auto flex items-center h-11">
        <div
          ref={measureRowRef}
          aria-hidden="true"
          className="pointer-events-none invisible absolute left-0 top-0 flex items-center gap-1 whitespace-nowrap"
        >
          {headingItems.map((heading) => (
            <span
              key={`measure-${heading.id}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium whitespace-nowrap"
            >
              {showNavIcons && heading.icon && <heading.icon className="h-3.5 w-3.5 shrink-0" />}
              <span>{heading.title}</span>
              {showNavBadges && heading.badge && (
                <span className="px-1.5 py-0.5 text-[10px]">{heading.badge}</span>
              )}
              {heading.children?.length ? <ChevronDown className="h-3 w-3" /> : null}
            </span>
          ))}
        </div>

        <nav ref={navWrapperRef} aria-label="Horizontal Main Navigation" className="flex-1 min-w-0 flex items-center">
          <ul
            role="menubar"
            data-hnav-bar="true"
            className="flex items-center gap-1 flex-nowrap py-1 w-full"
          >
            {visibleItems.map((heading) => (
              <HorizontalHeadingItem
                key={heading.id}
                item={heading}
                pathname={location.pathname}
                showNavIcons={showNavIcons}
                showNavBadges={showNavBadges}
                navDensity={navDensity}
              />
            ))}
            {overflowItems.length > 0 && (
              <HorizontalHeadingItem
                item={{
                  id: '__horizontal_overflow__',
                  title: 'More',
                  badge: `${overflowItems.length}`,
                  children: overflowItems,
                }}
                pathname={location.pathname}
                showNavIcons={showNavIcons}
                showNavBadges={showNavBadges}
                navDensity={navDensity}
                isOverflowTrigger
              />
            )}
          </ul>
        </nav>
      </div>
    </div>
  );
}
