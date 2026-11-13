/**
 * @file PatientSettingsLayout.tsx
 * @description Master navigation wrapper for patient settings sub-pages matching patient-profile-settings.html.
 *
 * @module features/patient-portal/settings/components/PatientSettingsLayout
 */

import React from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { User, Lock, Bell } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  children: React.ReactNode;
}

const SETTINGS_TABS = [
  {
    title: "Profile Settings",
    path: "/patient-profile-settings",
    icon: User,
  },
  {
    title: "Change Password",
    path: "/patient-password-settings",
    icon: Lock,
  },
  {
    title: "Notifications",
    path: "/patient-notifications-settings",
    icon: Bell,
  },
];

export const PatientSettingsLayout: React.FC<Props> = ({ children }) => {
  const location = useLocation();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Settings Navigation Menu */}
      <div className="lg:col-span-1">
        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-2 shadow-xs space-y-1">
          {SETTINGS_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = location.pathname.startsWith(tab.path);
            return (
              <Link
                key={tab.path}
                to={tab.path as any}
                className={cn(
                  "flex items-center gap-2.5 px-3 py-2 rounded-xs text-xs font-medium transition-colors",
                  isActive
                    ? "bg-primary text-white font-semibold shadow-xs"
                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.title}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Settings Form Pane */}
      <div className="lg:col-span-3">
        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-6 shadow-xs">
          {children}
        </div>
      </div>
    </div>
  );
};
