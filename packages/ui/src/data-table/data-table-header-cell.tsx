/**
 * @file data-table-header-cell.tsx
 * @description Advanced interactive table header cell supporting multi-sorting, pinning, and resizing.
 *
 * Provides sort priority badges (e.g. 1, 2) when multi-column sorting is active,
 * integrated kebab options dropdown, inline filter popup trigger, and edge resize handles.
 *
 * Architecture Notes:
 * - Separates presentation from grid state via GridContext and custom table models (Rule 9).
 * - Maximum line count strictly capped under 300 lines (Rule 22).
 * - Zero external library dependencies.
 */

import React from 'react';
import { ArrowDown, ArrowUp, ChevronsUpDown, MoreVertical, Pin, EyeOff } from 'lucide-react';
import { TableHead } from '../primitives/table';
import { Button } from '../primitives/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../primitives/dropdown-menu';
import { DataTableResizeHandle } from './data-table-resize-handle';
import { DataTableFilterPopover } from './data-table-filter-popover';
import { useGridContext } from './grid-context';
import { flexRender } from './custom-flex-render';
import type { CustomHeader } from './custom-table-types';
import type { GridColumnMeta } from './grid-types';
import { cn } from '../lib/utils';

export interface DataTableHeaderCellProps<TData> {
  header: CustomHeader<TData, unknown>;
  title?: string;
  sortPriority?: number | null;
  distinctValues?: string[];
  colIndex: number;
}

export function DataTableHeaderCell<TData>({
  header,
  title,
  sortPriority,
  distinctValues = [],
}: DataTableHeaderCellProps<TData>) {
  const { columnWidths, columnPins, setColumnPin } = useGridContext();
  const column = header.column;
  const meta = column.columnDef.meta as GridColumnMeta | undefined;

  const displayTitle =
    title ??
    (typeof column.columnDef.header === 'string'
      ? column.columnDef.header
      : typeof column.columnDef.header === 'function'
        ? flexRender(column.columnDef.header, header.getContext())
        : column.id);

  const isSorted = column.getIsSorted();
  const canSort = column.getCanSort();
  const canHide = column.getCanHide();
  const canFilter = column.getCanFilter();

  const currentPin = columnPins[column.id] ?? meta?.pinned ?? false;
  const customWidth = columnWidths[column.id] ?? meta?.defaultWidth;

  const style: React.CSSProperties = {
    ...(customWidth ? { width: `${customWidth}px`, minWidth: `${customWidth}px` } : {}),
    ...(currentPin === 'left' ? { position: 'sticky', left: 0, zIndex: 25 } : {}),
    ...(currentPin === 'right' ? { position: 'sticky', right: 0, zIndex: 25 } : {}),
  };

  const handleHeaderClick = (e: React.MouseEvent) => {
    if (!canSort) return;
    column.toggleSorting(undefined, e.shiftKey);
  };

  return (
    <TableHead
      style={style}
      className={cn(
        'relative select-none text-[13px] font-semibold text-slate-700 dark:text-slate-300 group/head h-11 px-3',
        currentPin && 'bg-slate-50 dark:bg-slate-900 shadow-xs',
        meta?.className,
      )}
    >
      <div className="flex items-center justify-between gap-1.5 h-full">
        {/* Title and Sort Trigger */}
        <div
          onClick={handleHeaderClick}
          className={cn(
            'flex items-center gap-1.5 min-w-0 cursor-pointer hover:text-slate-900 dark:hover:text-slate-100 transition-colors',
            !canSort && 'cursor-default',
          )}
        >
          <span className="truncate">{displayTitle}</span>

          {canSort && (
            <div className="flex items-center">
              {isSorted === 'desc' ? (
                <ArrowDown className="h-3.5 w-3.5 text-primary" />
              ) : isSorted === 'asc' ? (
                <ArrowUp className="h-3.5 w-3.5 text-primary" />
              ) : (
                <ChevronsUpDown className="h-3.5 w-3.5 opacity-0 group-hover/head:opacity-40 transition-opacity" />
              )}

              {/* Multi-column sort priority badge (e.g. 1, 2) */}
              {sortPriority && (
                <span className="ml-0.5 inline-flex items-center justify-center w-3.5 h-3.5 text-[10px] font-bold rounded-full bg-primary/15 text-primary leading-none">
                  {sortPriority}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Action Controls: Filter popover & Kebab dropdown */}
        <div className="flex items-center gap-0.5 shrink-0">
          {canFilter && (
            <DataTableFilterPopover
              columnId={column.id}
              title={typeof displayTitle === 'string' ? displayTitle : column.id}
              filterType={meta?.filterType}
              distinctValues={distinctValues}
            />
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                className="h-6 w-6 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 opacity-0 group-hover/head:opacity-100 data-[state=open]:opacity-100 transition-opacity"
              >
                <MoreVertical className="h-3.5 w-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-[180px] shadow-lg rounded-md border-slate-200 dark:border-slate-800"
            >
              {canSort && (
                <>
                  <DropdownMenuItem
                    onClick={() => column.toggleSorting(false)}
                    className="text-xs cursor-pointer"
                  >
                    <ArrowUp className="mr-2 h-3.5 w-3.5 text-slate-500" /> Sort Ascending
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => column.toggleSorting(true)}
                    className="text-xs cursor-pointer"
                  >
                    <ArrowDown className="mr-2 h-3.5 w-3.5 text-slate-500" /> Sort Descending
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              )}

              <DropdownMenuItem
                onClick={() => setColumnPin(column.id, currentPin === 'left' ? false : 'left')}
                className="text-xs cursor-pointer"
              >
                <Pin
                  className={cn(
                    'mr-2 h-3.5 w-3.5',
                    currentPin === 'left' && 'text-primary rotate-45',
                  )}
                />
                {currentPin === 'left' ? 'Unpin from left' : 'Pin to left'}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setColumnPin(column.id, currentPin === 'right' ? false : 'right')}
                className="text-xs cursor-pointer"
              >
                <Pin
                  className={cn(
                    'mr-2 h-3.5 w-3.5',
                    currentPin === 'right' && 'text-primary rotate-45',
                  )}
                />
                {currentPin === 'right' ? 'Unpin from right' : 'Pin to right'}
              </DropdownMenuItem>

              {canHide && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => column.toggleVisibility(false)}
                    className="text-xs cursor-pointer text-rose-500 focus:text-rose-600"
                  >
                    <EyeOff className="mr-2 h-3.5 w-3.5" /> Hide column
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Column Resizing Handle */}
      <DataTableResizeHandle
        columnId={column.id}
        currentWidth={customWidth ?? 150}
        minWidth={meta?.minWidth}
        maxWidth={meta?.maxWidth}
        defaultWidth={meta?.defaultWidth}
      />
    </TableHead>
  );
}
