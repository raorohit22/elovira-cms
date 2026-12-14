/**
 * Clinical Invoices Headless Data Table Component
 *
 * Implements an enterprise TanStack Table instance for invoice management:
 * - Multi-select checkboxes for batch actions.
 * - Patient avatar and name grouping with email subtext.
 * - Sortable columns for Issue Date, Due Date, and Amount.
 * - Dynamic `StatusBadge` formatting for settlement states (`Paid`, `Partially Paid`, `Unpaid`).
 * - Row context actions: View details, Edit invoice, Download PDF receipt, and Delete.
 *
 * @module features/invoices/components/InvoiceTableView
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
import { MoreVertical, Edit, Trash2, Eye, Download } from "lucide-react";
import { PermissionGate } from "@/components/auth/PermissionGate";
import type { Invoice } from "../types/invoice";

export interface InvoiceTableViewProps {
  invoices: Invoice[];
  onView: (invoice: Invoice) => void;
  onEdit: (invoice: Invoice) => void;
  onDelete: (invoice: Invoice) => void;
  onDownload: (invoice: Invoice) => void;
}

/**
 * InvoiceTableView Component
 *
 * Enterprise-grade DataTable implementation for Invoices matching Preclinic design standards.
 * Features 3-dot column filtering/sorting, compact toolbars with tooltips, and status badges.
 */
export const InvoiceTableView: React.FC<InvoiceTableViewProps> = ({
  invoices,
  onView,
  onEdit,
  onDelete,
  onDownload,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columnHelper = createColumnHelper<typeof stockFeatures, Invoice>();

  const columns = useMemo(
    () => [
      columnHelper.display({
        id: "select",
        header: ({ table }) => (
          <div className="flex items-center justify-center pl-2">
            <Checkbox
              checked={
                table.getIsAllPageRowsSelected() ||
                (table.getIsSomePageRowsSelected() && "indeterminate")
              }
              onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
              aria-label="Select all"
              className="border-slate-300 dark:border-slate-700"
            />
          </div>
        ),
        cell: ({ row }) => (
          <div className="flex items-center justify-center pl-2">
            <Checkbox
              checked={row.getIsSelected()}
              onCheckedChange={(value) => row.toggleSelected(!!value)}
              aria-label="Select row"
              className="border-slate-300 dark:border-slate-700"
            />
          </div>
        ),
        meta: {
          className: "w-[40px] px-0 text-center",
        },
      }),

      columnHelper.accessor("invoiceId", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Invoice ID" />
        ),
        cell: (info) => (
          <span className="text-primary font-medium">{info.getValue()}</span>
        ),
      }),

      columnHelper.accessor("patient", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Patient" />
        ),
        cell: ({ row }) => {
          const patient = row.original.patient;
          const initials =
            patient.name
              .split(/\s+/)
              .map((w) => w[0])
              .slice(0, 2)
              .join("")
              .toUpperCase() || "P";
          return (
            <div className="flex items-center gap-3">
              {patient.avatar ? (
                <img
                  src={patient.avatar}
                  alt={patient.name}
                  className="w-9 h-9 rounded-full object-cover shrink-0"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display = "none";
                  }}
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-primary/10 text-primary font-semibold text-xs flex items-center justify-center shrink-0">
                  {initials}
                </div>
              )}
              <div className="flex flex-col">
                <span className="font-semibold text-slate-900 dark:text-white text-sm">
                  {patient.name}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {patient.email}
                </span>
              </div>
            </div>
          );
        },
      }),

      columnHelper.accessor("createdDate", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Created Date" />
        ),
        cell: (info) => (
          <span className="text-slate-700 dark:text-slate-300 text-sm">
            {info.getValue()}
          </span>
        ),
      }),

      columnHelper.accessor("dueDate", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Due Date" />
        ),
        cell: (info) => (
          <span className="text-slate-700 dark:text-slate-300 text-sm">
            {info.getValue()}
          </span>
        ),
      }),

      columnHelper.accessor("amount", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Amount" />
        ),
        cell: (info) => (
          <span className="font-semibold text-slate-800 dark:text-slate-200 text-sm">
            {info.getValue()}
          </span>
        ),
      }),

      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: (info) => {
          const status = info.getValue();
          let colorClass = "";

          switch (status) {
            case "Paid":
              colorClass =
                "bg-emerald-50 text-emerald-600 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20";
              break;
            case "Partially Paid":
              colorClass =
                "bg-amber-50 text-amber-600 border border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20";
              break;
            case "Unpaid":
              colorClass =
                "bg-rose-50 text-rose-600 border border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20";
              break;
          }

          return (
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${colorClass}`}
            >
              {status}
            </span>
          );
        },
      }),

      columnHelper.display({
        id: "actions",
        header: () => null,
        cell: ({ row }) => {
          const invoice = row.original;
          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 transition-opacity"
                  data-title="Actions"
                >
                  <MoreVertical className="h-3.5 w-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[160px]">
                <DropdownMenuItem
                  className="cursor-pointer text-sm"
                  onClick={() => onView(invoice)}
                >
                  <Eye className="w-4 h-4 mr-2 text-slate-500" />
                  View Details
                </DropdownMenuItem>
                <PermissionGate permission="clinic:invoices:write">
                  <DropdownMenuItem
                    className="cursor-pointer text-sm"
                    onClick={() => onEdit(invoice)}
                  >
                    <Edit className="w-4 h-4 mr-2 text-slate-500" />
                    Edit
                  </DropdownMenuItem>
                </PermissionGate>
                <DropdownMenuItem
                  className="cursor-pointer text-sm"
                  onClick={() => onDownload(invoice)}
                >
                  <Download className="w-4 h-4 mr-2 text-slate-500" />
                  Download
                </DropdownMenuItem>
                <PermissionGate permission="clinic:invoices:write">
                  <DropdownMenuItem
                    className="cursor-pointer text-red-600 focus:text-red-600 text-sm"
                    onClick={() => onDelete(invoice)}
                  >
                    <Trash2 className="w-4 h-4 mr-2 text-red-500" />
                    Delete
                  </DropdownMenuItem>
                </PermissionGate>
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
        meta: {
          className: "w-[50px] text-right pr-4",
        },
      }),
    ],
    [onView, onEdit, onDelete, onDownload, columnHelper]
  );

  return (
    <DataTable
      tableName="Invoices"
      columns={columns as any}
      data={invoices}
      sorting={sorting}
      setSorting={setSorting}
      globalFilter={globalFilter}
      setGlobalFilter={setGlobalFilter}
      columnFilters={columnFilters}
      setColumnFilters={setColumnFilters}
    />
  );
};
