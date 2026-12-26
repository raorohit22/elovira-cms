/**
 * @fileoverview Unified Permission-Driven Sidebar & Slide-Over Drawer Component
 * @module components/layout/Sidebar
 * @description
 * Orchestrates vertical desktop sidebars (`default`, `full-width`), compact mini rails (`mini`)
 * with non-shifting overlay hover expansion, and universal accessible slide-over Sheet drawers
 * (`hidden` mode across all viewports + mobile `< lg` fallback for every layout mode).
 */

import { useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { X } from 'lucide-react';
import { Button, Sheet, SheetContent, SheetTitle, TooltipProvider } from '@elovira/ui';
import { BrandLogo } from '@/components/common/BrandLogo';
import { getDrawerStaggerStyle, MOTION_CLASSES } from '@/config/motion';
import { resolveDefaultLandingRoute } from '@/config/route-permissions';
import { resolveShellGeometry } from '@/features/layout-engine/layout-config';
import { resetToHomeModule, useActiveModuleNavigation } from '@/hooks/use-active-module-navigation';
import { useCurrentUser } from '@/hooks/use-permissions';
import { hasActiveDescendant } from '@/lib/navigation-active';
import { cn } from '@/lib/utils';
import { useLayoutStore } from '@/store/layout';
import type { NavItem, NavSection } from '@/types/navigation';
import { SidebarModuleHeader } from './SidebarModuleHeader';
import { SidebarNavItem } from './SidebarNavItem';

/** Collects ancestor group IDs along the active route so initial/route changes reveal active leaves. */
function collectActiveGroupIds(sections: readonly NavSection[], pathname: string): string[] {
  const activeIds: string[] = [];
  const visit = (items: readonly NavItem[]) => {
    for (const item of items) {
      if (item.children && item.children.length > 0) {
        if (hasActiveDescendant(item.children, pathname)) {
          activeIds.push(item.id);
        }
        visit(item.children);
      }
    }
  };
  for (const section of sections) {
    visit(section.items);
  }
  return activeIds;
}

interface SidebarContentProps {
  isMini: boolean;
  isDrawer?: boolean;
  onCloseDrawer?: () => void;
}

function SidebarContent({
  isMini,
  isDrawer = false,
  onCloseDrawer,
}: SidebarContentProps) {
  const location = useLocation();
  const user = useCurrentUser();
  const resolvedTheme = useLayoutStore((s) => s.resolvedTheme);
  const sidebarColor = useLayoutStore((s) => s.sidebarColor);
  const expandedNavGroups = useLayoutStore((s) => s.expandedNavGroups);
  const setExpandedNavGroups = useLayoutStore((s) => s.setExpandedNavGroups);
  const groupExpansionMode = useLayoutStore((s) => s.groupExpansionMode);

  const { activeModuleId, visibleSections, isMastersLoading } = useActiveModuleNavigation();

  // Sync active route ancestor groups when pathname changes
  useEffect(() => {
    const activeIds = collectActiveGroupIds(visibleSections, location.pathname);
    if (activeIds.length === 0) return;
    if (groupExpansionMode === 'accordion') {
      setExpandedNavGroups([activeIds[activeIds.length - 1]]);
      return;
    }
    const next = Array.from(new Set([...expandedNavGroups, ...activeIds]));
    if (next.length !== expandedNavGroups.length) {
      setExpandedNavGroups(next);
    }
    // Intentionally scoped to pathname + user section tree changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, visibleSections]);

  const homePath = resolveDefaultLandingRoute(user);
  const darkSidebarSurfaces = new Set(['sidebar3', 'sidebar4', 'sidebar6', 'sidebar7']);
  const logoSurface =
    darkSidebarSurfaces.has(sidebarColor) || (sidebarColor === 'light' && resolvedTheme === 'dark')
      ? 'dark'
      : 'light';

  const handleLogoClick = () => {
    resetToHomeModule(user);
    onCloseDrawer?.();
  };

  let staggerCursor = 0;

  return (
    <TooltipProvider delayDuration={160}>
      <div className="flex h-full flex-col bg-[var(--sidebar-bg)] text-[var(--sidebar-fg)] border-r border-[var(--sidebar-border)]">
      <div
        className={cn(
          'flex h-[var(--topbar-height)] items-center border-b border-[var(--sidebar-border)] shrink-0',
          isMini ? 'justify-center px-2' : 'justify-between px-4',
        )}
      >
        <Link
          to={homePath}
          onClick={handleLogoClick}
          data-testid="sidebar-brand-logo-link"
          className="flex items-center gap-2 min-w-0"
        >
          <BrandLogo
            variant={isMini ? 'mark' : 'compact'}
            surface={logoSurface}
          />
        </Link>

        {isDrawer && onCloseDrawer && (
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={onCloseDrawer}
            aria-label="Close navigation drawer"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      <SidebarModuleHeader
        moduleId={activeModuleId}
        isMini={isMini}
        onAfterTrigger={isDrawer ? onCloseDrawer : undefined}
      />

      <div className="flex-1 overflow-y-auto custom-scrollbar px-3 py-4">
        <nav aria-label={isDrawer ? 'Drawer Navigation' : 'Main Navigation'} className="space-y-5">
          {visibleSections.map((section, secIdx) => {
            const sectionStaggerStyle = getDrawerStaggerStyle(secIdx, isDrawer);
            return (
              <div key={section.id} className="space-y-1.5">
                {!isMini && (
                  <div
                    style={sectionStaggerStyle}
                    className={cn(
                      'px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--sidebar-muted)]',
                      isDrawer && MOTION_CLASSES.drawerStaggerItem,
                    )}
                  >
                    {section.sectionTitle}
                  </div>
                )}
                <ul className="space-y-1">
                  {section.items.map((item) => {
                    const idx = staggerCursor++;
                    return (
                      <SidebarNavItem
                        key={item.id}
                        item={item}
                        pathname={location.pathname}
                        isMini={isMini}
                        isDrawer={isDrawer}
                        staggerIndex={idx}
                        onNavigate={onCloseDrawer}
                      />
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>
        {isMastersLoading && !isMini && (
          <div className="mt-4 space-y-2 px-3" aria-busy="true" aria-label="Loading master catalogs">
            <div className="h-3 w-28 rounded bg-[var(--sidebar-hover-bg)] animate-pulse" />
            <div className="h-7 w-full rounded-md bg-[var(--sidebar-hover-bg)] animate-pulse" />
            <div className="h-7 w-full rounded-md bg-[var(--sidebar-hover-bg)] animate-pulse" />
          </div>
        )}
      </div>
    </div>
    </TooltipProvider>
  );
}

/**
 * Renders desktop vertical sidebar rail/panel (when enabled by active layout mode)
 * and the accessible slide-over navigation drawer Sheet.
 */
export function Sidebar() {
  const layoutMode = useLayoutStore((s) => s.layoutMode);
  const desktopSidebarCollapsed = useLayoutStore((s) => s.desktopSidebarCollapsed);
  const sidebarHovered = useLayoutStore((s) => s.sidebarHovered);
  const miniHoverExpand = useLayoutStore((s) => s.miniHoverExpand);
  const fullWidthWorkspace = useLayoutStore((s) => s.fullWidthWorkspace);
  const sidebarWidth = useLayoutStore((s) => s.sidebarWidth);
  const compactSidebarWidth = useLayoutStore((s) => s.compactSidebarWidth);
  const drawerOpen = useLayoutStore((s) => s.drawerOpen);
  const setDrawerOpen = useLayoutStore((s) => s.setDrawerOpen);
  const setSidebarHovered = useLayoutStore((s) => s.setSidebarHovered);

  const geometry = resolveShellGeometry({
    layoutMode,
    desktopSidebarCollapsed,
    sidebarHovered,
    miniHoverExpand,
    fullWidthWorkspace,
    sidebarWidth,
    compactSidebarWidth,
  });

  const renderVisualMini = geometry.isDesktopSidebarRail && !geometry.isOverlayExpanded;
  const allowDesktopDrawer = layoutMode === 'hidden';

  return (
    <>
      {geometry.hasDesktopSidebar && (
        <aside
          data-sidebar-shell="desktop"
          data-mini={geometry.isDesktopSidebarRail ? 'true' : 'false'}
          data-overlay-expanded={geometry.isOverlayExpanded ? 'true' : 'false'}
          style={{ width: `${geometry.desktopAsideWidthPx}px` }}
          onMouseEnter={() => {
            if (geometry.isDesktopSidebarRail && miniHoverExpand) {
              setSidebarHovered(true);
            }
          }}
          onMouseLeave={() => {
            if (sidebarHovered) {
              setSidebarHovered(false);
            }
          }}
          className={cn(
            'fixed inset-y-0 left-0 hidden lg:block',
            MOTION_CLASSES.shellAside,
            geometry.isOverlayExpanded
              ? 'z-50 shadow-2xl ring-1 ring-black/5 dark:ring-white/10'
              : 'z-40',
          )}
        >
          <SidebarContent isMini={renderVisualMini} />
        </aside>
      )}

      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent
          side="left"
          showCloseButton={false}
          data-sidebar-shell="drawer"
          className={cn(
            'w-[var(--sidenav-width)] max-w-[85vw] border-0 p-0 gap-0',
            !allowDesktopDrawer && 'lg:hidden',
          )}
        >
          <SheetTitle className="sr-only">Navigation Drawer</SheetTitle>
          <SidebarContent
            isMini={false}
            isDrawer
            onCloseDrawer={() => setDrawerOpen(false)}
          />
        </SheetContent>
      </Sheet>
    </>
  );
}
