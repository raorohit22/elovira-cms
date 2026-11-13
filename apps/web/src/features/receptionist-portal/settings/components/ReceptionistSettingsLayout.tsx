/**
 * @file ReceptionistSettingsLayout.tsx
 * @description Master navigation wrapper for receptionist settings sub-pages matching receptionist-profile-settings.html.
 *
 * @module features/receptionist-portal/settings/components/ReceptionistSettingsLayout
 */

import React from "react";
import { Link, useLocation } from "@tanstack/react-router";
import {
  User,
  Lock,
  Calendar,
  UserPlus,
  ListOrdered,
  Printer,
  Bell,
  ShieldCheck,
  LogOut,
} from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { cn } from "@/lib/utils";

interface Props {
  children: React.ReactNode;
}

const SETTINGS_TABS = [
  {
    title: "Profile Settings",
    path: "/receptionist-profile-settings",
    icon: User,
  },
  {
    title: "Change Password",
    path: "/receptionist-password-settings",
    icon: Lock,
  },
  {
    title: "Appointment Preferences",
    path: "/receptionist-appointment-preferences",
    icon: Calendar,
  },
  {
    title: "Patient Registration",
    path: "/receptionist-registration-preferences",
    icon: UserPlus,
  },
  {
    title: "Queue Preferences",
    path: "/receptionist-queue-preferences",
    icon: ListOrdered,
  },
  {
    title: "Printer Settings",
    path: "/receptionist-printer-settings",
    icon: Printer,
  },
  {
    title: "Notifications",
    path: "/receptionist-notification-settings",
    icon: Bell,
  },
  {
    title: "Security",
    path: "/receptionist-security-settings",
    icon: ShieldCheck,
  },
];

export const ReceptionistSettingsLayout: React.FC<Props> = ({ children }) => {
  const location = useLocation();
  const currentPath = location.pathname.replace(/\/+$/, "") || "/";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        breadcrumb={[
          { title: "Dashboard", path: "/receptionist-dashboard" },
          { title: "Settings" },
        ]}
      />

      <div className="rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
        <div className="p-4 sm:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Nav */}
            <div className="lg:col-span-3">
              <nav className="flex flex-col space-y-1">
                {SETTINGS_TABS.map((tab) => {
                  const IconComponent = tab.icon;
                  const isActive = currentPath === tab.path;
                  return (
                    <Link
                      key={tab.path}
                      to={tab.path}
                      className={cn(
                        "flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xs transition-colors",
                        isActive
                          ? "bg-primary text-white font-semibold shadow-xs"
                          : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60"
                      )}
                    >
                      <IconComponent
                        className={cn(
                          "h-4 w-4 flex-shrink-0",
                          isActive
                            ? "text-white"
                            : "text-slate-500 dark:text-slate-400"
                        )}
                      />
                      <span>{tab.title}</span>
                    </Link>
                  );
                })}

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 mt-2">
                  <Link
                    to="/login"
                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                  >
                    <LogOut className="h-4 w-4 flex-shrink-0" />
                    <span>Log Out</span>
                  </Link>
                </div>
              </nav>
            </div>

            {/* Right Content */}
            <div className="lg:col-span-9 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 pt-6 lg:pt-0 lg:pl-6">
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
