/**
 * @file StaffsTableView.tsx
 * @description Enterprise TanStack Data Table for Staffs matching staffs.html in HRM.
 *
 * Implements:
 * - Multi-select checkboxes with consistent alignment (w-[50px] pl-5)
 * - Staff avatar, name, and ID column
 * - Designation & Department/Role column
 * - Direct phone and email contact credentials
 * - Available / Unavailable operational status badges
 * - Three dots dropdown action menu: View Details, Edit, Delete
 *
 * @module features/hrm/staffs/components/StaffsTableView
 */

import React, { useMemo, useState } from "react";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
  DataTable,
  DataTableColumnHeader,
  Button,
  Badge,
  Checkbox,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@elovira/ui";
import { Eye, Edit, Trash2, User, MoreVertical } from "lucide-react";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { useUrlSearchFilter } from "@/hooks/useUrlSearchFilter";
import { resolveRoleTokensToNames } from "@/lib/role-display";
import type { Staff } from "../types/staff";
import { formatStatusText } from "@/lib/display-labels";

export interface StaffsTableViewProps {
  staffs: Staff[];
  onView: (staff: Staff) => void;
  onEdit: (staff: Staff) => void;
  onDelete: (staff: Staff) => void;
}

export const StaffsTableView: React.FC<StaffsTableViewProps> = ({
  staffs,
  onView,
  onEdit,
  onDelete,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useUrlSearchFilter("q");

  const columnHelper = createColumnHelper<typeof stockFeatures, Staff>();

  const columns = useMemo(
    () => [
      // Checkbox Selection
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

      // Staff Column (Avatar, Name, Staff ID)
      columnHelper.accessor("name", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Staff" />
        ),
        cell: ({ row }) => (
          <div className="flex items-center gap-3 py-1">
            {row.original.avatar ? (
              <img
                src={row.original.avatar}
                alt={row.original.name}
                className="w-9 h-9 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700"
              />
            ) : (
              <span className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 border border-primary/20">
                <User className="w-4 h-4" />
              </span>
            )}
            <div>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => onView(row.original)}
                className="h-auto px-0 py-0 hover:bg-transparent font-semibold text-slate-900 dark:text-slate-100 hover:text-primary dark:hover:text-primary text-sm text-left justify-start block"
              >
                {row.original.name}
              </Button>
              <span className="text-[11px] font-mono text-slate-500 block leading-tight">
                {row.original.staffId}
              </span>
            </div>
          </div>
        ),
        meta: {
          className: "min-w-[200px]",
        },
      }),

      // Designation
      columnHelper.accessor("designation", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Designation" />
        ),
        cell: ({ row }) => (
          <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
            {row.original.designation}
          </span>
        ),
        meta: {
          className: "min-w-[160px]",
        },
      }),

      // Role
      columnHelper.accessor("role", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Role" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {resolveRoleTokensToNames([row.original.role])[0] || "Staff"}
          </span>
        ),
        meta: {
          className: "w-[130px]",
        },
      }),

      // Phone
      columnHelper.accessor("phone", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Phone" />
        ),
        cell: ({ row }) => (
          <span className="font-mono text-xs text-slate-700 dark:text-slate-300">
            {row.original.phone}
          </span>
        ),
        meta: {
          className: "w-[150px]",
        },
      }),

      // Email
      columnHelper.accessor("email", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Email" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-400 truncate block max-w-[180px]">
            {row.original.email}
          </span>
        ),
        meta: {
          className: "min-w-[180px]",
        },
      }),

      // Status
      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => {
          const isAvailable = String(row.original.status || "").toLowerCase() === "available";
          return (
            <Badge
              variant="outline"
              className={
                isAvailable
                  ? "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-xs font-medium px-2 py-0.5 rounded-sm whitespace-nowrap"
                  : "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 text-xs font-medium px-2 py-0.5 rounded-sm whitespace-nowrap"
              }
            >
              {formatStatusText(row.original.status)}
            </Badge>
          );
        },
        meta: {
          className: "w-[110px]",
        },
      }),

      // Actions Column (Three dots dropdown matching staffs.html)
      columnHelper.display({
        id: "actions",
        enableHiding: false,
        meta: {
          className: "text-right pr-6 w-[70px]",
        },
        cell: ({ row }) => {
          const staff = row.original;
          return (
            <div className="flex items-center justify-end">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="w-7 h-7 rounded-sm p-0 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    title="Actions"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-[140px] rounded-sm shadow-sm z-[1100]"
                >
                  <DropdownMenuItem
                    className="cursor-pointer text-xs"
                    onClick={() => onView(staff)}
                  >
                    <Eye className="w-3.5 h-3.5 mr-2 text-slate-500" />
                    View Details
                  </DropdownMenuItem>
                  <PermissionGate permission="clinic:staff:write">
                    <DropdownMenuItem
                      className="cursor-pointer text-xs"
                      onClick={() => onEdit(staff)}
                    >
                      <Edit className="w-3.5 h-3.5 mr-2 text-slate-500" />
                      Edit
                    </DropdownMenuItem>
                  </PermissionGate>
                  <PermissionGate permission="clinic:staff:write">
                    <DropdownMenuItem
                      className="cursor-pointer text-rose-600 focus:text-rose-600 text-xs"
                      onClick={() => onDelete(staff)}
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-2 text-rose-500" />
                      Delete
                    </DropdownMenuItem>
                  </PermissionGate>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        },
      }),
    ],
    [columnHelper, onView, onEdit, onDelete]
  );

  return (
    <DataTable
      tableName="Staffs"
      columns={columns}
      data={staffs}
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
