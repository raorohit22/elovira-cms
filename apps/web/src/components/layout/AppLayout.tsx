/**
 * Enterprise Application Shell Layout Component
 *
 * Coordinates the master frame layout of Elovira Healthcare across all five
 * enterprise layout modes (`default`, `mini`, `hidden`, `full-width`, `horizontal`)
 * via centralized `resolveShellGeometry()` without shifting viewport content on hover
 * or hardcoding navigation exceptions.
 *
 * @module components/layout/AppLayout
 */

import { Suspense, useEffect, useRef, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { Loader2 } from 'lucide-react';
import { Outlet, useLocation } from 'react-router';
import { ProtectedRoute } from '@/components/common/ProtectedRoute';
import { resolveDefaultLandingRoute } from '@/config/route-permissions';
import { useLayoutShortcuts } from '@/features/layout-engine/hooks/useLayoutShortcuts';
import { resolveShellGeometry } from '@/features/layout-engine/layout-config';
import { LockScreen } from '@/features/fast-lock/components/LockScreen';
import { PinSetupDialog } from '@/features/fast-lock/components/PinSetupDialog';
import { useFastLockRuntime } from '@/features/fast-lock/hooks/useFastLockRuntime';
import { GlobalSearchCommandDialog } from '@/features/global-search/components/GlobalSearchCommandDialog';
import { useGlobalSearchShortcut } from '@/features/global-search/hooks/useGlobalSearchShortcut';
import { NotificationRealtimeProvider } from '@/features/notifications/components/NotificationRealtimeProvider';
import { useAppearanceRuntime } from '@/hooks/useAppearanceRuntime';
import { useCurrentUser } from '@/hooks/use-permissions';
import { cn } from '@/lib/utils';
import { MOTION_CLASSES } from '@/config/motion';
import { useAuthStore } from '@/store/auth';
import { useEnterpriseContext } from '@/store/enterprise-context';
import { useFastLockStore } from '@/store/fast-lock';
import { useLayoutStore } from '@/store/layout';
import { Header } from './Header';
import { HorizontalNav } from './HorizontalNav';
import { Sidebar } from './Sidebar';
import { WorkspaceContainer } from './WorkspaceContainer';

function RouteSuspenseFallback() {
  return (
    <div className="flex min-h-[240px] w-full items-center justify-center text-muted-foreground">
      <Loader2 className="h-6 w-6 animate-spin text-primary" />
    </div>
  );
}

/** Master shell layout container wrapping all authenticated and public route views. */
export function AppLayout() {
  const location = useLocation();
  const user = useCurrentUser();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { branding, bootstrapEnterpriseContext } = useEnterpriseContext();
  const isLocked = useFastLockStore((s) => s.isLocked);
  const setupDialogOpen = useFastLockStore((s) => s.setupDialogOpen);
  const lockAfterSetup = useFastLockStore((s) => s.lockAfterSetup);
  const openSetupDialog = useFastLockStore((s) => s.openSetupDialog);
  const closeSetupDialog = useFastLockStore((s) => s.closeSetupDialog);
  const shellRef = useRef<HTMLDivElement | null>(null);

  const layoutMode = useLayoutStore((s) => s.layoutMode);
  const desktopSidebarCollapsed = useLayoutStore((s) => s.desktopSidebarCollapsed);
  const sidebarHovered = useLayoutStore((s) => s.sidebarHovered);
  const miniHoverExpand = useLayoutStore((s) => s.miniHoverExpand);
  const fullWidthWorkspace = useLayoutStore((s) => s.fullWidthWorkspace);
  const pageWidthMode = useLayoutStore((s) => s.pageWidthMode);
  const sidebarWidth = useLayoutStore((s) => s.sidebarWidth);
  const compactSidebarWidth = useLayoutStore((s) => s.compactSidebarWidth);
  const stickyHeader = useLayoutStore((s) => s.stickyHeader);
  const navDensity = useLayoutStore((s) => s.navDensity);
  const resolvedTheme = useLayoutStore((s) => s.resolvedTheme);
  const sidebarColor = useLayoutStore((s) => s.sidebarColor);
  const topbarColor = useLayoutStore((s) => s.topbarColor);
  const themeColor = useLayoutStore((s) => s.themeColor);

  useAppearanceRuntime();
  useLayoutShortcuts();

  const effectiveThemeColor = branding.enforceOrgPalette ? 'primary' : themeColor;
  const isDarkTheme = resolvedTheme === 'dark';

  const isAuthRoute =
    location.pathname.startsWith('/login') ||
    location.pathname.startsWith('/register') ||
    location.pathname.startsWith('/forgot-password') ||
    location.pathname.startsWith('/reset-password') ||
    location.pathname.startsWith('/email-verification') ||
    location.pathname.startsWith('/two-step-verification') ||
    location.pathname.startsWith('/lock-screen') ||
    location.pathname.startsWith('/error-') ||
    location.pathname.startsWith('/kiosk') ||
    location.pathname.startsWith('/queue-display');

  const geometry = resolveShellGeometry({
    layoutMode,
    desktopSidebarCollapsed,
    sidebarHovered,
    miniHoverExpand,
    fullWidthWorkspace,
    sidebarWidth,
    compactSidebarWidth,
  });

  const showFastLockOverlay = Boolean(!isAuthRoute && isAuthenticated && isLocked);
  useFastLockRuntime(!isAuthRoute);
  useGlobalSearchShortcut(!isAuthRoute && isAuthenticated && !showFastLockOverlay);

  useEffect(() => {
    document.body.dataset.fastLocked = showFastLockOverlay ? 'true' : 'false';
    if (shellRef.current) {
      (shellRef.current as HTMLElement & { inert: boolean }).inert = showFastLockOverlay;
    }
    return () => {
      document.body.dataset.fastLocked = 'false';
    };
  }, [showFastLockOverlay]);

  useEffect(() => {
    void bootstrapEnterpriseContext();
  }, [bootstrapEnterpriseContext]);

  if (isAuthRoute) {
    return (
      <div
        data-sidebar={sidebarColor}
        data-topbar={topbarColor}
        data-color={effectiveThemeColor}
        data-layout={layoutMode}
        className={cn(
          'relative min-h-screen w-full bg-background text-foreground',
          isDarkTheme ? 'dark' : '',
        )}
      >
        <Suspense fallback={<RouteSuspenseFallback />}>
          <Outlet />
        </Suspense>
      </div>
    );
  }

  const workspaceStyle = {
    '--workspace-desktop-margin': `${geometry.desktopWorkspaceMarginPx}px`,
  } as CSSProperties;

  return (
    <div
      data-sidebar={sidebarColor}
      data-topbar={topbarColor}
      data-color={effectiveThemeColor}
      data-layout={layoutMode}
      data-full-width={geometry.isFullWidthWorkspace ? 'true' : 'false'}
      data-sticky-header={stickyHeader ? 'true' : 'false'}
      data-nav-density={navDensity}
      className={cn(
        'relative flex min-h-screen w-full bg-background text-foreground',
        isDarkTheme ? 'dark' : '',
      )}
    >
      <div
        ref={shellRef}
        aria-hidden={showFastLockOverlay}
        className={cn('contents', showFastLockOverlay && 'hidden')}
      >
        <Sidebar />
        <div
          data-slot="workspace-shell"
          style={workspaceStyle}
          className={cn(
            'elovira-workspace-shell flex flex-1 min-w-0 flex-col',
            MOTION_CLASSES.shellWorkspace,
          )}
        >
          <Header />
          {geometry.navigationKind === 'horizontal' && <HorizontalNav />}
          <WorkspaceContainer
            isFullWidthWorkspace={geometry.isFullWidthWorkspace}
            pageWidthMode={geometry.isFullWidthWorkspace ? 'full-width' : pageWidthMode}
            appTitle={branding.appTitle}
            copyrightNotice={branding.copyrightNotice}
            homePath={resolveDefaultLandingRoute(user)}
          >
            <ProtectedRoute>
              <Suspense fallback={<RouteSuspenseFallback />}>
                <Outlet />
              </Suspense>
            </ProtectedRoute>
          </WorkspaceContainer>
        </div>
      </div>

      <PinSetupDialog
        open={setupDialogOpen}
        onOpenChange={(open) => (open ? openSetupDialog(false) : closeSetupDialog())}
        lockAfterSetup={lockAfterSetup}
      />

      {!isAuthRoute && isAuthenticated && !showFastLockOverlay ? (
        <>
          <GlobalSearchCommandDialog />
          <NotificationRealtimeProvider />
        </>
      ) : null}

      {showFastLockOverlay && typeof document !== 'undefined'
        ? createPortal(
            <div data-fast-lock-portal="true">
              <LockScreen />
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
