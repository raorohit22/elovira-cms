/**
 * @fileoverview Unified Permission-Driven Sidebar Component
 * @module components/layout/Sidebar
 */

import { useMemo } from 'react';
import { Link, useLocation } from 'react-router';
import { Menu, X } from 'lucide-react';
import { Button, Sheet, SheetContent, SheetTitle } from '@elovira/ui';
import { useLayoutStore } from '@/store/layout';
import { useEnterpriseContext } from '@/store/enterprise-context';
import { useCurrentUser } from '@/hooks/use-permissions';
import { NAVIGATION_REGISTRY } from '@/config/navigation';
import { filterNavigationSections } from '@/lib/navigation-filter';
import { resolveDefaultLandingRoute } from '@/config/route-permissions';
import { SidebarNavItem } from './SidebarNavItem';
import logo from '@/assets/img/logo.svg';
import logoWhite from '@/assets/img/logo-white.svg';
import logoSmall from '@/assets/img/logo-small.svg';

function SidebarContent({
  isMini,
  onNavigate,
}: {
  isMini: boolean;
  onNavigate?: () => void;
}) {
  const location = useLocation();
  const user = useCurrentUser();
  const { branding } = useEnterpriseContext();
  const { resolvedTheme, layoutMode, setSidebarHovered, toggleSidebar } = useLayoutStore();
  const visibleSections = useMemo(
    () => filterNavigationSections(NAVIGATION_REGISTRY, user),
    [user],
  );
  const homePath = resolveDefaultLandingRoute(user);

  const logoSrc = isMini
    ? logoSmall
    : resolvedTheme === 'dark'
      ? branding.logoDarkUrl || logoWhite
      : branding.logoUrl || logo;

  return (
    <div
      className="flex h-full flex-col bg-[var(--sidebar-bg)] text-[var(--sidebar-fg)] border-r border-[var(--sidebar-border)]"
      onMouseEnter={() => layoutMode === 'mini' && setSidebarHovered(true)}
      onMouseLeave={() => layoutMode === 'mini' && setSidebarHovered(false)}
    >
      <div className="flex h-[var(--topbar-height)] items-center justify-between px-4 border-b border-[var(--sidebar-border)]">
        <Link to={homePath} onClick={onNavigate} className="flex items-center gap-2 min-w-0">
          <img src={logoSrc} alt={branding.appTitle} className="h-8 w-auto object-contain" />
        </Link>
        {onNavigate && (
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={toggleSidebar}
            aria-label="Close Sidebar"
            className="lg:hidden"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        <nav aria-label="Main Navigation" className="space-y-5">
          {visibleSections.map((section) => (
            <div key={section.id} className="space-y-1.5">
              {!isMini && (
                <div className="px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {section.sectionTitle}
                </div>
              )}
              <ul className="space-y-1">
                {section.items.map((item) => (
                  <SidebarNavItem
                    key={item.id}
                    item={item}
                    pathname={location.pathname}
                    isMini={isMini}
                    onNavigate={onNavigate}
                  />
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </div>
  );
}

export function Sidebar() {
  const { layoutMode, sidebarCollapsed, sidebarHovered, toggleSidebar } = useLayoutStore();
  const isMini = (layoutMode === 'mini' || sidebarCollapsed) && !sidebarHovered;
  const isHidden = layoutMode === 'hidden';
  const isFullWidth = layoutMode === 'full-width';
  const isHorizontal = layoutMode === 'horizontal';

  return (
    <>
      {!isHorizontal && !isFullWidth && (!isHidden || sidebarHovered) && (
        <aside
          data-sidebar-shell="desktop"
          style={{
            width: isMini ? 'var(--sidenav-width-sm)' : 'var(--sidenav-width)',
          }}
          className="fixed inset-y-0 left-0 z-40 hidden lg:block transition-all duration-300"
        >
          <SidebarContent isMini={isMini} />
        </aside>
      )}

      <Sheet
        open={sidebarCollapsed}
        onOpenChange={(open) => {
          if (open !== sidebarCollapsed) toggleSidebar();
        }}
      >
        <SheetContent
          side="left"
          showCloseButton={false}
          className="lg:hidden w-[var(--sidenav-width)] max-w-[85vw] border-0 p-0 gap-0"
        >
          <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
          <SidebarContent isMini={false} onNavigate={toggleSidebar} />
        </SheetContent>
      </Sheet>

      {isHidden && (
        <Button
          variant="outline"
          size="icon-sm"
          onClick={toggleSidebar}
          aria-label="Open Navigation Menu"
          className="fixed bottom-4 left-4 z-40 hidden lg:flex rounded-full shadow-md"
        >
          <Menu className="h-4 w-4" />
        </Button>
      )}
    </>
  );
}
