/**
 * @fileoverview Adaptive Application Workspace Container
 * @module components/layout/WorkspaceContainer
 * @description
 * Owns main viewport spacing, bounded (`max-w-[1160px]`) vs edge-to-edge full-width expansion,
 * and brand footer chrome cleanly separated from navigation shells.
 */

import type { ReactNode } from 'react';
import { Link } from 'react-router';
import type { PageWidthMode } from '@/lib/appearance-runtime';
import { MOTION_CLASSES } from '@/config/motion';
import { cn } from '@/lib/utils';

export interface WorkspaceContainerProps {
  isFullWidthWorkspace: boolean;
  pageWidthMode?: PageWidthMode;
  appTitle: string;
  copyrightNotice?: string;
  homePath: string;
  children: ReactNode;
}

const WIDTH_CONTAINER_CLASS: Record<PageWidthMode, string> = {
  standard: 'max-w-[1160px] mx-auto',
  wide: 'max-w-[1440px] mx-auto',
  'full-width': 'max-w-none',
};

/**
 * Renders the main workspace `<main>` region and persistent footer with full-width responsiveness.
 */
export function WorkspaceContainer({
  isFullWidthWorkspace,
  pageWidthMode,
  appTitle,
  copyrightNotice,
  homePath,
  children,
}: WorkspaceContainerProps) {
  const resolvedWidth: PageWidthMode =
    isFullWidthWorkspace || pageWidthMode === 'full-width'
      ? 'full-width'
      : pageWidthMode ?? 'standard';
  const isFullWidth = resolvedWidth === 'full-width';

  return (
    <>
      <main
        data-slot="workspace-container"
        data-page-width={resolvedWidth}
        data-full-width={isFullWidth ? 'true' : 'false'}
        className={cn(
          'flex-1 min-w-0 bg-[var(--color-muted)]',
          MOTION_CLASSES.shellWorkspace,
          isFullWidth ? 'px-2.5 py-2.5 md:px-3 md:py-3' : 'p-[var(--page-gutter)]',
        )}
      >
        <div
          data-slot="workspace-inner"
          className={cn('w-full', WIDTH_CONTAINER_CLASS[resolvedWidth])}
        >
          {children}
        </div>
      </main>

      <footer className="text-center bg-[var(--color-card)] p-0.5 border-t border-[var(--color-border)]">
        <p className="text-[var(--color-foreground)] mb-0 text-[10px]">
          <Link to={homePath} className="text-primary hover:underline transition-colors">
            {appTitle}
          </Link>{' '}
          {copyrightNotice}
        </p>
      </footer>
    </>
  );
}
