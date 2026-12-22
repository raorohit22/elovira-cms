/**
 * @file UsersTableView.tsx
 * @description Data table displaying organization user accounts, assigned RBAC roles,
 * status indicators, and account management actions.
 *
 * @module features/administration/users/components/UsersTableView
 */

import React, { useMemo, useState } from "react";
import {
  Badge,
  Button,
  DataTable,
  DataTableColumnHeader,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  createColumnHelper,
  stockFeatures,
  type ColumnFiltersState,
  type CustomColumnDef,
  type SortingState,
} from "@elovira/ui";
import { Edit, MoreVertical, ShieldCheck, SlidersHorizontal, Trash2 } from "lucide-react";
import { getDisplayRoleNames } from "@/lib/role-display";
import type { User } from "@/lib/hooks/use-users";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { useModuleTableView } from "@/hooks/useModuleTableView";
import type { DataTableSavedViewItem } from "@elovira/ui/data-table";

const USERS_PRESET_VIEWS: DataTableSavedViewItem[] = [
  {
    id: "preset_users_active",
    name: "Active Accounts",
    isPreset: true,
    state: { columnFilters: [{ id: "isActive", operator: "equals", value: true }] },
  },
  {
    id: "preset_users_inactive",
    name: "Inactive",
    isPreset: true,
    state: { columnFilters: [{ id: "isActive", operator: "equals", value: false }] },
  },
];

export interface UsersTableViewProps {
  users: User[];
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
  onOpenWorkbench?: (user: User) => void;
  currentUserId?: string;
}

const columnHelper = createColumnHelper<typeof stockFeatures, User>();

export const UsersTableView: React.FC<UsersTableViewProps> = ({
  users,
  onEdit,
  onDelete,
  onOpenWorkbench,
  currentUserId,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const tableViewProps = useModuleTableView({
    moduleKey: "admin.users",
    presetViews: USERS_PRESET_VIEWS,
  });

  const columns = useMemo(
    () =>
      [
        columnHelper.accessor("fullName", {
          header: ({ column }) => (
            <DataTableColumnHeader column={column} title="User Account" />
          ),
          cell: ({ row }) => (
            <div className="py-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-xs text-slate-900 dark:text-white">
                  {row.original.fullName}
                </span>
                {row.original.isSuperAdmin && (
                  <Badge className="text-[10px] px-1.5 py-0 rounded-xs bg-primary/15 text-primary border border-primary/30">
                    Root Admin
                  </Badge>
                )}
              </div>
              <p className="text-[11px] text-slate-500 font-mono">
                {row.original.email}
              </p>
            </div>
          ),
          meta: { className: "min-w-[230px] pl-5" },
        }),

        columnHelper.display({
          id: "roles",
          header: () => <span className="text-xs font-medium">Assigned Roles</span>,
          cell: ({ row }) => {
            const roleList = getDisplayRoleNames(row.original);
            if (roleList.length === 0) {
              return (
                <span className="text-xs text-slate-400 italic">No roles assigned</span>
              );
            }
            return (
              <div className="flex flex-wrap gap-1.5">
                {roleList.map((roleName) => (
                  <Badge
                    key={roleName}
                    variant="outline"
                    className="text-[11px] font-medium px-2 py-0.5 rounded-xs border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 gap-1"
                  >
                    <ShieldCheck className="w-3 h-3 text-primary" />
                    {roleName}
                  </Badge>
                ))}
              </div>
            );
          },
          meta: { className: "min-w-[200px]" },
        }),

        columnHelper.accessor("isActive", {
          header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Status" />
          ),
          cell: ({ row }) => (
            <Badge
              variant="outline"
              className={
                row.original.isActive
                  ? "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-xs font-medium px-2 py-0.5 rounded-xs"
                  : "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 text-xs font-medium px-2 py-0.5 rounded-xs"
              }
            >
              {row.original.isActive ? "Active" : "Inactive"}
            </Badge>
          ),
          meta: { className: "w-[120px]" },
        }),

        columnHelper.display({
          id: "actions",
          header: () => <span className="sr-only">Actions</span>,
          cell: ({ row }) => {
            const isSelf = Boolean(currentUserId && currentUserId === row.original.id);
            return (
              <PermissionGate permission="users:write">
                <div className="flex justify-end pr-5">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Manage actions for ${row.original.fullName}`}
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
                        Edit & Assign Roles
                      </DropdownMenuItem>
                      {onOpenWorkbench && (
                        <DropdownMenuItem
                          onClick={() => onOpenWorkbench(row.original)}
                          className="gap-2 cursor-pointer"
                        >
                          <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
                          Access Governance Workbench
                        </DropdownMenuItem>
                      )}
                      {!isSelf && (
                        <DropdownMenuItem
                          onClick={() => onDelete(row.original)}
                          className="gap-2 cursor-pointer text-rose-600 dark:text-rose-400 focus:text-rose-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove User
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </PermissionGate>
            );
          },
          meta: { className: "w-[80px] pr-5" },
        }),
      ] as CustomColumnDef<User, unknown>[],
    [onEdit, onDelete, onOpenWorkbench, currentUserId],
  );

  return (
    <DataTable<User>
      tableName="Users & Staff Access"
      columns={columns}
      data={users}
      sorting={sorting}
      setSorting={setSorting}
      globalFilter={globalFilter}
      setGlobalFilter={setGlobalFilter}
      columnFilters={columnFilters}
      setColumnFilters={setColumnFilters}
      tableClassName="min-w-full"
      renderSubComponent={(row) => (
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="space-y-0.5">
            <span className="text-muted-foreground">Account ID: </span>
            <span className="font-mono text-foreground">{row.original.id}</span>
            <span className="mx-2 text-muted-foreground">·</span>
            <span className="text-muted-foreground">Roles: </span>
            <span className="font-medium text-foreground">{getDisplayRoleNames(row.original).join(", ") || "None"}</span>
          </div>
          {onOpenWorkbench && (
            <Button type="button" variant="outline" size="xs" onClick={() => onOpenWorkbench(row.original)}>
              Open Access Workbench
            </Button>
          )}
        </div>
      )}
      {...tableViewProps}
    />
  );
};
