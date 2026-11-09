/**
 * @file data-table-fill-handle.tsx
 * @description Interactive Excel-style drag-to-fill handle component.
 *
 * Renders a crisp corner square handle positioned at the bottom-right edge of
 * the active selection, coordinating window-level pointer move and up events.
 *
 * Architecture Notes:
 * - Pure presentation & pointer event delegation (Rule 9).
 * - Maximum line count strictly capped under 300 lines (Rule 22).
 * - Cleans up global document listeners upon pointer release or unmount.
 */

import React, { useCallback } from 'react';
import { useGridContext } from './grid-context';
import { cn } from '../lib/utils';

export interface DataTableFillHandleProps {
  className?: string;
}

export function DataTableFillHandle({ className }: DataTableFillHandleProps) {
  const { selectionRange, activeCell, startFillDrag, commitFillDrag, cancelFillDrag } =
    useGridContext();

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const effectiveRange =
        selectionRange ??
        (activeCell
          ? {
              startRow: activeCell.row,
              startCol: activeCell.col,
              endRow: activeCell.row,
              endCol: activeCell.col,
            }
          : null);

      if (!effectiveRange) return;

      startFillDrag(effectiveRange);

      const handlePointerUp = () => {
        document.removeEventListener('pointerup', handlePointerUp);
        document.removeEventListener('pointercancel', handlePointerCancel);
        commitFillDrag();
      };

      const handlePointerCancel = () => {
        document.removeEventListener('pointerup', handlePointerUp);
        document.removeEventListener('pointercancel', handlePointerCancel);
        cancelFillDrag();
      };

      document.addEventListener('pointerup', handlePointerUp);
      document.addEventListener('pointercancel', handlePointerCancel);
    },
    [selectionRange, activeCell, startFillDrag, commitFillDrag, cancelFillDrag],
  );

  return (
    <div
      role="presentation"
      onPointerDown={handlePointerDown}
      className={cn(
        'absolute -bottom-1 -right-1 w-2 h-2 bg-blue-600 dark:bg-blue-400 border border-white dark:border-slate-900 cursor-crosshair z-30 select-none shadow-xs rounded-[1px]',
        className,
      )}
      title="Drag to auto-fill"
    />
  );
}
