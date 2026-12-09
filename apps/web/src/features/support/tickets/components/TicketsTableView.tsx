/**
 * @file TicketsTableView.tsx
 * @description Enterprise TanStack Data Table for Support Tickets matching tickets.html.
 *
 * Implements:
 * - Columns: Ticket ID, Created By, Subject, Created Date, Priority, Assignee, Status, Actions
 * - Dropdown actions with side="bottom" sideOffset={4}: Edit and Delete
 * - Standardized design tokens: rounded-xs, shadow-xs, border-slate-200
 *
 * @module features/support/tickets/components/TicketsTableView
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
import type { TicketItem } from "../types/ticket";

export interface TicketsTableViewProps {
  data: TicketItem[];
  onEdit: (ticket: TicketItem) => void;
  onDelete: (ticket: TicketItem) => void;
}

export const TicketsTableView: React.FC<TicketsTableViewProps> = ({
  data,
  onEdit,
  onDelete,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columnHelper = createColumnHelper<typeof stockFeatures, TicketItem>();

  const columns = useMemo(
    () => [
      // 1. Ticket ID
      columnHelper.accessor("ticketId", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Ticket ID" />
        ),
        cell: ({ row }) => (
          <span className="font-semibold text-primary text-xs hover:underline cursor-pointer">
            {row.original.ticketId}
          </span>
        ),
        meta: {
          className: "w-[110px] pl-5",
        },
      }),

      // 2. Created By (Avatar + Name)
      columnHelper.accessor("createdBy", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Created By" />
        ),
        cell: ({ row }) => {
          const initials = row.original.createdBy.slice(0, 2).toUpperCase() || "TK";
          return (
            <div className="flex items-center gap-2.5">
              {row.original.avatar ? (
                <img
                  src={row.original.avatar}
                  alt={row.original.createdBy}
                  className="w-8 h-8 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700 shadow-2xs"
                />
              ) : (
                <span className="w-8 h-8 rounded-full bg-primary/10 text-primary text-[11px] font-bold flex items-center justify-center shrink-0 border border-slate-200 dark:border-slate-700">
                  {initials}
                </span>
              )}
              <span className="font-semibold text-slate-900 dark:text-white text-xs">
                {row.original.createdBy}
              </span>
            </div>
          );
        },
        meta: {
          className: "min-w-[170px]",
        },
      }),

      // 3. Subject
      columnHelper.accessor("subject", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Subject" />
        ),
        cell: ({ row }) => (
          <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
            {row.original.subject}
          </span>
        ),
        meta: {
          className: "min-w-[180px]",
        },
      }),

      // 4. Created Date
      columnHelper.accessor("createdDate", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Created Date" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
            {row.original.createdDate}
          </span>
        ),
        meta: {
          className: "w-[130px]",
        },
      }),

      // 5. Priority
      columnHelper.accessor("priority", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Priority" />
        ),
        cell: ({ row }) => {
          const p = row.original.priority;
          const dotColor =
            p === "High"
              ? "bg-rose-500"
              : p === "Medium"
                ? "bg-amber-500"
                : "bg-emerald-500";
          return (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-xs text-2xs font-medium bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 shadow-2xs">
              <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
              {p}
            </span>
          );
        },
        meta: {
          className: "w-[110px]",
        },
      }),

      // 6. Assignee
      columnHelper.accessor("assignee", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Assignee" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-700 dark:text-slate-300">
            {row.original.assignee}
          </span>
        ),
        meta: {
          className: "w-[150px]",
        },
      }),

      // 7. Status
      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => {
          const s = row.original.status;
          let badgeClasses =
            "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800";
          if (s === "Inprogress") {
            badgeClasses =
              "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800";
          } else if (s === "Open") {
            badgeClasses =
              "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-800";
          } else if (s === "Closed") {
            badgeClasses =
              "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800";
          }
          return (
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-xs text-2xs font-medium border ${badgeClasses}`}
            >
              {s}
            </span>
          );
        },
        meta: {
          className: "w-[120px]",
        },
      }),

      // 8. Actions Dropdown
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
      tableName="Tickets"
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
