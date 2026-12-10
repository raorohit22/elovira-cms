/**
 * @fileoverview Permission-Filtered Top Horizontal Navigation Bar
 * @module components/layout/HorizontalNav
 */

import { useState, useRef, useEffect, useLayoutEffect, useMemo } from 'react';
import { Link, useLocation } from 'react-router';
import { ChevronDown, ChevronRight, ChevronLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { NAVIGATION_REGISTRY } from '@/config/navigation';
import type { NavItem } from '@/types/navigation';
import { filterNavigationSections } from '@/lib/navigation-filter';
import { useCurrentUser } from '@/hooks/use-permissions';
import { useLayoutStore } from '@/store/layout';
import { isNavPathMatch, hasActiveDescendant } from '@/lib/navigation-active';

function FlyoutSubmenuItem({
  item,
  pathname,
  parentSide = 'right',
  onNavigate,
}: {
  item: NavItem;
  pathname: string;
  parentSide?: 'left' | 'right';
  onNavigate: () => void;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [flyoutSide, setFlyoutSide] = useState<'left' | 'right'>(parentSide);
  const itemRef = useRef<HTMLLIElement>(null);
  const flyoutRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasChildren = Boolean(item.children?.length);

  const isActive = item.path
    ? isNavPathMatch(item.path, pathname)
    : hasChildren && hasActiveDescendant(item.children!, pathname);

  const handleEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (itemRef.current) {
      const rect = itemRef.current.getBoundingClientRect();
      setFlyoutSide(rect.right + 220 > window.innerWidth - 8 ? 'left' : parentSide);
    }
    setIsHovered(true);
  };

  const handleLeave = () => {
    timeoutRef.current = setTimeout(() => setIsHovered(false), 120);
  };

  useLayoutEffect(() => {
    if (!isHovered || !flyoutRef.current) return;
    const rect = flyoutRef.current.getBoundingClientRect();
    if (rect.right > window.innerWidth - 8) setFlyoutSide('left');
    else if (rect.left < 8) setFlyoutSide('right');
  }, [isHovered]);

  return (
    <li ref={itemRef} className="relative" onMouseEnter={handleEnter} onMouseLeave={handleLeave}>
      {hasChildren ? (
        <>
          <div
            className={cn(
              'flex items-center justify-between px-3.5 py-2 cursor-pointer select-none',
              isActive ? 'text-primary font-semibold bg-primary/5' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-primary',
            )}
          >
            <div className="flex items-center gap-2 truncate">
              {item.icon && <item.icon className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />}
              <span className="truncate">{item.title}</span>
            </div>
            {flyoutSide === 'left' ? <ChevronLeft className="h-3.5 w-3.5 ml-2 shrink-0" /> : <ChevronRight className="h-3.5 w-3.5 ml-2 shrink-0" />}
          </div>
          {isHovered && (
            <div ref={flyoutRef} className={cn('absolute top-0 z-50 overflow-visible', flyoutSide === 'left' ? 'right-full pr-1.5' : 'left-full pl-1.5')}>
              <FlyoutSubmenuList items={item.children!} pathname={pathname} side={flyoutSide} onNavigate={onNavigate} />
            </div>
          )}
        </>
      ) : (
        <Link
          to={item.path || '/'}
          onClick={onNavigate}
          className={cn(
            'flex items-center gap-2 px-3.5 py-2 truncate',
            isActive ? 'text-primary font-semibold bg-primary/10' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-primary',
          )}
        >
          {item.icon && <item.icon className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />}
          <span className="truncate">{item.title}</span>
        </Link>
      )}
    </li>
  );
}

function FlyoutSubmenuList({
  items,
  pathname,
  side = 'right',
  onNavigate,
}: {
  items: readonly NavItem[];
  pathname: string;
  side?: 'left' | 'right';
  onNavigate: () => void;
}) {
  return (
    <ul className="min-w-[210px] rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl py-1 text-xs z-50 overflow-visible">
      {items.map((item) => (
        <FlyoutSubmenuItem key={item.id} item={item} pathname={pathname} parentSide={side} onNavigate={onNavigate} />
      ))}
    </ul>
  );
}

function HorizontalHeadingItem({ item, pathname }: { item: NavItem; pathname: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownAlign, setDropdownAlign] = useState<'left' | 'right'>('left');
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasChildren = Boolean(item.children?.length);

  const isActive = item.path
    ? isNavPathMatch(item.path, pathname)
    : hasChildren && hasActiveDescendant(item.children!, pathname);

  const handleEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setDropdownAlign(rect.left + 240 > window.innerWidth - 16 ? 'right' : 'left');
    }
    setIsOpen(true);
  };

  const handleLeave = () => {
    timeoutRef.current = setTimeout(() => setIsOpen(false), 140);
  };

  useLayoutEffect(() => {
    if (!isOpen || !dropdownRef.current) return;
    const rect = dropdownRef.current.getBoundingClientRect();
    if (rect.right > window.innerWidth - 10) setDropdownAlign('right');
    else if (rect.left < 10) setDropdownAlign('left');
  }, [isOpen]);

  useEffect(() => () => { if (timeoutRef.current) clearTimeout(timeoutRef.current); }, []);

  return (
    <li className="relative" onMouseEnter={handleEnter} onMouseLeave={handleLeave}>
      {hasChildren ? (
        <>
          <button
            ref={buttonRef}
            type="button"
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xs transition-colors whitespace-nowrap',
              isActive ? 'text-primary bg-primary/10 font-semibold shadow-xs' : 'text-[var(--sidebar-fg)] hover:text-primary hover:bg-[var(--sidebar-hover-bg)]',
            )}
          >
            {item.icon && <item.icon className="h-3.5 w-3.5 shrink-0" />}
            <span>{item.title}</span>
            <ChevronDown className={cn('h-3 w-3 transition-transform', isOpen ? 'rotate-180 text-primary' : 'text-muted-foreground')} />
          </button>
          {isOpen && (
            <div ref={dropdownRef} className={cn('absolute top-full z-50 pt-1.5 overflow-visible', dropdownAlign === 'right' ? 'right-0' : 'left-0')}>
              <FlyoutSubmenuList items={item.children!} pathname={pathname} side={dropdownAlign} onNavigate={() => setIsOpen(false)} />
            </div>
          )}
        </>
      ) : (
        <Link
          to={item.path || '/'}
          className={cn(
            'flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xs transition-colors whitespace-nowrap',
            isActive ? 'text-primary bg-primary/10 font-semibold shadow-xs' : 'text-[var(--sidebar-fg)] hover:text-primary hover:bg-[var(--sidebar-hover-bg)]',
          )}
        >
          {item.icon && <item.icon className="h-3.5 w-3.5 shrink-0" />}
          <span>{item.title}</span>
        </Link>
      )}
    </li>
  );
}

/**
 * Horizontal Top Navigation Bar consuming the unified permission-filtered registry.
 */
export function HorizontalNav() {
  const { layoutMode } = useLayoutStore();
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

  if (layoutMode !== 'horizontal') {
    return null;
  }

  return (
    <div
      style={{ background: 'var(--sidebar-bg)', borderColor: 'var(--sidebar-border)' }}
      className="hidden lg:block sticky top-[var(--topbar-height)] z-40 w-full border-b px-5 shadow-xs transition-colors duration-300"
    >
      <div className="max-w-full mx-auto flex items-center justify-between h-11">
        <nav aria-label="Horizontal Main Navigation" className="flex-1 flex items-center">
          <ul className="flex items-center gap-1 flex-wrap py-1">
            {headingItems.map((heading) => (
              <HorizontalHeadingItem key={heading.id} item={heading} pathname={location.pathname} />
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
