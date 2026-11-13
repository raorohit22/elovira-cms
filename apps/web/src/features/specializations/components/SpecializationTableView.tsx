/**
 * @file SpecializationTableView.tsx
 * @description Enterprise TanStack Data Table for medical specializations matching application standards.
 *
 * Implements:
 * - Standardized DataTable toolbar with "Specializations" title, search, column visibility,
 *   filter dialog trigger, and export.
 * - Multi-select checkboxes with consistent layout spacing (w-[50px] pl-5).
 * - Specialization name rendered cleanly as text (no redundant decorative icons).
 * - Created date and associated doctor count indicators.
 * - Soft status badges (Active / Inactive).
 * - Row context menu for Edit and Delete operations.
 *
 * @module features/specializations/components/SpecializationTableView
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
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import type { Specialization } from "../types/specialization";

export interface SpecializationTableViewProps {
  specializations: Specialization[];
  onEdit: (specialization: Specialization) => void;
  onDelete: (specialization: Specialization) => void;
}

export const SpecializationTableView: React.FC<SpecializationTableViewProps> = ({
  specializations,
  onEdit,
  onDelete,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columnHelper = createColumnHelper<typeof stockFeatures, Specialization>();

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

      // Specialization Name Column
      columnHelper.accessor("name", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Specialization" />
        ),
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <Avatar className="w-9 h-9 rounded-full shrink-0 border border-slate-200 dark:border-slate-700">
              <AvatarImage
                src={row.original.image}
                alt={row.original.name}
                className="object-cover"
              />
              <AvatarFallback className="text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {row.original.name.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
              {row.original.name}
            </span>
          </div>
        ),
        meta: {
          className: "min-w-[240px]",
        },
      }),

      // Created Date Column
      columnHelper.accessor("createdDate", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Created Date" />
        ),
        cell: ({ row }) => (
          <span className="text-slate-600 dark:text-slate-400 font-normal text-sm">
            {row.original.createdDate}
          </span>
        ),
        meta: {
          className: "min-w-[150px]",
        },
      }),

      // No of Doctor Column
      columnHelper.accessor("doctorCount", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="No of Doctor" />
        ),
        cell: ({ row }) => (
          <span className="font-medium text-slate-700 dark:text-slate-300 text-sm">
            {row.original.doctorCount}
          </span>
        ),
        meta: {
          className: "w-[140px]",
        },
      }),

      // Status Column
      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => {
          const isAct = row.original.status === "Active";
          return (
            <Badge
              variant="outline"
              className={
                isAct
                  ? "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-xs font-medium px-2.5 py-0.5 rounded-sm"
                  : "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 text-xs font-medium px-2.5 py-0.5 rounded-sm"
              }
            >
              {row.original.status}
            </Badge>
          );
        },
        meta: {
          className: "w-[120px]",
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
          const specialization = row.original;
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
                    onClick={() => onEdit(specialization)}
                  >
                    <Edit className="w-3.5 h-3.5 mr-2 text-slate-500" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer text-rose-600 focus:text-rose-600 text-xs"
                    onClick={() => onDelete(specialization)}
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
      tableName="Specializations"
      columns={columns as any}
      data={specializations}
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
