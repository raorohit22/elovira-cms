/**
 * @file RolesTableView.tsx
 * @description Enterprise TanStack Data Table for Roles & Permissions matching roles-and-permissions.html.
 *
 * Implements:
 * - Sortable columns for Role, Created On, Status, and Permissions action
 * - Consistent design tokens: rounded-xs, shadow-xs, and border-slate-200
 * - Three-dots action dropdown menu (Edit, Delete)
 * - Pure TypeScript interfaces and Shadcn UI components
 *
 * @module features/administration/roles-permissions/components/RolesTableView
 */

import React, { useMemo, useState } from "react";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
} from "@/components/ui/data-table";
import { MoreVertical, Edit, Trash2, Shield } from "lucide-react";
import { DataTable, DataTableColumnHeader } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { RoleItem, RoleStatus } from "../types/role";

export interface RolesTableViewProps {
  roles: RoleItem[];
  onEdit: (role: RoleItem) => void;
  onDelete: (role: RoleItem) => void;
  onViewPermissions?: (role: RoleItem) => void;
}

export const RolesTableView: React.FC<RolesTableViewProps> = ({
  roles,
  onEdit,
  onDelete,
  onViewPermissions,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columnHelper = createColumnHelper<typeof stockFeatures, RoleItem>();

  const columns = useMemo(
    () => [
      // Role Name
      columnHelper.accessor("name", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Role" />
        ),
        cell: ({ row }) => (
          <span className="font-semibold text-slate-900 dark:text-white text-xs">
            {row.original.name}
          </span>
        ),
        meta: {
          className: "min-w-[180px] pl-5",
        },
      }),

      // Created On
      columnHelper.accessor("createdOn", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Created On" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {row.original.createdOn}
          </span>
        ),
        meta: {
          className: "w-[180px]",
        },
      }),

      // Status
      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => {
          const status: RoleStatus = row.original.status;
          const badgeStyle =
            status === "Active"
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

      // Permissions Link/Button
      columnHelper.display({
        id: "permissions",
        header: () => <span className="sr-only">Permissions</span>,
        cell: ({ row }) => (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onViewPermissions?.(row.original)}
            className="text-xs h-7 px-2.5 font-normal rounded-xs shadow-xs bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:text-primary hover:border-primary/40 gap-1.5"
          >
            <Shield className="w-3.5 h-3.5 text-slate-500" />
            Permissions
          </Button>
        ),
        meta: {
          className: "w-[150px]",
        },
      }),

      // Action Menu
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
                  onClick={() => onEdit(row.original)}
                  className="gap-2 cursor-pointer"
                >
                  <Edit className="w-3.5 h-3.5 text-slate-500" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onDelete(row.original)}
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
    [columnHelper, onEdit, onDelete, onViewPermissions]
  );

  return (
    <DataTable
      tableName="Roles"
      columns={columns as any}
      data={roles}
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
