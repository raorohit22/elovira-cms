/**
 * @file AssetTableView.tsx
 * @description Enterprise TanStack Data Table for Clinic Assets matching assets.html.
 *
 * Implements:
 * - Standardized DataTable toolbar with "Assets" title, global search, column visibility,
 *   filter dialog trigger, and export.
 * - Multi-select checkboxes with consistent layout spacing (w-[50px] pl-5).
 * - Asset ID indicator with link styling.
 * - Asset User profile column with avatar thumbnail and username.
 * - Asset equipment name, purchase date, warranty duration, and expiry date.
 * - Formatted monetary value ($).
 * - Soft status badges (Approved, Pending, Returned).
 * - Row context menu for Edit and Delete operations.
 *
 * @module features/assets/components/AssetTableView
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
import type { Asset } from "../types/asset";

export interface AssetTableViewProps {
  assets: Asset[];
  onEdit: (asset: Asset) => void;
  onDelete: (asset: Asset) => void;
}

export const AssetTableView: React.FC<AssetTableViewProps> = ({
  assets,
  onEdit,
  onDelete,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columnHelper = createColumnHelper<typeof stockFeatures, Asset>();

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

      // Asset ID Column
      columnHelper.accessor("assetId", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Asset ID" />
        ),
        cell: ({ row }) => (
          <span className="font-semibold text-primary hover:underline cursor-pointer whitespace-nowrap text-sm">
            {row.original.assetId}
          </span>
        ),
        meta: {
          className: "w-[100px]",
        },
      }),

      // Asset User Column
      columnHelper.accessor("user.name", {
        id: "user",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Asset User" />
        ),
        cell: ({ row }) => {
          const user = row.original.user;
          return (
            <div className="flex items-center gap-2">
              <Avatar className="w-8 h-8 rounded-full shrink-0 border border-slate-200 dark:border-slate-700">
                <AvatarImage src={user.avatar} alt={user.name} className="object-cover" />
                <AvatarFallback className="text-[10px] font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {user.name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap text-sm">
                {user.name}
              </span>
            </div>
          );
        },
        meta: {
          className: "min-w-[150px]",
        },
      }),

      // Assets (Asset Name) Column
      columnHelper.accessor("assetName", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Assets" />
        ),
        cell: ({ row }) => (
          <span className="font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap text-sm">
            {row.original.assetName}
          </span>
        ),
        meta: {
          className: "min-w-[140px]",
        },
      }),

      // Purchase Date Column
      columnHelper.accessor("purchaseDate", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Purchase Date" />
        ),
        cell: ({ row }) => (
          <span className="text-slate-600 dark:text-slate-400 font-normal text-sm whitespace-nowrap">
            {row.original.purchaseDate}
          </span>
        ),
        meta: {
          className: "w-[115px]",
        },
      }),

      // Warranty Column
      columnHelper.accessor("warranty", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Warranty" />
        ),
        cell: ({ row }) => (
          <span className="text-slate-600 dark:text-slate-400 font-normal text-sm whitespace-nowrap">
            {row.original.warranty}
          </span>
        ),
        meta: {
          className: "w-[90px]",
        },
      }),

      // Warranty End Column
      columnHelper.accessor("warrantyEnd", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Warranty End" />
        ),
        cell: ({ row }) => (
          <span className="text-slate-600 dark:text-slate-400 font-normal text-sm whitespace-nowrap">
            {row.original.warrantyEnd}
          </span>
        ),
        meta: {
          className: "w-[115px]",
        },
      }),

      // Amount Column
      columnHelper.accessor("amount", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Amount" />
        ),
        cell: ({ row }) => (
          <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm whitespace-nowrap">
            ${row.original.amount.toLocaleString("en-US")}
          </span>
        ),
        meta: {
          className: "w-[95px]",
        },
      }),

      // Status Column
      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => {
          const status = row.original.status;
          let badgeClass =
            "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40";
          if (status === "Pending") {
            badgeClass =
              "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40";
          } else if (status === "Returned") {
            badgeClass =
              "border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40";
          }

          return (
            <Badge
              variant="outline"
              className={`${badgeClass} text-xs font-medium px-2.5 py-0.5 rounded-sm`}
            >
              {status}
            </Badge>
          );
        },
        meta: {
          className: "w-[95px]",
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
          const asset = row.original;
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
                    onClick={() => onEdit(asset)}
                  >
                    <Edit className="w-3.5 h-3.5 mr-2 text-slate-500" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer text-rose-600 focus:text-rose-600 text-xs"
                    onClick={() => onDelete(asset)}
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
      tableName="Assets"
      columns={columns as any}
      data={assets}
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
