/**
 * Application Navigation Sidebar Component
 *
 * Provides a responsive, multi-level accordion navigation drawer:
 * - Recursively renders unlimited levels of nested submenus via `NavItemList`.
 * - Automatically expands parent trees when a deep nested route matches the current URL.
 * - Supports compact 'mini' mode with hover expansion overlay mechanics.
 * - Provides mobile drawer slide-out with backdrop scrim and swipe/click dismissal.
 * - Integrates interactive Clinic / Practice switcher dropdown.
 * - Dynamically adapts styling tokens via CSS variables (`--sidebar-bg`, `--sidebar-fg`, `--sidebar-border`).
 *
 * @module components/layout/Sidebar
 */

import { useState, useEffect, useMemo } from "react";
import { useLayoutStore } from "@/store/layout";
import { useAuthStore, type AuthUser } from "@/store/auth";
import { getRequiredPermissionsForPath, hasUserPermission } from "@/config/route-permissions";
import { cn } from "@/lib/utils";
import { Link, useLocation } from "@tanstack/react-router";
import logo from "@/assets/img/logo.svg";
import logoSmall from "@/assets/img/logo-small.svg";
import logoWhite from "@/assets/img/logo-white.svg";
import trustcareIcon from "@/assets/img/icons/trustcare.svg";
import clinic01Icon from "@/assets/img/icons/clinic-01.svg";
import clinic02Icon from "@/assets/img/icons/clinic-02.svg";
import clinic03Icon from "@/assets/img/icons/clinic-03.svg";
import clinic04Icon from "@/assets/img/icons/clinic-04.svg";
import {
  ChevronRight,
  ArrowLeft,
  X,
  ArrowUpDown,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
} from "@/components/ui/dropdown-menu";
import {
  SIDEBAR_NAVIGATION,
  DOCTOR_SIDEBAR_NAVIGATION,
  PATIENT_SIDEBAR_NAVIGATION,
  PHARMACIST_SIDEBAR_NAVIGATION,
  NURSE_SIDEBAR_NAVIGATION,
  RECEPTIONIST_SIDEBAR_NAVIGATION,
  isDoctorRoute,
  isPatientRoute,
  isPharmacistRoute,
  isNurseRoute,
  isReceptionistRoute,
  type NavItem,
} from "@/config/navigation";
import sidebarIcon from "@/assets/img/icons/sidebar-icon.svg";
import { Button } from "../ui/button";

const normalizePath = (p?: string) => (p ? p.replace(/\/+$/, "") || "/" : "");

const checkPathMatch = (itemPath?: string, currentPath?: string) => {
  if (!itemPath || !currentPath) return false;
  const nItem = normalizePath(itemPath);
  const nCurrent = normalizePath(currentPath);
  return (
    nItem === nCurrent ||
    nItem.replace(/^\/clinical/, "") === nCurrent.replace(/^\/clinical/, "")
  );
};

/**
 * Recursively checks if any descendant path matches the current pathname.
 * Used to auto-expand parent menus when a deep child is active.
 */
function isDescendantActive(items: NavItem[], pathname: string): boolean {
  return items.some((item) => {
    if (checkPathMatch(item.path, pathname)) return true;
    if (item.children) return isDescendantActive(item.children, pathname);
    return false;
  });
}

/**
 * Recursive submenu renderer.
 * Handles unlimited nesting depth matching the original HTML sidebar structure.
 */
function NavItemList({
  items,
  depth,
  pathname,
  openMenus,
  toggleSubmenu,
}: {
  items: NavItem[];
  depth: number;
  pathname: string;
  openMenus: Record<string, boolean>;
  toggleSubmenu: (key: string, currentlyOpen?: boolean) => void;
}) {
  return (
      <ul
        className={cn(
          "flex flex-col",
          depth === 0 ? "gap-0.5" : "mt-1 gap-0 pb-1 ml-5 pl-4",
        )}
      >
        {items.map((item) => {
          const hasChildren = !!item.children?.length;
          const isLeaf = !hasChildren;
          const leafActive = isLeaf && checkPathMatch(item.path, pathname);
          const branchActive =
            hasChildren && isDescendantActive(item.children!, pathname);
          const isOpen = openMenus[item.title] ?? branchActive;

          return (
            <li key={item.title} className={cn("relative", depth > 0 && "sidebar-submenu-item", (leafActive || branchActive) && "active")}>

              {hasChildren ? (
                <div className="flex flex-col">
                  {/* Parent menu button */}
                  <button
                    onClick={() => toggleSubmenu(item.title, isOpen)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-md transition-all duration-200",
                      depth === 0 ? "px-3 py-2" : "px-3 py-1.5",
                      branchActive && depth === 0
                        ? "bg-background border border-border shadow-sm text-primary"
                        : branchActive
                          ? "text-primary"
                          : "text-[var(--sidebar-fg)] hover:text-primary hover:bg-[var(--sidebar-hover-bg)]",
                    )}
                  >
                    <div className="flex items-center">
                      {/* Only top-level items have icons */}
                      {item.icon && (
                        <item.icon
                          className={cn(
                            "h-[18px] w-[18px] flex-shrink-0",
                            branchActive
                              ? "text-primary"
                              : "text-[var(--sidebar-muted)] group-hover:text-primary",
                          )}
                        />
                      )}
                      <span
                        className={cn(
                          branchActive ? "font-medium" : "font-normal",
                          depth === 0 ? "ml-3 text-[15px]" : "text-[14px]",
                        )}
                      >
                        {item.title}
                      </span>
                    </div>
                    <ChevronRight
                      className={cn(
                        "h-4 w-4 transition-transform duration-200",
                        isOpen ? "rotate-90 text-primary" : "text-[var(--sidebar-muted)]",
                      )}
                    />
                  </button>

                  {/* Children */}
                  {isOpen && (
                    <NavItemList
                      items={item.children!}
                      depth={depth + 1}
                      pathname={pathname}
                      openMenus={openMenus}
                      toggleSubmenu={toggleSubmenu}
                    />
                  )}
                </div>
              ) : (
                /* Leaf link */
                <Link
                  to={item.path!}
                  className={cn(
                    "flex items-center rounded-md transition-all duration-200 relative",
                    depth === 0 ? "px-3 py-2" : "px-3 py-1.5",
                    leafActive && depth === 0
                      ? "bg-background border border-border shadow-sm text-primary"
                      : leafActive
                        ? "text-primary"
                        : "text-[var(--sidebar-fg)] hover:text-primary hover:bg-[var(--sidebar-hover-bg)]",
                  )}
                >
                  {/* Top-level items with icon */}
                  {item.icon && (
                    <item.icon
                      className={cn(
                        "h-[18px] w-[18px] flex-shrink-0",
                        leafActive
                          ? "text-primary"
                          : "text-[var(--sidebar-muted)]",
                      )}
                    />
                  )}

                  <span
                    className={cn(
                      leafActive ? "font-medium" : "font-normal",
                      item.icon ? "ml-3 text-[15px]" : "text-[14px]",
                    )}
                  >
                    {item.title}
                  </span>
                </Link>
              )}
            </li>
          );
        })}
      </ul>
  );
}

function filterNavItemsByUser(items: NavItem[], user: AuthUser | null): NavItem[] {
  return items
    .map((item) => {
      if (item.children?.length) {
        const filteredChildren = filterNavItemsByUser(item.children, user);
        return filteredChildren.length > 0 ? { ...item, children: filteredChildren } : null;
      }
      if (!item.path) return item;
      const required = getRequiredPermissionsForPath(item.path);
      if (!required || hasUserPermission(user, required)) {
        return item;
      }
      return null;
    })
    .filter((entry): entry is NavItem => entry !== null);
}

export function Sidebar() {
  const { layoutMode, sidebarCollapsed, sidebarColor, toggleSidebar, sidebarHovered, setSidebarHovered, themeMode } = useLayoutStore();
  const user = useAuthStore((s) => s.user);
  const location = useLocation();
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({});
  const [isMobile, setIsMobile] = useState(false);

  const isDoctor = isDoctorRoute(location.pathname);
  const isPatient = isPatientRoute(location.pathname);
  const isPharmacist = isPharmacistRoute(location.pathname);
  const isNurse = isNurseRoute(location.pathname);
  const isReceptionist = isReceptionistRoute(location.pathname);
  const rawNavigationGroups = isDoctor
    ? DOCTOR_SIDEBAR_NAVIGATION
    : isPatient
      ? PATIENT_SIDEBAR_NAVIGATION
      : isPharmacist
        ? PHARMACIST_SIDEBAR_NAVIGATION
        : isNurse
          ? NURSE_SIDEBAR_NAVIGATION
          : isReceptionist
            ? RECEPTIONIST_SIDEBAR_NAVIGATION
            : SIDEBAR_NAVIGATION;

  const navigationGroups = useMemo(
    () =>
      rawNavigationGroups
        .map((group) => ({ ...group, items: filterNavItemsByUser(group.items, user) }))
        .filter((group) => group.items.length > 0),
    [rawNavigationGroups, user],
  );

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 992);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // For default layout, sidebarCollapsed means mini. For hidden, it means visible (full). For full-width/mobile, it means visible (overlay).
  const baseIsMini = layoutMode === 'mini' || (layoutMode === 'default' && sidebarCollapsed);
  const isFullWidth = layoutMode === 'full-width';
  const isHidden = layoutMode === 'hidden';
  const isHorizontal = layoutMode === 'horizontal';
  const isOverlaySidebar = isFullWidth || isHorizontal;
  const isMini = baseIsMini && !sidebarHovered && !isOverlaySidebar && !isHidden && !isMobile;
  const isDarkSidebar = themeMode === 'dark' || (sidebarColor !== 'light' && sidebarColor !== 'sidebar2');

  const toggleSubmenu = (title: string, currentlyOpen?: boolean) => {
    setOpenMenus((prev) => ({
      ...prev,
      [title]: currentlyOpen !== undefined ? !currentlyOpen : !prev[title],
    }));
  };

  return (
    <>
      {/* Mobile / Full-Width / Horizontal Backdrop */}
      <div 
        className={cn(
          "fixed inset-0 bg-black/50 transition-opacity",
          isOverlaySidebar ? "z-[55]" : "z-30 max-lg:z-[55]",
          (isOverlaySidebar || (typeof window !== 'undefined' && window.innerWidth < 1024))
            ? (sidebarCollapsed ? "opacity-100" : "opacity-0 pointer-events-none")
            : "opacity-0 pointer-events-none hidden"
        )}
        onClick={toggleSidebar}
      />

      <aside
        onMouseEnter={() => setSidebarHovered(true)}
        onMouseLeave={() => setSidebarHovered(false)}
        style={{ background: 'var(--sidebar-bg)' }}
        className={cn(
          "group fixed left-0 top-0 h-screen border-r border-[var(--sidebar-border)] text-[var(--sidebar-fg)] transition-all duration-300 flex flex-col",
          isOverlaySidebar ? "z-[60]" : "z-40 max-lg:z-[60]",
          isMini ? "w-[var(--sidenav-width-sm)]" : "w-[var(--sidenav-width)]",
          (baseIsMini && sidebarHovered && !isOverlaySidebar && !isHidden) ? "shadow-xl" : "",
          (isOverlaySidebar || isHidden) 
            ? (sidebarCollapsed ? "translate-x-0" : "-translate-x-full")
            : (sidebarCollapsed ? "translate-x-0" : "-translate-x-full lg:translate-x-0")
        )}
      >
      {/* Logo Area */}
      <div className="flex h-[var(--topbar-height)] flex-shrink-0 items-center justify-between border-b border-[var(--sidebar-border)] px-4 transition-all duration-300">
        <Link to="/" className="flex items-center">
          {isMini ? (
            <img src={logoSmall} alt="Elovira CMS" className="mx-auto h-[22px]" />
          ) : (
            <img
              src={isDarkSidebar ? logoWhite : logo}
              alt="Elovira CMS"
              className="h-[30px]"
            />
          )}
        </Link>

        {/* Desktop Collapse Icon (Visible only on normal desktop) */}
        {!isMini && !isOverlaySidebar && (
          <Button 
            onClick={toggleSidebar}
            size="icon-xs"
            className="hidden lg:flex items-center justify-center rounded-full bg-[var(--color-muted)] text-[var(--color-foreground)] hover:bg-[var(--color-primary)] hover:text-[var(--color-background)] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
        )}

        {/* Mobile / Full-Width / Horizontal Close Icon */}
        <Button 
          onClick={toggleSidebar}
          size="icon-xs"
          className={cn(
            "flex items-center justify-center rounded-full bg-[var(--color-muted)] text-[var(--color-foreground)] hover:bg-[var(--color-primary)] hover:text-[var(--color-background)] transition-colors",
            isOverlaySidebar ? "flex" : "hidden max-lg:flex"
          )}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Scrollable navigation */}
      <div className="flex-1 overflow-y-auto px-4 py-4 custom-scrollbar">
        {isMini ? (
          /* Mini sidebar: icons only */
          <ul className="flex flex-col items-center gap-2">
            {navigationGroups.flatMap((group) =>
              group.items
                .filter((item) => item.icon)
                .map((item) => {
                  const active = item.path
                    ? location.pathname === item.path
                    : item.children
                      ? isDescendantActive(item.children, location.pathname)
                      : false;

                  return (
                    <li key={item.title}>
                      <Link
                        to={item.path ?? "/"}
                        className={cn(
                          "flex h-9 w-9 items-center justify-center rounded-md transition-colors",
                          active
                            ? "bg-[var(--sidebar-active-bg)] text-[var(--sidebar-active-fg)]"
                            : "text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-hover-bg)] hover:text-[var(--sidebar-active-fg)]",
                        )}
                        data-title={item.title}
                        data-side="right"
                      >
                        <item.icon className="h-[18px] w-[18px]" />
                      </Link>
                    </li>
                  );
                }),
            )}
          </ul>
        ) : (
          /* Full sidebar */
          <div className="flex flex-col gap-1">
            {/* Sidebar Top: Doctor / Patient Portal Banner or Clinic Selector */}
            {isDoctor ? (
              <div className="mb-3 rounded-md p-2.5 bg-primary/10 border border-primary/20 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-primary block">
                    Doctor Portal
                  </span>
                  <p className="text-xs font-semibold text-[var(--sidebar-fg)] m-0">
                    Dr. Michael Smith
                  </p>
                </div>
                <Link
                  to="/"
                  className="text-[11px] font-semibold text-primary hover:underline bg-white dark:bg-slate-800 px-2 py-1 rounded-sm border border-primary/30 shadow-xs"
                >
                  Admin &rarr;
                </Link>
              </div>
            ) : isPatient ? (
              <div className="mb-3 rounded-md p-2.5 bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block">
                    Patient Portal
                  </span>
                  <p className="text-xs font-semibold text-[var(--sidebar-fg)] m-0">
                    Carol Lam
                  </p>
                </div>
                <Link
                  to="/"
                  className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline bg-white dark:bg-slate-800 px-2 py-1 rounded-sm border border-indigo-500/30 shadow-xs"
                >
                  Admin &rarr;
                </Link>
              </div>
            ) : isPharmacist ? (
              <div className="mb-3 rounded-md p-2.5 bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block">
                    Pharmacist Portal
                  </span>
                  <p className="text-xs font-semibold text-[var(--sidebar-fg)] m-0">
                    Sarah Mills
                  </p>
                </div>
                <Link
                  to="/"
                  className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline bg-white dark:bg-slate-800 px-2 py-1 rounded-sm border border-emerald-500/30 shadow-xs"
                >
                  Admin &rarr;
                </Link>
              </div>
            ) : isNurse ? (
              <div className="mb-3 rounded-md p-2.5 bg-rose-500/10 border border-rose-500/20 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 block">
                    Nurse Portal
                  </span>
                  <p className="text-xs font-semibold text-[var(--sidebar-fg)] m-0">
                    Nancy Green
                  </p>
                </div>
                <Link
                  to="/"
                  className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:underline bg-white dark:bg-slate-800 px-2 py-1 rounded-sm border border-rose-500/30 shadow-xs"
                >
                  Admin &rarr;
                </Link>
              </div>
            ) : isReceptionist ? (
              <div className="mb-3 rounded-md p-2.5 bg-violet-500/10 border border-violet-500/20 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400 block">
                    Receptionist Portal
                  </span>
                  <p className="text-xs font-semibold text-[var(--sidebar-fg)] m-0">
                    Laura Bennett
                  </p>
                </div>
                <Link
                  to="/"
                  className="text-[11px] font-semibold text-violet-600 dark:text-violet-400 hover:underline bg-white dark:bg-slate-800 px-2 py-1 rounded-sm border border-violet-500/30 shadow-xs"
                >
                  Admin &rarr;
                </Link>
              </div>
            ) : (
              <div className="mb-3 rounded-md shadow-sm p-2 bg-transparent hover:bg-muted/5 transition-colors border-none">
                <DropdownMenu>
                  <DropdownMenuTrigger className="w-full focus:outline-none group/clinic">
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center">
                        <span className="flex h-[38px] w-[38px] flex-shrink-0 items-center justify-center rounded-full bg-primary border-2 border-white shadow-sm overflow-hidden p-2">
                          <img
                            src={trustcareIcon}
                            alt="Trustcare"
                            className="h-full w-full object-contain"
                          />
                        </span>
                        <div className="ml-2 text-left">
                          <h6 className="text-[14px] font-semibold text-[var(--sidebar-fg)] mb-0 leading-tight">
                            Trustcare Clinic
                          </h6>
                          <p className="text-[13px] text-[var(--sidebar-muted)] mb-0 leading-tight">
                            Lasvegas
                          </p>
                        </div>
                      </div>
                      <ArrowUpDown className="h-4 w-4 text-[var(--sidebar-muted)] group-hover/clinic:text-[var(--sidebar-fg)] transition-colors" />
                    </div>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    side="right"
                    align="start"
                    sideOffset={14}
                    className="w-[280px] p-2"
                  >
                    <label className="flex cursor-pointer items-center justify-between rounded-md p-1.5 hover:bg-muted transition-colors">
                      <span className="flex items-center">
                        <span className="mr-2 flex-shrink-0">
                          <img
                            src={clinic01Icon}
                            alt="CureWell"
                            className="h-8 w-8"
                          />
                        </span>
                        <span className="font-semibold text-foreground text-[14px]">
                          CureWell Medical Hub
                          <span className="block text-muted-foreground font-normal text-[13px]">
                            Ohio
                          </span>
                        </span>
                      </span>
                      <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-border text-primary focus:ring-primary m-0 mr-1"
                      />
                    </label>
                    <label className="flex cursor-pointer items-center justify-between rounded-md p-1.5 hover:bg-muted transition-colors">
                      <span className="flex items-center">
                        <span className="mr-2 flex-shrink-0">
                          <img
                            src={clinic02Icon}
                            alt="Trustcare"
                            className="h-8 w-8"
                          />
                        </span>
                        <span className="font-semibold text-foreground text-[14px]">
                          Trustcare Clinic
                          <span className="block text-muted-foreground font-normal text-[13px]">
                            Lasvegas
                          </span>
                        </span>
                      </span>
                      <input
                        type="checkbox"
                        defaultChecked
                        className="h-4 w-4 rounded border-border text-primary focus:ring-primary m-0 mr-1"
                      />
                    </label>
                    <label className="flex cursor-pointer items-center justify-between rounded-md p-1.5 hover:bg-muted transition-colors">
                      <span className="flex items-center">
                        <span className="mr-2 flex-shrink-0">
                          <img
                            src={clinic03Icon}
                            alt="NovaCare"
                            className="h-8 w-8"
                          />
                        </span>
                        <span className="font-semibold text-foreground text-[14px]">
                          NovaCare Medical
                          <span className="block text-muted-foreground font-normal text-[13px]">
                            Washington
                          </span>
                        </span>
                      </span>
                      <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-border text-primary focus:ring-primary m-0 mr-1"
                      />
                    </label>
                    <label className="flex cursor-pointer items-center justify-between rounded-md p-1.5 hover:bg-muted transition-colors">
                      <span className="flex items-center">
                        <span className="mr-2 flex-shrink-0">
                          <img
                            src={clinic04Icon}
                            alt="Greeny"
                            className="h-8 w-8"
                          />
                        </span>
                        <span className="font-semibold text-foreground text-[14px]">
                          Greeny Medical Clinic
                          <span className="block text-muted-foreground font-normal text-[13px]">
                            Illinios
                          </span>
                        </span>
                      </span>
                      <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-border text-primary focus:ring-primary m-0 mr-1"
                      />
                    </label>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}

            <ul className="flex flex-col gap-1">
              {navigationGroups.map((group, idx) => (
                <li key={idx} className="mb-3 last:mb-0">
                  {/* Group label */}
                  <div className="mb-2 px-3 pt-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--sidebar-muted)] opacity-70">
                      {group.label}
                    </span>
                  </div>

                  {/* Group items */}
                  <NavItemList
                    items={group.items}
                    depth={0}
                    pathname={location.pathname}
                    openMenus={openMenus}
                    toggleSubmenu={toggleSubmenu}
                  />
                </li>
              ))}
            </ul>

            {/* Doctor, Patient, & Pharmacist Portal Footer: Upgrade To Pro Card */}
            {(isDoctor || isPatient || isPharmacist) && (
              <div className="border-t border-[var(--sidebar-border)] pt-3 mt-4 text-center">
                <div className="rounded-md p-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 flex flex-col items-center">
                  <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-700 shadow-xs flex items-center justify-center p-2 mb-2">
                    <img src={sidebarIcon} alt="Pro" className="w-6 h-6 object-contain" />
                  </div>
                  <h6 className="text-xs font-bold text-[var(--sidebar-fg)] mb-1">
                    Clinical Insights
                  </h6>
                  <p className="text-[11px] text-[var(--sidebar-muted)] mb-2">
                    Real-time clinical decision support active across active encounters
                  </p>
                  <Link to="/clinical/insights" className="w-full">
                    <Button
                      size="sm"
                      className="w-full h-7 text-[11px] font-semibold rounded-xs bg-primary hover:bg-primary/95 text-white shadow-xs"
                    >
                      Open CDS Radar
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
    </>
  );
}
