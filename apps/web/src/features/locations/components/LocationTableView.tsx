/**
 * @file LocationTableView.tsx
 * @description Enterprise TanStack Data Table for clinic locations matching the application standard.
 *
 * Implements:
 * - Standardized DataTable toolbar with "Locations" title, expandable search,
 *   column visibility options, filter modal trigger, and export.
 * - Multi-select checkboxes with consistent layout spacing.
 * - Clinic logo avatar, clinic name, and "Default" status badge.
 * - Address display.
 * - Context action dropdown for Edit and Delete.
 */

import React, { useMemo, useState } from "react";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
} from "@/components/ui/data-table";
import { MoreVertical, Edit, Trash2 } from "lucide-react";
import { DataTable, DataTableColumnHeader } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Location } from "../types";

export interface LocationTableViewProps {
  locations: Location[];
  onEdit: (location: Location) => void;
  onDelete: (location: Location) => void;
}

export const LocationTableView: React.FC<LocationTableViewProps> = ({
  locations,
  onEdit,
  onDelete,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columnHelper = createColumnHelper<typeof stockFeatures, Location>();

  const columns = useMemo(
    () => [
      // Selection Checkbox
      columnHelper.display({
        id: "select",
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && "indeterminate")
            }
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
            aria-label="Select all"
            className="border-slate-300 dark:border-slate-700"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label="Select row"
            className="border-slate-300 dark:border-slate-700"
          />
        ),
        enableSorting: false,
        enableHiding: false,
        meta: {
          className: "w-[50px] pl-5",
        },
      }),

      // Clinic Name Column
      columnHelper.accessor("name", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Clinic Name" />
        ),
        cell: ({ row }) => {
          const location = row.original;
          return (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-1 flex items-center justify-center shrink-0">
                <img
                  src={location.image}
                  alt={location.name}
                  className="w-full h-full object-contain rounded-full"
                />
              </div>
              <div className="flex items-center flex-wrap gap-2">
                <span className="font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  {location.name}
                </span>
                {location.isDefault && (
                  <Badge
                    variant="outline"
                    className="border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-[11px] font-medium px-2 py-0.5 rounded-sm"
                  >
                    Default
                  </Badge>
                )}
              </div>
            </div>
          );
        },
        meta: {
          className: "w-[300px] max-w-[340px]",
        },
      }),

      // Address Column
      columnHelper.accessor("state", {
        id: "address",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Address" />
        ),
        cell: ({ row }) => {
          const location = row.original;
          return (
            <span className="text-slate-600 dark:text-slate-400 font-normal">
              {location.state}
            </span>
          );
        },
        meta: {
          className: "min-w-[200px]",
        },
      }),

      // Row Actions Context Menu
      columnHelper.display({
        id: "actions",
        enableHiding: false,
        meta: {
          className: "text-right pr-6 w-[70px]",
        },
        cell: ({ row }) => {
          const location = row.original;
          return (
            <div className="flex items-center justify-end">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="w-7 h-7 rounded-sm p-0 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    data-title="Actions"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-[140px] rounded-sm shadow-sm"
                >
                  <DropdownMenuItem
                    className="cursor-pointer text-xs"
                    onClick={() => onEdit(location)}
                  >
                    <Edit className="w-3.5 h-3.5 mr-2 text-slate-500" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer text-rose-600 focus:text-rose-600 text-xs"
                    onClick={() => onDelete(location)}
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-2 text-rose-500" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        },
      }),
    ],
    [columnHelper, onEdit, onDelete]
  );

  return (
    <DataTable
      tableName="Locations"
      columns={columns as any}
      data={locations}
      sorting={sorting}
      setSorting={setSorting}
      globalFilter={globalFilter}
      setGlobalFilter={setGlobalFilter}
      columnFilters={columnFilters}
      setColumnFilters={setColumnFilters}
      tableClassName="min-w-full"
    />
  );
};
