/**
 * Enterprise Application Shell Layout Component
 *
 * Coordinates the master frame layout of the Preclinic application:
 * 1. Synchronizes `themeMode` ('light' / 'dark') directly with the `html.dark` classList.
 * 2. Injects dataset attributes (`data-sidebar`, `data-topbar`, `data-color`, `data-layout`)
 *    onto the outer container to trigger CSS custom property styling tokens.
 * 3. Dynamically calculates left margin offsets based on active sidebar presentation modes:
 *    - Full Width: 0px offset
 *    - Hidden: 0px (desktop) or expanded via drawer
 *    - Mini (Compact): `var(--sidenav-width-sm)` (or expanded on cursor hover)
 *    - Default: `var(--sidenav-width)`
 * 4. Mounts the persistent `Sidebar`, `Header`, `<Outlet />` router viewport, and `ThemeCustomizer`.
 *
 * @module components/layout/AppLayout
 */

import { Outlet, Link, useLocation } from "react-router";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { HorizontalNav } from "./HorizontalNav";
import { ThemeCustomizer } from "./ThemeCustomizer";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";
import { useLayoutStore } from "@/store/layout";
import { useEnterpriseContext } from "@/store/enterprise-context";
import { cn } from "@/lib/utils";
import { Suspense, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Loader2 } from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { useFastLockStore } from "@/store/fast-lock";
import { useFastLockRuntime } from "@/features/fast-lock/hooks/useFastLockRuntime";
import { LockScreen } from "@/features/fast-lock/components/LockScreen";
import { PinSetupDialog } from "@/features/fast-lock/components/PinSetupDialog";

function RouteSuspenseFallback() {
  return (
    <div className="flex min-h-[240px] w-full items-center justify-center text-muted-foreground">
      <Loader2 className="h-6 w-6 animate-spin text-primary" />
    </div>
  );
}

/**
 * Shell layout container wrapping all sub-route views.
 */
export function AppLayout() {
  const location = useLocation();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { branding, bootstrapEnterpriseContext } = useEnterpriseContext();
  const isLocked = useFastLockStore((s) => s.isLocked);
  const setupDialogOpen = useFastLockStore((s) => s.setupDialogOpen);
  const lockAfterSetup = useFastLockStore((s) => s.lockAfterSetup);
  const openSetupDialog = useFastLockStore((s) => s.openSetupDialog);
  const closeSetupDialog = useFastLockStore((s) => s.closeSetupDialog);
  const shellRef = useRef<HTMLDivElement | null>(null);
  const {
    layoutMode,
    sidebarCollapsed,
    themeMode,
    sidebarHovered,
    sidebarColor,
    topbarColor,
    themeColor,
  } = useLayoutStore();

  const isAuthRoute =
    location.pathname.startsWith("/login") ||
    location.pathname.startsWith("/register") ||
    location.pathname.startsWith("/forgot-password") ||
    location.pathname.startsWith("/reset-password") ||
    location.pathname.startsWith("/email-verification") ||
    location.pathname.startsWith("/two-step-verification") ||
    location.pathname.startsWith("/lock-screen") ||
    location.pathname.startsWith("/error-") ||
    location.pathname.startsWith("/kiosk") ||
    location.pathname.startsWith("/queue-display");

  const baseIsMini = layoutMode === "mini" || sidebarCollapsed;
  const isMini = baseIsMini && !sidebarHovered;
  const isHidden = layoutMode === "hidden";
  const isFullWidth = layoutMode === "full-width";
  const isHorizontal = layoutMode === "horizontal";
  const showFastLockOverlay = Boolean(!isAuthRoute && isAuthenticated && isLocked);

  useFastLockRuntime(!isAuthRoute);

  useEffect(() => {
    document.body.dataset.fastLocked = showFastLockOverlay ? "true" : "false";
    if (shellRef.current) {
      (shellRef.current as HTMLElement & { inert: boolean }).inert = showFastLockOverlay;
    }
    return () => {
      document.body.dataset.fastLocked = "false";
    };
  }, [showFastLockOverlay]);

  // Synchronize dark theme class and tenant white-label branding + locale on boot
  useEffect(() => {
    void bootstrapEnterpriseContext();
  }, [bootstrapEnterpriseContext]);

  useEffect(() => {
    if (themeMode === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [themeMode]);

  // When rendering authentication routes, provide standalone full-screen presentation
  if (isAuthRoute) {
    return (
      <div
        data-sidebar={sidebarColor}
        data-topbar={topbarColor}
        data-color={themeColor}
        data-layout={layoutMode}
        className={cn(
          "relative min-h-screen w-full bg-background text-foreground",
          themeMode === "dark" ? "dark" : ""
        )}
      >
        <Suspense fallback={<RouteSuspenseFallback />}>
          <Outlet />
        </Suspense>
        <ThemeCustomizer />
      </div>
    );
  }

  return (
    <div
      data-sidebar={sidebarColor}
      data-topbar={topbarColor}
      data-color={themeColor}
      data-layout={layoutMode}
      className={cn(
        "relative flex min-h-screen w-full bg-background text-foreground",
        themeMode === "dark" ? "dark" : "",
      )}
    >
      <div
        ref={shellRef}
        aria-hidden={showFastLockOverlay}
        className={cn("contents", showFastLockOverlay && "hidden")}
      >
        <Sidebar />
        <div
          className={cn(
            "flex flex-1 min-w-0 flex-col transition-all duration-300",
            isFullWidth || isHorizontal
              ? "ml-0"
              : isHidden
                ? sidebarCollapsed
                  ? "lg:ml-[var(--sidenav-width)]"
                  : "ml-0"
                : isMini
                  ? "lg:ml-[var(--sidenav-width-sm)]"
                  : "lg:ml-[var(--sidenav-width)]",
          )}
        >
          <Header />
          {isHorizontal && <HorizontalNav />}
          <main className="flex-1 p-4 bg-[var(--color-muted)]">
            <ProtectedRoute>
              <Suspense fallback={<RouteSuspenseFallback />}>
                <Outlet />
              </Suspense>
            </ProtectedRoute>
          </main>

          {/* Footer Start */}
          <div className="text-center bg-[var(--color-card)] p-0.5 border-t border-[var(--color-border)]">
            <p className="text-[var(--color-foreground)] mb-0 text-[10px]">
              <Link
                to="/"
                className="text-primary hover:underline transition-colors"
              >
                {branding.appTitle}
              </Link>{" "}
              {branding.copyrightNotice}
            </p>
          </div>
          {/* Footer End */}
        </div>
        <ThemeCustomizer />
      </div>

      <PinSetupDialog
        open={setupDialogOpen}
        onOpenChange={(open) => (open ? openSetupDialog(false) : closeSetupDialog())}
        lockAfterSetup={lockAfterSetup}
      />

      {showFastLockOverlay && typeof document !== "undefined"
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
