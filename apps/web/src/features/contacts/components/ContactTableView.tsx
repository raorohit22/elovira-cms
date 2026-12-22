/**
 * Clinical Contacts Headless Data Table Component
 *
 * Implements a TanStack Table grid for directory management:
 * - Row multi-selection checkboxes.
 * - Staff avatar, name, and email presentation.
 * - Telephone dialing link.
 * - Departmental role badges.
 * - Dynamic `StatusBadge` for Active and Inactive directory statuses.
 * - Row actions: Edit staff profile and Delete.
 *
 * @module features/contacts/components/ContactTableView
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
  Checkbox,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@elovira/ui";
import { MoreVertical, Edit, Trash2 } from "lucide-react";
import { resolveRoleTokensToNames } from "@/lib/role-display";
import type { Contact } from "../types/contact";

export interface ContactTableViewProps {
  contacts: Contact[];
  onEdit: (contact: Contact) => void;
  onDelete: (contact: Contact) => void;
}

/**
 * ContactTableView Component
 *
 * Enterprise DataTable for Contacts featuring 3-dot column filters,
 * compact icon toolbars, and responsive cells.
 */
export const ContactTableView: React.FC<ContactTableViewProps> = ({
  contacts,
  onEdit,
  onDelete,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columnHelper = createColumnHelper<typeof stockFeatures, Contact>();

  const columns = useMemo(
    () => [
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
        meta: {
          className: "w-[50px] pl-5",
        },
      }),

      columnHelper.accessor("name", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Name" />
        ),
        cell: (info) => {
          const contact = info.row.original;
          const initials = contact.name
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((p) => p[0]?.toUpperCase() || "")
            .join("") || "CT";
          return (
            <div className="flex items-center gap-3">
              {contact.avatar ? (
                <img
                  src={contact.avatar}
                  alt={contact.name}
                  className="w-8 h-8 rounded-full object-cover shrink-0"
                />
              ) : (
                <span className="w-8 h-8 rounded-full bg-primary/10 text-primary text-[11px] font-bold flex items-center justify-center shrink-0">
                  {initials}
                </span>
              )}
              <span className="font-medium text-slate-800 dark:text-slate-200 text-sm">
                {contact.name}
              </span>
            </div>
          );
        },
        meta: {
          className: "font-medium text-slate-800 dark:text-slate-200",
        },
      }),

      columnHelper.accessor("email", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Email" />
        ),
        cell: (info) => (
          <span className="text-slate-600 dark:text-slate-400 text-sm">
            {info.getValue()}
          </span>
        ),
        meta: {
          className: "font-medium text-slate-800 dark:text-slate-200",
        },
      }),

      columnHelper.accessor("phone", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Phone" align="right" />
        ),
        cell: (info) => (
          <span className="text-slate-600 dark:text-slate-400 text-sm">
            {info.getValue()}
          </span>
        ),
        meta: {
          className: "font-medium text-slate-800 dark:text-slate-200 text-right",
        },
      }),

      columnHelper.accessor("role", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Role" />
        ),
        cell: (info) => (
          <span className="text-slate-600 dark:text-slate-400 text-sm">
            {resolveRoleTokensToNames([info.getValue()])[0] || "Staff"}
          </span>
        ),
        meta: {
          className: "font-medium text-slate-800 dark:text-slate-200",
        },
      }),

      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: (info) => {
          const status = info.getValue();
          return (
            <span
              className={`inline-flex items-center px-2 py-1 rounded-sm text-xs font-medium leading-none ${
                status === "Active"
                  ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
                  : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                  status === "Active"
                    ? "bg-emerald-600 dark:bg-emerald-400"
                    : "bg-slate-500 dark:bg-slate-400"
                }`}
              />
              {status}
            </span>
          );
        },
        meta: {
          className: "font-medium text-slate-800 dark:text-slate-200",
        },
      }),

      columnHelper.display({
        id: "actions",
        header: "",
        cell: ({ row }) => {
          const contact = row.original;
          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 transition-opacity"
                  data-title="Actions"
                >
                  <MoreVertical className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[160px]">
                <DropdownMenuItem
                  className="cursor-pointer text-sm"
                  onClick={() => onEdit(contact)}
                >
                  <Edit className="w-4 h-4 mr-2 text-slate-500" />
                  Edit Contact
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="cursor-pointer text-red-600 focus:text-red-600 text-sm"
                  onClick={() => onDelete(contact)}
                >
                  <Trash2 className="w-4 h-4 mr-2 text-red-500" />
                  Delete Contact
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
        meta: {
          className: "w-[50px] text-right pr-5",
        },
      }),
    ],
    [onEdit, onDelete, columnHelper]
  );

  return (
    <DataTable
      tableName="Contacts"
      columns={columns}
      data={contacts}
      sorting={sorting}
      setSorting={setSorting}
      globalFilter={globalFilter}
      setGlobalFilter={setGlobalFilter}
      columnFilters={columnFilters}
      setColumnFilters={setColumnFilters}
    />
  );
};
