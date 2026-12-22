/**
 * @fileoverview Responsive Split-View / Master-Detail Workspace Container
 * @module components/layout/MasterDetailLayout
 * @description
 * Keeps users in context by pairing a dense list/table on the left with a resizable
 * or collapsible inspector pane on the right (falling back cleanly to drawer/stacked on mobile).
 */

import React, { useState } from 'react';
import { PanelRightClose, PanelRightOpen, X } from 'lucide-react';
import { Button, cn } from '@elovira/ui';

export interface MasterDetailLayoutProps {
  /** Main list/table area rendered on the left (or full width when detail is closed). */
  master: React.ReactNode;
  /** Optional contextual detail/inspector content displayed beside the list. */
  detail?: React.ReactNode;
  /** Title shown inside the detail panel header. */
  detailTitle?: React.ReactNode;
  /** Controls whether the detail pane is open. */
  detailOpen: boolean;
  /** Callback fired when closing or dismissing the detail pane. */
  onCloseDetail?: () => void;
  /** Optional preset ratio width for desktop split (`narrow` | `balanced` | `wide`). */
  defaultSplit?: 'narrow' | 'balanced' | 'wide';
  className?: string;
}

const DETAIL_WIDTH_CLASSES = {
  narrow: 'lg:w-[340px] xl:w-[380px]',
  balanced: 'lg:w-[420px] xl:w-[480px]',
  wide: 'lg:w-[50%]',
} as const;

export function MasterDetailLayout({
  master,
  detail,
  detailTitle,
  detailOpen,
  onCloseDetail,
  defaultSplit = 'balanced',
  className,
}: MasterDetailLayoutProps) {
  const [expandedDetail, setExpandedDetail] = useState(false);
  const showDetail = Boolean(detailOpen && detail);

  return (
    <div
      data-slot="master-detail-layout"
      data-split-open={showDetail ? 'true' : 'false'}
      className={cn('flex flex-col lg:flex-row gap-[var(--density-section-gap,0.75rem)] items-start', className)}
    >
      {!(showDetail && expandedDetail) && (
        <div className="w-full flex-1 min-w-0">{master}</div>
      )}

      {showDetail && (
        <aside
          aria-label="Detail inspector"
          className={cn(
            'w-full shrink-0 rounded-sm border border-border bg-card text-card-foreground shadow-xs overflow-hidden',
            expandedDetail ? 'flex-1' : DETAIL_WIDTH_CLASSES[defaultSplit],
          )}
        >
          <div className="flex items-center justify-between gap-2 border-b border-border bg-muted/30 px-[var(--density-card-p,0.875rem)] py-[var(--density-toolbar-py,0.5rem)]">
            <div className="min-w-0 flex-1 truncate text-xs font-semibold text-foreground">
              {detailTitle ?? 'Record Inspector'}
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => setExpandedDetail((p) => !p)}
                title={expandedDetail ? 'Restore split view' : 'Expand detail view'}
              >
                {expandedDetail ? <PanelRightOpen className="h-3.5 w-3.5" /> : <PanelRightClose className="h-3.5 w-3.5" />}
              </Button>
              {onCloseDetail && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Close inspector"
                  onClick={onCloseDetail}
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          </div>
          <div className="p-[var(--density-card-p,0.875rem)] max-h-[calc(100dvh-200px)] overflow-y-auto">
            {detail}
          </div>
        </aside>
      )}
    </div>
  );
}
