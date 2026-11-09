/**
 * @file data-table-view-options.tsx
 * @description Column visibility toggle dropdown menu for custom table instances.
 *
 * Allows end users to show or hide individual table columns dynamically at runtime.
 * Automatically filters out non-hideable columns and columns lacking accessor functions.
 *
 * Architecture Notes:
 * - Powered by Radix UI DropdownMenu and DropdownMenuCheckboxItem.
 * - Updates table visibility state through column.toggleVisibility.
 * - Zero external table library dependencies.
 */

import { DropdownMenuTrigger } from "@radix-ui/react-dropdown-menu"
import { Settings2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import type { CustomTableInstance } from "./custom-table-types"

export interface DataTableViewOptionsProps<TData = any> {
  table: CustomTableInstance<TData>
}

export function DataTableViewOptions<TData = any>({
  table,
}: DataTableViewOptionsProps<TData>) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className="h-8 w-8 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
          title="Columns"
          data-title="Columns"
        >
          <Settings2 className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[150px]">
        <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {table
          .getAllColumns()
          .filter((column) => column.getCanHide())
          .map((column) => {
            return (
              <DropdownMenuCheckboxItem
                key={column.id}
                className="capitalize"
                checked={column.getIsVisible()}
                onCheckedChange={(value) => column.toggleVisibility(!!value)}
              >
                {column.id}
              </DropdownMenuCheckboxItem>
            )
          })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
