/**
 * @file DeleteAccountRequestsTableView.tsx
 * @description Enterprise TanStack Data Table for Delete Account Requests matching delete-account-request.html.
 *
 * Implements:
 * - Sortable columns for User (Avatar + Name), Requisition Date, Delete Request Date, and Status
 * - Consistent design tokens: rounded-xs, shadow-xs, and border-slate-200
 * - Three-dots action dropdown menu (Cancel, Delete)
 * - Pure TypeScript interfaces and Shadcn UI components
 *
 * @module features/administration/delete-account-requests/components/DeleteAccountRequestsTableView
 */

import React, { useMemo, useState } from "react";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
} from "@/components/ui/data-table";
import { MoreVertical, X, Trash2 } from "lucide-react";
import { DataTable, DataTableColumnHeader } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type {
  DeleteAccountRequestItem,
  AccountRequestStatus,
} from "../types/delete-request";

export interface DeleteAccountRequestsTableViewProps {
  requests: DeleteAccountRequestItem[];
  onCancelRequest: (request: DeleteAccountRequestItem) => void;
  onDeleteRequest: (request: DeleteAccountRequestItem) => void;
}

export const DeleteAccountRequestsTableView: React.FC<
  DeleteAccountRequestsTableViewProps
> = ({ requests, onCancelRequest, onDeleteRequest }) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columnHelper =
    createColumnHelper<typeof stockFeatures, DeleteAccountRequestItem>();

  const columns = useMemo(
    () => [
      // User Profile Column (Avatar + Name)
      columnHelper.accessor("userName", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="User" />
        ),
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <img
              src={row.original.userAvatar}
              alt={row.original.userName}
              className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700 flex-shrink-0"
            />
            <div className="flex flex-col">
              <span className="font-semibold text-slate-900 dark:text-white text-xs hover:text-primary transition-colors cursor-pointer">
                {row.original.userName}
              </span>
              {row.original.reason && (
                <span className="text-[11px] text-slate-400 dark:text-slate-500 line-clamp-1 max-w-[220px]">
                  {row.original.reason}
                </span>
              )}
            </div>
          </div>
        ),
        meta: {
          className: "min-w-[220px] pl-5",
        },
      }),

      // Requisition Date
      columnHelper.accessor("requisitionDate", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Requisition Date" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {row.original.requisitionDate}
          </span>
        ),
        meta: {
          className: "w-[180px]",
        },
      }),

      // Delete Request Date
      columnHelper.accessor("deleteRequestDate", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Delete Request Date" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {row.original.deleteRequestDate}
          </span>
        ),
        meta: {
          className: "w-[180px]",
        },
      }),

      // Status Badge
      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => {
          const status: AccountRequestStatus = row.original.status;
          const badgeStyle =
            status === "Available"
              ? "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40"
              : "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40";

          return (
            <Badge
              variant="outline"
              className={`${badgeStyle} text-xs font-medium px-2 py-0.5 rounded-xs whitespace-nowrap`}
            >
              {status}
            </Badge>
          );
        },
        meta: {
          className: "w-[140px]",
        },
      }),

      // Actions Menu
      columnHelper.display({
        id: "actions",
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => (
          <div className="flex justify-end pr-5">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-xs"
                >
                  <MoreVertical className="w-3.5 h-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="text-xs rounded-xs">
                <DropdownMenuItem
                  onClick={() => onCancelRequest(row.original)}
                  className="gap-2 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5 text-slate-500" />
                  Cancel
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onDeleteRequest(row.original)}
                  className="gap-2 cursor-pointer text-rose-600 dark:text-rose-400 focus:text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
        meta: {
          className: "w-[80px] pr-5",
        },
      }),
    ],
    [columnHelper, onCancelRequest, onDeleteRequest]
  );

  return (
    <DataTable
      tableName="Delete Account Requests"
      columns={columns as any}
      data={requests}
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
