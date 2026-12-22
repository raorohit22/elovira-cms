/**
 * @fileoverview Top Application Header Navigation Bar
 * @module components/layout/Header
 * @description
 * Global command header providing:
 * - Breakpoint-aware slide-over drawer toggle (`hidden` desktop + all `< lg` viewports).
 * - Desktop sidebar rail collapse toggle (`default` and `full-width` modes).
 * - High-contrast search bar, organization/branch/locale selectors, calendar, notifications, and profile.
 */

import {
  Calendar,
  Command,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
} from 'lucide-react';
import { Link } from 'react-router';
import { Button, Input } from '@elovira/ui';
import { BrandLogo } from '@/components/common/BrandLogo';
import { NotificationDropdown } from '@/components/common/NotificationDropdown';
import { ProfileDropdown } from '@/components/common/ProfileDropdown';
import { resolveDefaultLandingRoute } from '@/config/route-permissions';
import { resolveShellGeometry } from '@/features/layout-engine/layout-config';
import { usePermissions } from '@/hooks/use-permissions';
import { cn } from '@/lib/utils';
import { useLayoutStore } from '@/store/layout';
import { HeaderScopeSelectors } from './HeaderScopeSelectors';

const DARK_TOPBAR_SURFACES = new Set(['topbar2', 'topbar3', 'topbar5', 'topbar6']);

/** Top application header bar aligned with centralized shell geometry and WCAG surface contrast. */
export function Header() {
  const layoutMode = useLayoutStore((s) => s.layoutMode);
  const resolvedTheme = useLayoutStore((s) => s.resolvedTheme);
  const topbarColor = useLayoutStore((s) => s.topbarColor);
  const stickyHeader = useLayoutStore((s) => s.stickyHeader);
  const drawerOpen = useLayoutStore((s) => s.drawerOpen);
  const toggleDrawer = useLayoutStore((s) => s.toggleDrawer);
  const desktopSidebarCollapsed = useLayoutStore((s) => s.desktopSidebarCollapsed);
  const toggleDesktopCollapse = useLayoutStore((s) => s.toggleDesktopCollapse);
  const sidebarHovered = useLayoutStore((s) => s.sidebarHovered);
  const miniHoverExpand = useLayoutStore((s) => s.miniHoverExpand);
  const fullWidthWorkspace = useLayoutStore((s) => s.fullWidthWorkspace);
  const sidebarWidth = useLayoutStore((s) => s.sidebarWidth);
  const compactSidebarWidth = useLayoutStore((s) => s.compactSidebarWidth);

  const geometry = resolveShellGeometry({
    layoutMode,
    desktopSidebarCollapsed,
    sidebarHovered,
    miniHoverExpand,
    fullWidthWorkspace,
    sidebarWidth,
    compactSidebarWidth,
  });

  const { user, hasPermission } = usePermissions();
  const homePath = resolveDefaultLandingRoute(user);
  const calendarTarget = hasPermission('clinic:appointments:read')
    ? '/receptionist-appointment-calendar'
    : hasPermission('clinic:doctor-portal:read')
      ? '/doctors-schedules'
      : '/profile';

  const isDesktopHiddenMode = geometry.navigationKind === 'hidden-drawer';
  const topbarLogoSurface: 'light' | 'dark' =
    DARK_TOPBAR_SURFACES.has(topbarColor) || (topbarColor === 'white' && resolvedTheme === 'dark')
      ? 'dark'
      : 'light';

  const triggerBtnClass =
    'rounded-full border border-[var(--topbar-control-border)] bg-[var(--topbar-control-bg)] text-[var(--topbar-fg)] hover:bg-[var(--topbar-hover-bg)] hover:text-[var(--topbar-hover-fg)] transition-colors';
  const actionBtnClass =
    'border border-[var(--topbar-control-border)] bg-[var(--topbar-control-bg)] text-[var(--topbar-fg)] hover:bg-[var(--topbar-hover-bg)] hover:text-[var(--topbar-hover-fg)] transition-colors';

  return (
    <header
      data-topbar-sticky={stickyHeader ? 'true' : 'false'}
      style={{ background: 'var(--topbar-bg)' }}
      className={cn(
        'z-30 flex h-[var(--topbar-height)] w-full items-center justify-between border-b border-[var(--topbar-border)] px-5 transition-all duration-200',
        stickyHeader ? 'sticky top-0' : 'relative',
      )}
    >
      <div className="flex items-center gap-3 flex-1 min-w-0">
        {geometry.navigationKind === 'horizontal' && (
          <Link to={homePath} className="hidden lg:flex items-center mr-2 flex-shrink-0">
            <BrandLogo variant="compact" surface={topbarLogoSurface} className="h-[30px]" />
          </Link>
        )}

        {geometry.showHeaderDrawerButton && (
          <Button
            type="button"
            onClick={toggleDrawer}
            size="icon-xs"
            data-testid="header-drawer-toggle"
            aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={drawerOpen}
            data-title="Navigation Menu (Alt+B)"
            className={cn(triggerBtnClass, isDesktopHiddenMode ? 'flex' : 'flex lg:hidden')}
          >
            <Menu className="h-4 w-4" />
          </Button>
        )}

        {geometry.showHeaderCollapseButton && (
          <Button
            type="button"
            onClick={toggleDesktopCollapse}
            size="icon-xs"
            data-testid="header-collapse-toggle"
            aria-label={desktopSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!desktopSidebarCollapsed}
            data-title={
              desktopSidebarCollapsed ? 'Expand Sidebar (Alt+B)' : 'Collapse Sidebar (Alt+B)'
            }
            className={cn(triggerBtnClass, 'hidden lg:flex')}
          >
            {desktopSidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </Button>
        )}

        <div className="hidden lg:flex relative items-center">
          <Search className="absolute left-2.5 h-4 w-4 text-[var(--topbar-muted)]" />
          <Input
            type="text"
            placeholder="Search"
            className="h-8 w-53! bg-[var(--topbar-control-bg)] pl-8 pr-8 text-xs text-[var(--topbar-fg)] placeholder:text-[var(--topbar-muted)] shadow-xs border-[var(--topbar-control-border)] focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary transition-colors"
          />
          <div className="absolute right-1.5 flex h-[22px] w-[22px] items-center justify-center rounded border border-[var(--topbar-control-border)] bg-[var(--topbar-bg)] shadow-2xs">
            <Command className="h-3.5 w-3.5 text-[var(--topbar-fg)]" />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon-sm"
          className={cn('lg:hidden', actionBtnClass)}
          data-title="Search"
          aria-label="Search"
        >
          <Search className="h-4 w-4" />
        </Button>

        <HeaderScopeSelectors />

        <div className="flex items-center gap-2">
          <Button
            asChild
            variant="ghost"
            size="icon-sm"
            className={actionBtnClass}
            data-title="Calendar"
          >
            <Link to={calendarTarget} aria-label="Calendar">
              <Calendar className="h-4 w-4" />
            </Link>
          </Button>

          <NotificationDropdown />
        </div>

        <ProfileDropdown />
      </div>
    </header>
  );
}
