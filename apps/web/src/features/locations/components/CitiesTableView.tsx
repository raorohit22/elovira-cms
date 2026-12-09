/**
 * @file CitiesTableView.tsx
 * @description Enterprise TanStack Data Table for Cities matching cities.html.
 *
 * Implements:
 * - Columns: Country Code, Country (Flag + Name), State, City, Status, Actions
 * - Dropdown actions with side="bottom" sideOffset={4}: Edit and Delete
 * - Status styling: Active (soft-success), Inactive (soft-danger)
 * - Standardized design tokens: rounded-xs, shadow-xs, border-slate-200
 *
 * @module features/locations/components/CitiesTableView
 */

import React, { useMemo, useState } from "react";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
  DataTable,
  DataTableColumnHeader,
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@elovira/ui";
import { MoreVertical, Pencil, Trash2 } from "lucide-react";
import type { CityItem } from "../types/geographic";

export interface CitiesTableViewProps {
  data: CityItem[];
  onEdit: (city: CityItem) => void;
  onDelete: (city: CityItem) => void;
}

export const CitiesTableView: React.FC<CitiesTableViewProps> = ({
  data,
  onEdit,
  onDelete,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columnHelper = createColumnHelper<typeof stockFeatures, CityItem>();

  const columns = useMemo(
    () => [
      // 1. Country Code
      columnHelper.accessor("countryCode", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Country Code" />
        ),
        cell: ({ row }) => (
          <span className="font-mono text-xs font-medium text-slate-700 dark:text-slate-300">
            {row.original.countryCode}
          </span>
        ),
        meta: {
          className: "w-[120px] pl-5",
        },
      }),

      // 2. Country (Flag + Name)
      columnHelper.accessor("countryName", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Country" />
        ),
        cell: ({ row }) => (
          <div className="flex items-center gap-2.5">
            {row.original.flag ? (
              <img
                src={row.original.flag}
                alt={row.original.countryName}
                className="w-5 h-5 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700 shadow-2xs"
              />
            ) : (
              <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-[9px] font-bold text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 border border-slate-200 dark:border-slate-700">
                {row.original.countryCode.slice(0, 2)}
              </span>
            )}
            <span className="font-semibold text-slate-900 dark:text-white text-xs">
              {row.original.countryName}
            </span>
          </div>
        ),
        meta: {
          className: "min-w-[160px]",
        },
      }),

      // 3. State Name
      columnHelper.accessor("stateName", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="State" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {row.original.stateName}
          </span>
        ),
        meta: {
          className: "min-w-[150px]",
        },
      }),

      // 4. City Name
      columnHelper.accessor("name", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="City" />
        ),
        cell: ({ row }) => (
          <span className="font-medium text-slate-800 dark:text-slate-200 text-xs">
            {row.original.name}
          </span>
        ),
        meta: {
          className: "min-w-[160px]",
        },
      }),

      // 5. Status Badge
      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => {
          const status = row.original.status;
          const badgeStyle =
            status === "Active"
              ? "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40"
              : "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40";

          return (
            <Badge
              variant="outline"
              className={`${badgeStyle} text-xs font-medium px-2.5 py-0.5 rounded-xs whitespace-nowrap`}
            >
              {status}
            </Badge>
          );
        },
        meta: {
          className: "w-[120px]",
        },
      }),

      // 6. Actions Dropdown
      columnHelper.display({
        id: "actions",
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => (
          <div className="flex items-center justify-end pr-5">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-8 h-8 rounded-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
                >
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                side="bottom"
                sideOffset={4}
                className="text-xs rounded-xs min-w-[130px] shadow-xs"
              >
                <DropdownMenuItem
                  onClick={() => onEdit(row.original)}
                  className="gap-2 text-xs py-1.5 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5 text-slate-500" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onDelete(row.original)}
                  className="gap-2 text-xs py-1.5 text-rose-600 dark:text-rose-400 cursor-pointer focus:text-rose-600 focus:bg-rose-50 dark:focus:bg-rose-950/40"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
        meta: {
          className: "w-[80px]",
        },
      }),
    ],
    [columnHelper, onEdit, onDelete]
  );

  return (
    <DataTable
      tableName="Cities"
      columns={columns as any}
      data={data}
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
