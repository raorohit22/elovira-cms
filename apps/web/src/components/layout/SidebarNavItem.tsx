/**
 * @fileoverview Permission-Filtered Vertical Sidebar Navigation Item
 * @module components/layout/SidebarNavItem
 */

import { useState } from 'react';
import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { NavItem } from '@/types/navigation';
import { hasActiveDescendant, isNavPathMatch } from '@/lib/navigation-active';

interface SidebarNavItemProps {
  item: NavItem;
  pathname: string;
  isMini: boolean;
  level?: number;
  onNavigate?: () => void;
}

export function SidebarNavItem({
  item,
  pathname,
  isMini,
  level = 0,
  onNavigate,
}: SidebarNavItemProps) {
  const hasChildren = Boolean(item.children && item.children.length > 0);
  const descendantActive = hasChildren && hasActiveDescendant(item.children!, pathname);
  const selfActive = Boolean(item.path && isNavPathMatch(item.path, pathname));
  const [manualOpen, setManualOpen] = useState<boolean | null>(null);
  const isOpen = manualOpen ?? descendantActive;

  const Icon = item.icon;

  if (hasChildren) {
    return (
      <li className="space-y-0.5">
        <button
          type="button"
          onClick={() => setManualOpen(!isOpen)}
          aria-expanded={isOpen}
          className={cn(
            'flex w-full items-center justify-between rounded-xs px-3 py-2 text-[13px] font-medium transition-colors',
            descendantActive
              ? 'bg-[var(--sidebar-active-bg)] text-[var(--sidebar-active-fg)]'
              : 'text-[var(--sidebar-fg)] hover:bg-[var(--sidebar-hover-bg)] hover:text-primary',
            level > 0 && 'pl-7 text-xs',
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
        className={cn(
          'flex items-center gap-2.5 rounded-xs px-3 py-2 text-[13px] font-medium transition-colors',
          selfActive
            ? 'bg-primary text-white shadow-xs'
            : 'text-[var(--sidebar-fg)] hover:bg-[var(--sidebar-hover-bg)] hover:text-primary',
          level > 0 && 'pl-6 text-xs',
        )}
      >
        {Icon && <Icon className="h-4 w-4 shrink-0" />}
        {!isMini && <span className="truncate">{item.title}</span>}
        {!isMini && item.badge && (
          <span className="ml-auto rounded px-1.5 py-0.5 text-[10px] font-semibold bg-primary/15 text-primary">
            {item.badge}
          </span>
        )}
      </Link>
    </li>
  );
}
