/**
 * @file SettingsSidebar.tsx
 * @description Settings section sidebar navigation menu matching preclinic-original.
 *
 * Supports:
 * - Collapsible accordion sections (Account, Website, Clinic, App, System, Finance, Other Settings)
 * - Auto-expansion of active menu section based on current pathname
 * - Clean semantic typography, subtle hover transitions, and accessible indicators
 * - Standardized design tokens adhering to enterprise styling guidelines
 *
 * @module features/settings/components/layout/SettingsSidebar
 */

import React, { useMemo, useState } from "react";
import { Link, useLocation } from "react-router";
import {
  UserCog,
  Globe,
  Building2,
  Smartphone,
  Monitor,
  DollarSign,
  FileText,
  Settings2,
  ChevronDown,
} from "lucide-react";
import { Button } from "@elovira/ui";
import { usePermissions } from "@/hooks/use-permissions";
import { cn } from "@/lib/utils";

interface SettingsMenuItem {
  title: string;
  path: string;
  requiredPermissions?: string[];
}

interface SettingsMenuCategory {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  requiredPermissions?: string[];
  items: SettingsMenuItem[];
}

const SETTINGS_CATEGORIES: SettingsMenuCategory[] = [
  {
    id: "account",
    title: "Account Settings",
    icon: UserCog,
    items: [
      { title: "Profile", path: "/profile-settings" },
      { title: "Appearance & Personalization", path: "/appearance-settings" },
      { title: "Security", path: "/security-settings" },
      { title: "Notifications", path: "/notifications-settings" },
      { title: "Integrations", path: "/integrations-settings", requiredPermissions: ["settings:read"] },
    ],
  },
  {
    id: "website",
    title: "Website Settings",
    icon: Globe,
    requiredPermissions: ["settings:read", "branding:read", "localization:read"],
    items: [
      { title: "Organization", path: "/organization-settings", requiredPermissions: ["branding:read"] },
      { title: "Localization", path: "/localization-settings", requiredPermissions: ["localization:read"] },
      { title: "Prefixes", path: "/prefixes-settings", requiredPermissions: ["branding:read"] },
      { title: "SEO Setup", path: "/seo-setup-settings", requiredPermissions: ["branding:read"] },
      { title: "Language", path: "/language-settings", requiredPermissions: ["localization:read"] },
      { title: "Maintenance Mode", path: "/maintenance-mode-settings", requiredPermissions: ["settings:read"] },
      { title: "Login & Register", path: "/login-and-register-settings", requiredPermissions: ["settings:read"] },
      { title: "Preferences", path: "/preferences-settings", requiredPermissions: ["settings:read"] },
    ],
  },
  {
    id: "clinic",
    title: "Clinic Settings",
    icon: Building2,
    requiredPermissions: ["settings:read"],
    items: [
      { title: "Appointment", path: "/appointment-settings" },
      { title: "Working Hours", path: "/working-hours-settings" },
      { title: "Cancellation Reason", path: "/cancellation-reason-settings" },
    ],
  },
  {
    id: "app",
    title: "App Settings",
    icon: Smartphone,
    requiredPermissions: ["settings:read", "metadata:read"],
    items: [
      { title: "Invoice Settings", path: "/invoice-settings", requiredPermissions: ["settings:read"] },
      { title: "Invoice Templates", path: "/invoice-templates-settings", requiredPermissions: ["settings:read"] },
      { title: "Signatures", path: "/signatures-settings", requiredPermissions: ["settings:read"] },
      { title: "Custom Fields", path: "/custom-fields-settings", requiredPermissions: ["metadata:read"] },
    ],
  },
  {
    id: "documents",
    title: "Documents & Printing",
    icon: FileText,
    requiredPermissions: ["documents:templates:read", "documents:settings:read", "documents:read", "settings:read"],
    items: [
      { title: "Document Templates", path: "/document-templates-settings", requiredPermissions: ["documents:templates:read", "documents:read", "settings:read"] },
      { title: "Paper Sizes", path: "/paper-sizes-settings", requiredPermissions: ["documents:settings:read", "documents:read", "settings:read"] },
      { title: "Print Defaults", path: "/print-defaults-settings", requiredPermissions: ["documents:settings:read", "settings:read"] },
      { title: "PDF Settings", path: "/pdf-settings", requiredPermissions: ["documents:settings:read", "settings:read"] },
      { title: "Excel & CSV Settings", path: "/export-settings", requiredPermissions: ["documents:settings:read", "settings:read"] },
      { title: "Document Branding", path: "/document-branding-settings", requiredPermissions: ["branding:read", "documents:settings:read", "settings:read"] },
      { title: "Export History", path: "/export-history-settings", requiredPermissions: ["documents:audit:read", "documents:read", "audit:read"] },
    ],
  },
  {
    id: "system",
    title: "System Settings",
    icon: Monitor,
    requiredPermissions: ["settings:read", "notifications:read"],
    items: [
      { title: "Email Settings", path: "/email-settings", requiredPermissions: ["settings:read"] },
      { title: "Email Templates", path: "/email-templates-settings", requiredPermissions: ["notifications:read"] },
      { title: "SMS Gateways", path: "/sms-gateways-settings", requiredPermissions: ["settings:read"] },
      { title: "SMS Templates", path: "/sms-templates-settings", requiredPermissions: ["notifications:read"] },
      { title: "GDPR Cookies", path: "/gdpr-cookies-settings", requiredPermissions: ["settings:read"] },
    ],
  },
  {
    id: "finance",
    title: "Finance & Accounts",
    icon: DollarSign,
    requiredPermissions: ["settings:read", "regional:tax:read", "localization:read"],
    items: [
      { title: "Payment Methods", path: "/payment-methods-settings", requiredPermissions: ["settings:read"] },
      { title: "Bank Accounts", path: "/bank-accounts-settings", requiredPermissions: ["settings:read"] },
      { title: "Tax Rates", path: "/tax-rates-settings", requiredPermissions: ["regional:tax:read"] },
      { title: "Currencies", path: "/currencies-settings", requiredPermissions: ["localization:read"] },
    ],
  },
  {
    id: "other",
    title: "Other Settings",
    icon: Settings2,
    requiredPermissions: ["settings:read", "backup:read", "security:read", "scheduling:read"],
    items: [
      { title: "Sitemap", path: "/sitemap-settings", requiredPermissions: ["settings:read"] },
      { title: "Clear Cache", path: "/clear-cache-settings", requiredPermissions: ["settings:read"] },
      { title: "Storage", path: "/storage-settings", requiredPermissions: ["settings:read"] },
      { title: "Cronjob", path: "/cronjob-settings", requiredPermissions: ["scheduling:read", "settings:read"] },
      { title: "IP Access Control", path: "/security/ip-access-control", requiredPermissions: ["security.ip.read", "security:read", "settings:read"] },
      { title: "System Backup", path: "/system-backup-settings", requiredPermissions: ["backup:read"] },
      { title: "Database Backup", path: "/database-backup-settings", requiredPermissions: ["backup:read"] },
      { title: "System Update", path: "/system-update", requiredPermissions: ["settings:read"] },
    ],
  },
];

export const SettingsSidebar: React.FC = () => {
  const location = useLocation();
  const currentPath = location.pathname;
  const { hasAnyPermission } = usePermissions();

  const visibleCategories = useMemo(() => {
    return SETTINGS_CATEGORIES.map((category) => {
      const catAllowed = !category.requiredPermissions || hasAnyPermission(category.requiredPermissions);
      const visibleItems = category.items.filter(
        (item) => {
          const itemPerms = item.requiredPermissions ?? category.requiredPermissions;
          return !itemPerms || hasAnyPermission(itemPerms);
        },
      );
      if (!catAllowed && visibleItems.length === 0) return null;
      if (visibleItems.length === 0) return null;
      return { ...category, items: visibleItems };
    }).filter((cat): cat is SettingsMenuCategory => Boolean(cat));
  }, [hasAnyPermission]);

  // Track which submenus are expanded. Auto-expand category containing current route.
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>(() => {
    const initialState: Record<string, boolean> = { other: true };
    SETTINGS_CATEGORIES.forEach((cat) => {
      if (cat.items.some((item) => item.path === currentPath)) {
        initialState[cat.id] = true;
      }
    });
    return initialState;
  });

  const toggleCategory = (categoryId: string) => {
    setOpenCategories((prev) => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }));
  };

  return (
    <aside className="w-full lg:w-64 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 shrink-0 bg-slate-50/50 dark:bg-slate-900/50 p-3">
      <nav aria-label="Settings navigation" className="space-y-1">
        {visibleCategories.map((category) => {
          const Icon = category.icon;
          const isCategoryActive = category.items.some(
            (item) => item.path === currentPath
          );
          const isOpen = openCategories[category.id] ?? false;

          return (
            <div key={category.id} className="rounded-xs overflow-hidden">
              {/* Category Header Button */}
              <Button
                type="button"
                variant="ghost"
                onClick={() => toggleCategory(category.id)}
                className={cn(
                  "w-full h-auto flex items-center justify-between px-3 py-2 text-sm font-medium rounded-xs text-left",
                  isCategoryActive
                    ? "text-primary dark:text-primary font-semibold bg-primary/5 dark:bg-primary/10 hover:bg-primary/10"
                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                )}
                aria-expanded={isOpen}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Icon className="w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400" />
                  <span className="truncate">{category.title}</span>
                </div>
                <ChevronDown
                  className={cn(
                    "w-4 h-4 shrink-0 text-slate-400 transition-transform duration-200",
                    isOpen && "rotate-180"
                  )}
                />
              </Button>

              {/* Collapsible Submenu Items */}
              {isOpen && (
                <ul className="mt-1 pl-6 pr-2 space-y-0.5 border-l-2 border-slate-200 dark:border-slate-800 ml-4 my-1">
                  {category.items.map((subItem) => {
                    const isActive = currentPath === subItem.path;
                    return (
                      <li key={subItem.path}>
                        <Link
                          to={subItem.path}
                          className={cn(
                            "block px-2.5 py-1.5 text-xs rounded-xs transition-colors",
                            isActive
                              ? "bg-primary text-white font-medium shadow-xs"
                              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/80"
                          )}
                        >
                          {subItem.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
};
