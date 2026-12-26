/**
 * @file PharmacistSettingsLayout.tsx
 * @description Master navigation wrapper for pharmacist settings sub-pages matching pharmacist-profile-settings.html.
 *
 * @module features/pharmacist-portal/settings/components/PharmacistSettingsLayout
 */

import React from "react";
import { Link, useLocation } from "react-router";
import { LogOut } from "lucide-react";
import { AnimatedIcon, type EloviraIconKey } from "@elovira/ui/icons";
import { PageHeader } from "@/components/common/PageHeader";
import { cn } from "@/lib/utils";

interface Props {
  children: React.ReactNode;
}

const SETTINGS_TABS: ReadonlyArray<{ title: string; path: string; iconKey: EloviraIconKey }> = [
  {
    title: "Profile Settings",
    path: "/pharmacist-profile-settings",
    iconKey: "users",
  },
  {
    title: "Change Password",
    path: "/pharmacist-password-settings",
    iconKey: "security",
  },
  {
    title: "Prescription Preferences",
    path: "/pharmacist-prescription-preferences",
    iconKey: "prescriptions",
  },
  {
    title: "Inventory Preferences",
    path: "/pharmacist-inventory-preferences",
    iconKey: "inventory",
  },
  {
    title: "Printer Settings",
    path: "/pharmacist-printer-settings",
    iconKey: "printer",
  },
  {
    title: "Notifications",
    path: "/pharmacist-notification-settings",
    iconKey: "notifications",
  },
  {
    title: "Security",
    path: "/pharmacist-security-settings",
    iconKey: "roles",
  },
];

export const PharmacistSettingsLayout: React.FC<Props> = ({ children }) => {
  const location = useLocation();

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" />

      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-5">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Navigation Menu (Left) */}
          <div className="lg:col-span-1">
            <div className="space-y-1">
              {SETTINGS_TABS.map((tab) => {
                const isActive = location.pathname.startsWith(tab.path);
                return (
                  <Link
                    key={tab.path}
                    to={tab.path}
                    className={cn(
                      "flex items-center gap-2.5 px-3 py-2.5 rounded-xs text-xs font-medium transition-colors w-full",
                      isActive
                        ? "bg-primary/10 text-primary border border-primary/25 font-semibold shadow-xs"
                        : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    )}
                  >
                    <AnimatedIcon name={tab.iconKey} size={18} active={isActive} />
                    <span>{tab.title}</span>
                  </Link>
                );
              })}

              <Link
                to="/login"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xs text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors w-full"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Log Out</span>
              </Link>
            </div>
          </div>

          {/* Form Outlet / Children (Right) */}
          <div className="lg:col-span-3 lg:border-l lg:border-slate-200 dark:lg:border-slate-800 lg:pl-6">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
