/**
 * @file data-table-column-header.tsx
 * @description Header cell renderer providing column sorting, pinning, filtering, and hiding actions.
 *
 * Integrates directly with custom table column instances to allow:
 * - One-click ascending/descending sorting toggles with directional icon badges.
 * - Column options dropdown (triggerable via kebab icon on hover).
 * - Left/right column pinning and unpinning.
 * - Quick column filter activation.
 * - Dynamic column hiding from table view.
 *
 * Architecture Notes:
 * - Falls back to plain text rendering if both sorting and hiding are disabled for the target column.
 * - Employs Radix UI DropdownMenu primitives for full keyboard navigation and accessible focus trap.
 * - Zero external table library dependencies.
 */

import React from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronsUpDown,
  EyeOff,
  MoreVertical,
  Pin,
  Filter,
} from 'lucide-react';

import { cn } from '../lib/utils';
import { Button } from '../primitives/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../primitives/dropdown-menu';

export interface ColumnHeaderColumnLike {
  id?: string;
  getCanSort?: () => boolean;
  getIsSorted?: () => 'asc' | 'desc' | false | string | boolean;
  toggleSorting?: (desc?: boolean, multi?: boolean) => void;
  getCanHide?: () => boolean;
  getIsVisible?: () => boolean;
  toggleVisibility?: (visible?: boolean) => void;
  getCanFilter?: () => boolean;
  getIsPinned?: () => 'left' | 'right' | 'start' | 'end' | false | string | boolean;
  pin?: any;
  [key: string]: any;
}

export interface DataTableColumnHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Headless column controller instance */
  column: ColumnHeaderColumnLike;
  /** Human-readable label displayed in the column header */
  title: string;
  /** Text and menu alignment ("left" or "right") */
  align?: 'left' | 'right';
}

export function DataTableColumnHeader({
  column,
  title,
  className,
  align = 'left',
}: DataTableColumnHeaderProps) {
  const canSort = column.getCanSort ? column.getCanSort() : false;
  const canHide = column.getCanHide ? column.getCanHide() : false;

  if (!canSort && !canHide) {
    return (
      <div
        className={cn(
          'text-[13px] font-semibold text-slate-700 dark:text-slate-300',
          align === 'right' && 'text-right',
          className,
        )}
      >
        {title}
      </div>
    );
  }

  const isSorted = column.getIsSorted ? column.getIsSorted() : false;
  const isPinned = column.getIsPinned ? column.getIsPinned() : false;
  const canFilter = column.getCanFilter ? column.getCanFilter() : false;

  const Dropdown = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className="h-6 w-6 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 opacity-0 group-hover:opacity-100 data-[state=open]:opacity-100 transition-opacity"
          data-title="Column Options"
        >
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={align === 'right' ? 'end' : 'start'}
        className="w-[180px] shadow-lg rounded-md border-slate-200 dark:border-slate-800"
      >
        {canSort && (
          <>
            <DropdownMenuItem
              onClick={() => column.toggleSorting?.(false)}
              className="text-sm cursor-pointer py-2"
            >
              <ArrowUp className="mr-2 h-4 w-4 text-slate-500" />
              Sort by ASC
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => column.toggleSorting?.(true)}
              className="text-sm cursor-pointer py-2"
            >
              <ArrowDown className="mr-2 h-4 w-4 text-slate-500" />
              Sort by DESC
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-slate-100 dark:bg-slate-800" />
          </>
        )}

        {/* Pinning options */}
        <DropdownMenuItem
          onClick={() => (isPinned === 'left' ? column.pin?.(false) : column.pin?.('left'))}
          className="text-sm cursor-pointer py-2"
        >
          <Pin
            className={cn(
              'mr-2 h-4 w-4',
              isPinned === 'left' ? 'text-blue-600 rotate-45' : 'text-slate-500',
            )}
          />
          {isPinned === 'left' ? 'Unpin from left' : 'Pin to left'}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => (isPinned === 'right' ? column.pin?.(false) : column.pin?.('right'))}
          className="text-sm cursor-pointer py-2"
        >
          <Pin
            className={cn(
              'mr-2 h-4 w-4',
              isPinned === 'right' ? 'text-blue-600 rotate-45' : 'text-slate-500',
            )}
          />
          {isPinned === 'right' ? 'Unpin from right' : 'Pin to right'}
        </DropdownMenuItem>

        {canFilter && (
          <>
            <DropdownMenuSeparator className="bg-slate-100 dark:bg-slate-800" />
            <DropdownMenuItem
              className="text-sm cursor-pointer py-2"
              onClick={() => {
                document.querySelector<HTMLButtonElement>('[data-title="Filter"]')?.click();
              }}
            >
              <Filter className="mr-2 h-4 w-4 text-slate-500" />
              Filter
            </DropdownMenuItem>
          </>
        )}

        {canHide && (
          <>
            <DropdownMenuSeparator className="bg-slate-100 dark:bg-slate-800" />
            <DropdownMenuItem
              onClick={() => column.toggleVisibility?.(false)}
              className="text-sm cursor-pointer py-2"
            >
              <EyeOff className="mr-2 h-4 w-4 text-slate-500" />
              Hide column
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <div className={cn('flex items-center justify-between space-x-2 group', className)}>
      {align === 'right' && Dropdown}
      <div
        className="flex items-center cursor-pointer text-[13px] font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100"
        onClick={() => canSort && column.toggleSorting?.()}
      >
        <span>{title}</span>
        {isSorted === 'desc' ? (
          <ArrowDown className="ml-2 h-3.5 w-3.5 text-slate-900 dark:text-slate-100" />
        ) : isSorted === 'asc' ? (
          <ArrowUp className="ml-2 h-3.5 w-3.5 text-slate-900 dark:text-slate-100" />
        ) : (
          canSort && (
            <ChevronsUpDown className="ml-2 h-3.5 w-3.5 opacity-0 group-hover:opacity-50 transition-opacity" />
          )
        )}
      </div>
      {align === 'left' && Dropdown}
    </div>
  );
}
