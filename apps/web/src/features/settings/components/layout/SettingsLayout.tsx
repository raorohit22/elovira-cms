/**
 * @file SettingsLayout.tsx
 * @description Unified full-width Settings container wrapper.
 *
 * Provides:
 * - PageHeader with breadcrumb: "Settings / {currentSettingsTitle}"
 * - Full-width card container without duplicate inner sidebar (navigation lives in the unified app shell)
 * - Standardized section header containing title and optional right-aligned action buttons
 *
 * @module features/settings/components/layout/SettingsLayout
 */

import React, { type ReactNode } from 'react';
import { PageHeader } from '@/components/common/PageHeader';

interface SettingsLayoutProps {
  /** The specific settings page title (e.g. "Sitemap", "Clear Cache", "Storage") */
  title: string;
  /** Optional action button to display at the right side of the section header */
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
      <PageHeader title="Settings" breadcrumb={[{ title: 'Settings' }, { title }]} />

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs shadow-xs overflow-hidden">
        <section aria-label={title} className="w-full flex flex-col">
          <header className="border-b border-slate-200 dark:border-slate-800 px-5 py-4 flex items-center justify-between gap-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white m-0">
              {title}
            </h2>
            {action && <div className="flex items-center gap-2">{action}</div>}
          </header>

          <div className="p-5 flex-1">{children}</div>
        </section>
      </div>
    </div>
  );
};
