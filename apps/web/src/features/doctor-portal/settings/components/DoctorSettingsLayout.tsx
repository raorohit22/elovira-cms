/**
 * @file DoctorSettingsLayout.tsx
 * @description Master 2-column layout wrapper for Doctor Settings matching doctors-profile-settings.html.
 *
 * Implements:
 * - Left-side tab navigation: Profile Settings, Change Password, Notifications.
 * - Right-side content container for active settings page.
 *
 * @module features/doctor-portal/settings/components/DoctorSettingsLayout
 */

import React from "react";
import { Link, useLocation } from "react-router";
import { AnimatedIcon, type EloviraIconKey } from "@elovira/ui/icons";
import { cn } from "@/lib/utils";

interface DoctorSettingsLayoutProps {
  children: React.ReactNode;
}

export const DoctorSettingsLayout: React.FC<DoctorSettingsLayoutProps> = ({
  children,
}) => {
  const location = useLocation();
  const currentPath = location.pathname.replace(/\/+$/, "");

  const TABS: ReadonlyArray<{ title: string; path: string; iconKey: EloviraIconKey }> = [
    {
      title: "Profile Settings",
      path: "/doctors-profile-settings",
      iconKey: "users",
    },
    {
      title: "Change Password",
      path: "/doctors-password-settings",
      iconKey: "security",
    },
    {
      title: "Notifications",
      path: "/doctors-notification-settings",
      iconKey: "notifications",
    },
  ];

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side Tab Navigation */}
        <div className="lg:col-span-3 space-y-1">
          {TABS.map((tab) => {
            const isActive = currentPath === tab.path;
            return (
              <Link
                key={tab.path}
                to={tab.path}
                className={cn(
                  "flex items-center gap-2.5 px-3 py-2 rounded-xs text-xs font-semibold transition-colors w-full",
                  isActive
                    ? "bg-primary/10 text-primary border border-primary/25"
                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                )}
              >
                <AnimatedIcon name={tab.iconKey} size={18} active={isActive} />
                <span>{tab.title}</span>
              </Link>
            );
          })}
        </div>

        {/* Right Side Settings Form Viewport */}
        <div className="lg:col-span-9 lg:border-l lg:border-slate-100 lg:dark:border-slate-800 lg:pl-6">
          {children}
        </div>
      </div>
    </div>
  );
};
