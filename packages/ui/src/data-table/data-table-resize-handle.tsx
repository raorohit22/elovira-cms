/**
 * @file data-table-resize-handle.tsx
 * @description Draggable column boundary resize handle component.
 *
 * Provides real-time interactive column width adjustment with min/max clamps
 * and double-click reset capability.
 *
 * Architecture Notes:
 * - Separates presentation from drag math with pointer capture fallback (Rule 9).
 * - Maximum line count strictly capped under 300 lines (Rule 22).
 * - Prevents text selection during resizing gestures.
 */

import React, { useCallback, useRef } from 'react';
import { useGridContext } from './grid-context';
import { cn } from '../lib/utils';

export interface DataTableResizeHandleProps {
  columnId: string;
  currentWidth: number;
  minWidth?: number;
  maxWidth?: number;
  defaultWidth?: number;
  className?: string;
}

export function DataTableResizeHandle({
  columnId,
  currentWidth,
  minWidth = 60,
  maxWidth = 800,
  defaultWidth = 150,
  className,
}: DataTableResizeHandleProps) {
  const { setColumnWidth } = useGridContext();
  const startXRef = useRef(0);
  const startWidthRef = useRef(currentWidth);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault();
      e.stopPropagation();

      startXRef.current = e.clientX;
      startWidthRef.current = currentWidth;

      const handlePointerMove = (moveEvent: PointerEvent) => {
        const deltaX = moveEvent.clientX - startXRef.current;
        const nextWidth = Math.max(minWidth, Math.min(maxWidth, startWidthRef.current + deltaX));
        setColumnWidth(columnId, Math.round(nextWidth));
      };

      const handlePointerUp = () => {
        document.removeEventListener('pointermove', handlePointerMove);
        document.removeEventListener('pointerup', handlePointerUp);
        document.body.style.removeProperty('cursor');
        document.body.style.removeProperty('user-select');
      };

      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
      document.addEventListener('pointermove', handlePointerMove);
      document.addEventListener('pointerup', handlePointerUp);
    },
    [columnId, currentWidth, minWidth, maxWidth, setColumnWidth],
  );

  const handleDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setColumnWidth(columnId, defaultWidth);
    },
    [columnId, defaultWidth, setColumnWidth],
  );

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      onPointerDown={handlePointerDown}
      onDoubleClick={handleDoubleClick}
      className={cn(
        'absolute right-0 top-0 bottom-0 w-1.5 cursor-col-resize select-none z-10 group/handle flex items-center justify-center hover:bg-blue-500/30 transition-colors',
        className,
      )}
      title="Drag to resize, double-click to reset"
    >
      <div className="w-[2px] h-3.5 bg-slate-300 dark:bg-slate-600 group-hover/handle:bg-blue-600 dark:group-hover/handle:bg-blue-400 transition-colors rounded-full" />
    </div>
  );
}
