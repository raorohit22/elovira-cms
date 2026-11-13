/**
 * @file SettingsLayout.tsx
 * @description Master settings layout matching preclinic-original settings-wrapper architecture.
 *
 * Provides:
 * - Clean PageHeader with breadcrumb: "Settings / {currentSettingsTitle}"
 * - Main container card encapsulating SettingsSidebar and the active settings viewport
 * - Standardized inner header containing the page title and optional right-aligned action button
 * - Responsive flex layout (stacked on mobile/tablet, side-by-side on desktop)
 * - Strict adherence to design tokens: rounded-xs cards, shadow-xs, border-slate-200
 *
 * @module features/settings/components/layout/SettingsLayout
 */

import React, { type ReactNode } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { SettingsSidebar } from "./SettingsSidebar";

interface SettingsLayoutProps {
  /** The specific settings page title (e.g. "Sitemap", "Clear Cache", "Storage") */
  title: string;
  /** Optional action button to display at the right side of the inner header */
  action?: ReactNode;
  /** Settings content body */
  children: ReactNode;
}

export const SettingsLayout: React.FC<SettingsLayoutProps> = ({
  title,
  action,
  children,
}) => {
  return (
    <div className="space-y-4">
      {/* Outer Page Header matching standard app breadcrumb hierarchy */}
      <PageHeader
        title="Settings"
        breadcrumb={[{ title: "Settings" }, { title }]}
      />

      {/* Main Settings Card Enclosing Sidebar and Content */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs shadow-xs overflow-hidden">
        <div className="flex flex-col lg:flex-row min-h-[580px]">
          {/* Settings Left Navigation Sidebar */}
          <SettingsSidebar />

          {/* Settings Active Viewport */}
          <main className="flex-1 min-w-0 bg-white dark:bg-slate-900 flex flex-col">
            {/* Inner Header with Title and Action CTA */}
            <header className="border-b border-slate-200 dark:border-slate-800 px-5 py-4 flex items-center justify-between gap-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-white m-0">
                {title}
              </h2>
              {action && <div className="flex items-center gap-2">{action}</div>}
            </header>

            {/* Inner Content Area */}
            <div className="p-5 flex-1">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
};
