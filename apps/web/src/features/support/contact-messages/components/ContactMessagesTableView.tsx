/**
 * @file ContactMessagesTableView.tsx
 * @description Enterprise TanStack Data Table for Contact Messages matching contact-messages.html.
 *
 * Implements:
 * - Columns: Name (Avatar + Name), Phone, Email, Message (line-clamp), Created On, Actions
 * - Dropdown actions with side="bottom" sideOffset={4}: Edit and Delete
 * - Standardized design tokens: rounded-xs, shadow-xs, border-slate-200
 *
 * @module features/support/contact-messages/components/ContactMessagesTableView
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@elovira/ui";
import { MoreVertical, Pencil, Trash2 } from "lucide-react";
import type { ContactMessageItem } from "../types/contact-message";

export interface ContactMessagesTableViewProps {
  data: ContactMessageItem[];
  onEdit: (message: ContactMessageItem) => void;
  onDelete: (message: ContactMessageItem) => void;
}

export const ContactMessagesTableView: React.FC<
  ContactMessagesTableViewProps
> = ({ data, onEdit, onDelete }) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columnHelper =
    createColumnHelper<typeof stockFeatures, ContactMessageItem>();

  const columns = useMemo(
    () => [
      // 1. Name (Avatar + Name)
      columnHelper.accessor("name", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Name" />
        ),
        cell: ({ row }) => {
          const initials = row.original.name.slice(0, 2).toUpperCase() || "CM";
          return (
            <div className="flex items-center gap-2.5">
              {row.original.avatar ? (
                <img
                  src={row.original.avatar}
                  alt={row.original.name}
                  className="w-8 h-8 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700 shadow-2xs"
                />
              ) : (
                <span className="w-8 h-8 rounded-full bg-primary/10 text-primary text-[11px] font-bold flex items-center justify-center shrink-0 border border-slate-200 dark:border-slate-700">
                  {initials}
                </span>
              )}
              <span className="font-semibold text-slate-900 dark:text-white text-xs">
                {row.original.name}
              </span>
            </div>
          );
        },
        meta: {
          className: "min-w-[180px] pl-5",
        },
      }),

      // 2. Phone
      columnHelper.accessor("phone", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Phone" />
        ),
        cell: ({ row }) => (
          <span className="text-xs font-mono text-slate-700 dark:text-slate-300">
            {row.original.phone}
          </span>
        ),
        meta: {
          className: "w-[150px]",
        },
      }),

      // 3. Email
      columnHelper.accessor("email", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Email" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {row.original.email}
          </span>
        ),
        meta: {
          className: "min-w-[180px]",
        },
      }),

      // 4. Message
      columnHelper.accessor("message", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Message" />
        ),
        cell: ({ row }) => (
          <p
            className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 max-w-md"
            title={row.original.message}
          >
            {row.original.message}
          </p>
        ),
        meta: {
          className: "min-w-[280px]",
        },
      }),

      // 5. Created On
      columnHelper.accessor("createdOn", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Created On" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
            {row.original.createdOn}
          </span>
        ),
        meta: {
          className: "w-[130px]",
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
      tableName="Contact Messages"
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
