/**
 * Horizontal Navigation Bar Component
 *
 * Renders the top-level navigation group headings (e.g. Dashboards, Applications,
 * Clinic, Clinical System, Pharmacy & Inventory, HRM, Finance, Settings).
 * - Hovering on a heading opens its first-level menus.
 * - Hovering on submenus with nested items opens recursive flyout panels.
 * - Automatic boundary collision detection: if a menu or nested flyout would overflow
 *   the right edge of the browser viewport, it dynamically flips to open on the opposite side
 *   (just like tooltip/popover boundary detection).
 * - Vertical overflow protection: scrolls gracefully if menu height exceeds viewport.
 * - Automatically adapts when inside role portals (Doctor, Patient, Pharmacist, Nurse, Receptionist).
 *
 * @module components/layout/HorizontalNav
 */

import { useState, useRef, useEffect, useLayoutEffect, useMemo } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import {
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  LayoutDashboard,
  AppWindow,
  Stethoscope,
  Activity,
  Pill,
  Users,
  CreditCard,
  ShieldCheck,
  FileText,
  Files,
  Settings,
  Lock,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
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
  type NavGroup,
} from "@/config/navigation";

/* ─── Path matching utilities ─── */

const normalizePath = (p?: string) => (p ? p.replace(/\/+$/, "") || "/" : "");

const checkPathMatch = (itemPath?: string, currentPath?: string): boolean => {
  if (!itemPath || !currentPath) return false;
  return normalizePath(itemPath) === normalizePath(currentPath);
};

/** Recursively checks if any descendant path matches the current pathname. */
function isDescendantActive(items: NavItem[], pathname: string): boolean {
  return items.some((item) => {
    if (checkPathMatch(item.path, pathname)) return true;
    if (item.children) return isDescendantActive(item.children, pathname);
    return false;
  });
}

/* ─── Icon Mapping for Group Headings ─── */

const GROUP_ICONS: Record<string, LucideIcon> = {
  Dashboards: LayoutDashboard,
  Applications: AppWindow,
  Clinic: Stethoscope,
  "Clinical System": Activity,
  "Pharmacy & Inventory": Pill,
  HRM: Users,
  "Finance & Accounts": CreditCard,
  Administration: ShieldCheck,
  Content: FileText,
  Pages: Files,
  Authentication: Lock,
  Settings: Settings,
};

/* ─── Individual Flyout Submenu Item with Boundary Detection ─── */

function FlyoutSubmenuItem({
  item,
  pathname,
  parentSide = "right",
  onNavigate,
}: {
  item: NavItem;
  pathname: string;
  parentSide?: "left" | "right";
  onNavigate: () => void;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [flyoutSide, setFlyoutSide] = useState<"left" | "right">(
    parentSide === "left" ? "left" : "right"
  );
  const itemRef = useRef<HTMLLIElement>(null);
  const flyoutRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasChildren = !!item.children?.length;

  const isActive = item.path
    ? checkPathMatch(item.path, pathname)
    : hasChildren && isDescendantActive(item.children!, pathname);

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (itemRef.current) {
      const rect = itemRef.current.getBoundingClientRect();
      const estimatedFlyoutWidth = 220;
      if (parentSide === "left") {
        if (rect.left - estimatedFlyoutWidth < 12) {
          setFlyoutSide("right");
        } else {
          setFlyoutSide("left");
        }
      } else {
        if (rect.right + estimatedFlyoutWidth > window.innerWidth - 12) {
          setFlyoutSide("left");
        } else {
          setFlyoutSide("right");
        }
      }
    }
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setIsHovered(false);
    }, 140);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  // Secondary collision detection after mount
  useLayoutEffect(() => {
    if (!isHovered || !flyoutRef.current) return;
    const rect = flyoutRef.current.getBoundingClientRect();
    if (rect.right > window.innerWidth - 8) {
      setFlyoutSide("left");
    } else if (rect.left < 8) {
      setFlyoutSide("right");
    }
  }, [isHovered]);

  return (
    <li
      ref={itemRef}
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {hasChildren ? (
        <>
          <div
            className={cn(
              "flex items-center justify-between px-3.5 py-2 cursor-pointer transition-colors select-none",
              isActive
                ? "text-primary font-semibold bg-primary/5"
                : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-primary"
            )}
          >
            <div className="flex items-center gap-2 truncate">
              {item.icon && (
                <item.icon className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" />
              )}
              <span className="truncate">{item.title}</span>
            </div>
            {flyoutSide === "left" ? (
              <ChevronLeft className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500 ml-2 flex-shrink-0" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500 ml-2 flex-shrink-0" />
            )}
          </div>

          {/* Nested recursive flyout panel with collision flipping and visible overflow */}
          {isHovered && (
            <div
              ref={flyoutRef}
              className={cn(
                "absolute top-0 z-50 overflow-visible",
                flyoutSide === "left" ? "right-full pr-1.5" : "left-full pl-1.5"
              )}
            >
              <FlyoutSubmenuList
                items={item.children!}
                pathname={pathname}
                side={flyoutSide}
                onNavigate={onNavigate}
              />
            </div>
          )}
        </>
      ) : (
        <Link
          to={item.path!}
          onClick={onNavigate}
          className={cn(
            "flex items-center gap-2 px-3.5 py-2 transition-colors truncate",
            isActive
              ? "text-primary font-semibold bg-primary/10"
              : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-primary"
          )}
        >
          {item.icon && (
            <item.icon className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" />
          )}
          <span className="truncate">{item.title}</span>
        </Link>
      )}
    </li>
  );
}

/* ─── Flyout Submenu List Container (Overflow Visible, No Scrolling Clipping) ─── */

function FlyoutSubmenuList({
  items,
  pathname,
  side = "right",
  onNavigate,
}: {
  items: NavItem[];
  pathname: string;
  side?: "left" | "right";
  onNavigate: () => void;
}) {
  return (
    <ul className="min-w-[210px] rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl py-1 text-xs z-50 overflow-visible">
      {items.map((item) => (
        <FlyoutSubmenuItem
          key={item.title}
          item={item}
          pathname={pathname}
          parentSide={side}
          onNavigate={onNavigate}
        />
      ))}
    </ul>
  );
}

/* ─── Top-level Navigation Heading Item with Boundary Flipping ─── */

function HorizontalHeadingItem({
  item,
  pathname,
}: {
  item: NavItem;
  pathname: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownAlign, setDropdownAlign] = useState<"left" | "right">("left");
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasChildren = !!item.children?.length;

  const isActive = item.path
    ? checkPathMatch(item.path, pathname)
    : hasChildren && isDescendantActive(item.children!, pathname);

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const estimatedDropdownWidth = 240;
      // If expanding from left will break right edge, flip to right alignment
      if (rect.left + estimatedDropdownWidth > window.innerWidth - 16) {
        setDropdownAlign("right");
      } else {
        setDropdownAlign("left");
      }
    }
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => setIsOpen(false), 140);
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  // Secondary layout verification after dropdown renders
  useLayoutEffect(() => {
    if (!isOpen || !dropdownRef.current) return;
    const rect = dropdownRef.current.getBoundingClientRect();
    if (rect.right > window.innerWidth - 10) {
      setDropdownAlign("right");
    } else if (rect.left < 10) {
      setDropdownAlign("left");
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <li
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {hasChildren ? (
        <>
          <button
            ref={buttonRef}
            type="button"
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xs transition-colors whitespace-nowrap",
              isActive
                ? "text-primary bg-primary/10 font-semibold shadow-xs"
                : "text-[var(--sidebar-fg)] hover:text-primary hover:bg-[var(--sidebar-hover-bg)]"
            )}
          >
            {item.icon && <item.icon className="h-3.5 w-3.5 flex-shrink-0" />}
            <span>{item.title}</span>
            <ChevronDown
              className={cn(
                "h-3 w-3 transition-transform duration-200",
                isOpen ? "rotate-180 text-primary" : "text-muted-foreground"
              )}
            />
          </button>

          {/* First-level Dropdown panel with automatic boundary alignment */}
          {isOpen && (
            <div
              ref={dropdownRef}
              className={cn(
                "absolute top-full z-50 pt-1.5 overflow-visible",
                dropdownAlign === "right" ? "right-0" : "left-0"
              )}
            >
              <FlyoutSubmenuList
                items={item.children!}
                pathname={pathname}
                side={dropdownAlign === "right" ? "left" : "right"}
                onNavigate={handleClose}
              />
            </div>
          )}
        </>
      ) : (
        <Link
          to={item.path!}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xs transition-colors whitespace-nowrap",
            isActive
              ? "text-primary bg-primary/10 font-semibold shadow-xs"
              : "text-[var(--sidebar-fg)] hover:text-primary hover:bg-[var(--sidebar-hover-bg)]"
          )}
        >
          {item.icon && <item.icon className="h-3.5 w-3.5 flex-shrink-0" />}
          <span>{item.title}</span>
        </Link>
      )}
    </li>
  );
}

/* ─── Builder: Convert Navigation Groups into Group Headings ─── */

function buildHorizontalHeadings(groups: NavGroup[], isPortal: boolean): NavItem[] {
  if (isPortal) {
    // In role portals, items are already concise top-level feature items
    return groups.flatMap((group) => group.items);
  }

  const headings: NavItem[] = [];

  for (const group of groups) {
    if (group.label === "Main Menu") {
      const dashboardItem = group.items.find((it) => it.title === "Dashboard");
      const appItem = group.items.find((it) => it.title === "Applications");

      if (dashboardItem) {
        headings.push({
          title: "Dashboards",
          icon: LayoutDashboard,
          children: dashboardItem.children,
        });
      }
      if (appItem) {
        headings.push({
          title: "Applications",
          icon: AppWindow,
          children: appItem.children,
        });
      }
    } else {
      const IconComponent = GROUP_ICONS[group.label] || group.items[0]?.icon || Stethoscope;
      headings.push({
        title: group.label,
        icon: IconComponent,
        children: group.items,
      });
    }
  }

  return headings;
}

/* ─── Main Horizontal Navigation Bar ─── */

export function HorizontalNav() {
  const location = useLocation();

  const isDoctor = isDoctorRoute(location.pathname);
  const isPatient = isPatientRoute(location.pathname);
  const isPharmacist = isPharmacistRoute(location.pathname);
  const isNurse = isNurseRoute(location.pathname);
  const isReceptionist = isReceptionistRoute(location.pathname);
  const isPortal = isDoctor || isPatient || isPharmacist || isNurse || isReceptionist;

  const navigationGroups: NavGroup[] = isDoctor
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

  const headingItems = useMemo(
    () => buildHorizontalHeadings(navigationGroups, isPortal),
    [navigationGroups, isPortal]
  );

  return (
    <nav
      style={{ background: "var(--sidebar-bg)" }}
      className="hidden lg:block w-full border-b border-[var(--sidebar-border)] shadow-xs transition-colors sticky top-[var(--topbar-height)] z-40 overflow-visible"
    >
      <div className="w-full px-5 flex items-center justify-between gap-4">
        {/* Navigation Headings */}
        <div className="flex-1 overflow-visible">
          <ul className="flex items-center flex-wrap gap-1 py-1.5 overflow-visible">
            {headingItems.map((item, idx) => (
              <HorizontalHeadingItem
                key={`${item.title}-${idx}`}
                item={item}
                pathname={location.pathname}
              />
            ))}
          </ul>
        </div>

        {/* Portal Indicator Badge */}
        {isPortal && (
          <div className="flex-shrink-0 flex items-center gap-2 pl-3 border-l border-[var(--sidebar-border)]">
            <span
              className={cn(
                "inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold",
                isDoctor && "bg-primary/10 text-primary border border-primary/20",
                isPatient && "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20",
                isPharmacist && "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20",
                isNurse && "bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20",
                isReceptionist && "bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20"
              )}
            >
              {isDoctor && "Doctor Portal"}
              {isPatient && "Patient Portal"}
              {isPharmacist && "Pharmacist Portal"}
              {isNurse && "Nurse Portal"}
              {isReceptionist && "Receptionist Portal"}
            </span>
            <Link
              to="/"
              className="text-[11px] font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              Admin &rarr;
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
