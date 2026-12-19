/**
 * Top Application Header Navigation Bar
 *
 * Sticky header component providing global interaction controls:
 * - Mobile sidebar drawer toggle with directional icons based on layout state.
 * - Global application search bar with shortcut key badge (Command / Ctrl).
 * - Calendar and Settings navigation shortcuts.
 * - Light / Dark mode quick-toggle button with sun/moon icon state.
 * - Clinical notification dropdown drawer.
 * - User authentication profile dropdown.
 *
 * The background and border colors adapt reactively using CSS custom properties
 * (`--topbar-bg`, `--topbar-border`, `--topbar-fg`).
 *
 * @module components/layout/Header
 */

import { useLayoutStore } from "@/store/layout";
import { useEnterpriseContext } from "@/store/enterprise-context";
import { useAuthStore } from "@/store/auth";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import {
  Search,
  Calendar,
  Settings,
  Moon,
  Sun,
  Command,
  ArrowRight,
  ListSortDescendingIcon,
  Globe,
  MapPin,
  Building2,
} from "lucide-react";
import { Link } from "react-router";
import {
  Button,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@elovira/ui";
import { cn } from "@/lib/utils";
import { usePermissions } from "@/hooks/use-permissions";
import { resolveDefaultLandingRoute } from "@/config/route-permissions";
import { ProfileDropdown } from "@/components/common/ProfileDropdown";
import { NotificationDropdown } from "@/components/common/NotificationDropdown";
import { FastLockButton } from "@/features/fast-lock/components/FastLockButton";
import logo from "@/assets/img/logo.svg";
import logoWhite from "@/assets/img/logo-white.svg";

/**
 * Top application header navigation bar.
 */
export function Header() {
  const {
    layoutMode,
    toggleSidebar,
    resolvedTheme,
    setThemeMode,
    sidebarCollapsed,
  } = useLayoutStore();
  const {
    branding,
    activeLocale,
    setActiveLocale,
    selectedBranchId,
    setSelectedBranchId,
    bootstrapEnterpriseContext,
  } = useEnterpriseContext();
  const {
    availableTenants,
    switchTenant,
    setSelectedBranchId: setAuthBranchId,
  } = useAuthStore();
  const { user, hasPermission } = usePermissions();
  const canReadBranches = hasPermission("clinic:branches:read");
  const { data: branches = [] } = useQuery<Array<{ id: string; name: string; code: string }>>({
    queryKey: ["header-branches"],
    queryFn: () => apiClient.get<Array<{ id: string; name: string; code: string }>>("/clinic/branches"),
    enabled: canReadBranches,
    staleTime: 60_000,
    retry: false,
  });
  const canAccessAllBranches = Boolean(
    user?.isSuperAdmin || !user?.allowedBranches || user.allowedBranches.includes("*"),
  );
  const authorizedBranches = canAccessAllBranches
    ? branches
    : branches.filter((b) => user!.allowedBranches!.includes(b.id));
  const activeBranchValue =
    selectedBranchId || (canAccessAllBranches ? "" : authorizedBranches[0]?.id || "");

  const handleBranchChange = (branchId: string) => {
    setSelectedBranchId(branchId);
    setAuthBranchId(branchId || null);
  };

  const handleTenantChange = async (tenantId: string) => {
    await switchTenant(tenantId);
    setSelectedBranchId("");
    await bootstrapEnterpriseContext();
  };
  const isMini = layoutMode === "mini";
  const homePath = resolveDefaultLandingRoute(user);
  const calendarTarget = hasPermission("clinic:appointments:read")
    ? "/receptionist-appointment-calendar"
    : hasPermission("clinic:doctor-portal:read")
      ? "/doctors-schedules"
      : "/profile";
  const settingsTarget = hasPermission("branding:read") ? "/organization-settings" : "/profile-settings";

  return (
    <header
      style={{ background: "var(--topbar-bg)" }}
      className="sticky top-0 z-50 flex h-[var(--topbar-height)] w-full items-center justify-between border-b border-[var(--topbar-border)] px-5 transition-all duration-300"
    >
      <div className="flex items-center gap-3 flex-1">
        {/* Horizontal Layout Logo (Desktop) */}
        {layoutMode === "horizontal" && (
          <Link to={homePath} className="hidden lg:flex items-center mr-2 flex-shrink-0">
            <img
              src={resolvedTheme === "dark" ? (branding.logoDarkUrl || logoWhite) : (branding.logoUrl || logo)}
              alt={branding.appTitle}
              className="h-[30px]"
            />
          </Link>
        )}

        {/* Sidebar Mobile / Full-Width / Hidden / Horizontal Button */}
        <Button
          onClick={toggleSidebar}
          size="icon-xs"
          className={cn(
            "rounded-full bg-[var(--color-muted)] text-[var(--color-foreground)] hover:bg-[var(--color-primary)] hover:text-[var(--color-background)] transition-colors",
            layoutMode === "hidden" && sidebarCollapsed
              ? "hidden"
              : layoutMode === "full-width" || layoutMode === "hidden"
                ? "flex"
                : "lg:hidden",
          )}
          data-title="Toggle Sidebar"
        >
          {isMini || layoutMode === "hidden" ? (
            <ArrowRight className="h-4 w-4" />
          ) : (
            <ListSortDescendingIcon className="h-4 w-4 scale-x-[-1]" />
          )}
        </Button>

        {/* Global Search */}
        <div className="hidden lg:flex relative items-center">
          <Search className="absolute left-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search"
            className="h-8 w-53! bg-background/50 pl-8 pr-8 text-xs text-[var(--topbar-fg)] placeholder:text-[var(--topbar-fg)]/60 shadow-xs border-[var(--topbar-border)] focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary transition-colors"
          />
          <div className="absolute right-1.5 flex h-[22px] w-[22px] items-center justify-center rounded bg-background shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
            <Command className="h-3.5 w-3.5 text-foreground" />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Mobile Search */}
        <Button
          variant="ghost"
          size="icon-sm"
          className="lg:hidden border border-[var(--topbar-border)] text-[var(--topbar-fg)] hover:bg-[var(--topbar-fg)]/10 hover:text-[var(--topbar-fg)] transition-colors"
          data-title="Search"
        >
          <Search className="h-4 w-4" />
        </Button>

        {/* Enterprise Tenant & Branch Switcher + Multilingual Selector */}
        <div className="hidden md:flex items-center gap-2 mr-1">
          {availableTenants.length > 1 && user && (
            <Select value={user.tenantId} onValueChange={(v) => void handleTenantChange(v)}>
              <SelectTrigger
                size="sm"
                aria-label="Active Organization"
                className="h-8 max-w-[165px] gap-1.5 rounded-xs border-[var(--topbar-border)] bg-background/60 px-2 text-xs shadow-none"
              >
                <Building2 className="h-3.5 w-3.5 text-primary shrink-0" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {availableTenants.map((t) => (
                  <SelectItem key={t.tenantId} value={t.tenantId} className="text-xs">
                    {t.tenantName || t.tenantId}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {authorizedBranches.length > 0 && (
            <Select
              value={activeBranchValue || "__all__"}
              onValueChange={(v) => handleBranchChange(v === "__all__" ? "" : v)}
            >
              <SelectTrigger
                size="sm"
                aria-label="Active Branch"
                className="h-8 max-w-[165px] gap-1.5 rounded-xs border-[var(--topbar-border)] bg-background/60 px-2 text-xs shadow-none"
              >
                <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {canAccessAllBranches && (
                  <SelectItem value="__all__" className="text-xs">
                    All Branches
                  </SelectItem>
                )}
                {authorizedBranches.map((b) => (
                  <SelectItem key={b.id} value={b.id} className="text-xs">
                    {b.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          <Select value={activeLocale} onValueChange={(v) => void setActiveLocale(v)}>
            <SelectTrigger
              size="sm"
              aria-label="Language"
              className="h-8 w-[108px] gap-1.5 rounded-xs border-[var(--topbar-border)] bg-background/60 px-2 text-xs shadow-none"
            >
              <Globe className="h-3.5 w-3.5 text-primary shrink-0" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="en-US" className="text-xs">EN</SelectItem>
              <SelectItem value="es-ES" className="text-xs">ES</SelectItem>
              <SelectItem value="ar-SA" className="text-xs">AR (RTL)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Icon Buttons */}
        <div className="flex items-center gap-2">
          <Button
            asChild
            variant="ghost"
            size="icon-sm"
            className="border border-[var(--topbar-border)] text-[var(--topbar-fg)] hover:bg-[var(--topbar-fg)]/10 hover:text-[var(--topbar-fg)] transition-colors"
            data-title="Calendar"
          >
            <Link to={calendarTarget} aria-label="Calendar">
              <Calendar className="h-4 w-4" />
            </Link>
          </Button>

          <Button
            asChild
            variant="ghost"
            size="icon-sm"
            className="border border-[var(--topbar-border)] text-[var(--topbar-fg)] hover:bg-[var(--topbar-fg)]/10 hover:text-[var(--topbar-fg)] transition-colors"
            data-title="Settings"
          >
            <Link to={settingsTarget} aria-label="Settings">
              <Settings className="h-4 w-4" />
            </Link>
          </Button>

          <FastLockButton />

          <Button
            onClick={() =>
              setThemeMode(resolvedTheme === "light" ? "dark" : "light")
            }
            variant="ghost"
            size="icon-sm"
            className="hidden sm:flex border border-[var(--topbar-border)] text-[var(--topbar-fg)] hover:bg-[var(--topbar-fg)]/10 hover:text-[var(--topbar-fg)] transition-colors"
            data-title={resolvedTheme === "dark" ? "Light Mode" : "Dark Mode"}
          >
            {resolvedTheme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </Button>

          <NotificationDropdown />
        </div>

        {/* Profile Dropdown */}
        <ProfileDropdown />
      </div>
    </header>
  );
}
