/**
 * @file AppointmentReportTableView.tsx
 * @description Enterprise TanStack Data Table for Appointment Report matching appointment-report.html.
 *
 * Implements:
 * - Columns: Patient, Date & Time, Invoice ID, Practitioner, Location, Status
 * - Status styling:
 *   - Checked Out (soft-primary / blue)
 *   - Checked In (soft-warning / amber)
 *   - Cancelled (soft-danger / rose)
 *   - Schedule (soft-info / cyan)
 *   - Confirmed (soft-success / emerald)
 * - Standardized design tokens: rounded-xs, shadow-xs, border-slate-200
 *
 * @module features/administration/reports/components/AppointmentReportTableView
 */

import React, { useMemo, useState } from "react";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
} from "@/components/ui/data-table";
import { DataTable, DataTableColumnHeader } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import type {
  AppointmentReportItem,
  AppointmentReportStatus,
} from "../types/appointment-report";

export interface AppointmentReportTableViewProps {
  data: AppointmentReportItem[];
}

export const AppointmentReportTableView: React.FC<AppointmentReportTableViewProps> = ({
  data,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columnHelper =
    createColumnHelper<typeof stockFeatures, AppointmentReportItem>();

  const columns = useMemo(
    () => [
      // 1. Patient Name
      columnHelper.accessor("patientName", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Patient" />
        ),
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-900 dark:text-white text-xs">
              {row.original.patientName}
            </span>
          </div>
        ),
        meta: {
          className: "min-w-[170px] pl-5",
        },
      }),

      // 2. Date & Time
      columnHelper.accessor("dateTime", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Date & Time" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
            {row.original.dateTime}
          </span>
        ),
        meta: {
          className: "min-w-[170px]",
        },
      }),

      // 3. Invoice ID
      columnHelper.accessor("invoiceId", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Invoice ID" />
        ),
        cell: ({ row }) => (
          <span className="font-medium text-slate-700 dark:text-slate-300 text-xs font-mono">
            {row.original.invoiceId}
          </span>
        ),
        meta: {
          className: "w-[130px]",
        },
      }),

      // 4. Practitioner
      columnHelper.accessor("practitionerName", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Practitioner" />
        ),
        cell: ({ row }) => (
          <span className="font-medium text-slate-900 dark:text-white text-xs">
            {row.original.practitionerName}
          </span>
        ),
        meta: {
          className: "min-w-[170px]",
        },
      }),

      // 5. Location
      columnHelper.accessor("location", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Location" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {row.original.location}
          </span>
        ),
        meta: {
          className: "w-[140px]",
        },
      }),

      // 6. Status Badge
      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => {
          const status: AppointmentReportStatus = row.original.status;

          let badgeStyle =
            "border-blue-300 dark:border-blue-800 text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40";

          switch (status) {
            case "Checked Out":
              badgeStyle =
                "border-blue-300 dark:border-blue-800 text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40";
              break;
            case "Checked In":
              badgeStyle =
                "border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40";
              break;
            case "Cancelled":
              badgeStyle =
                "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40";
              break;
            case "Schedule":
              badgeStyle =
                "border-cyan-300 dark:border-cyan-800 text-cyan-700 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950/40";
              break;
            case "Confirmed":
              badgeStyle =
                "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40";
              break;
          }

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
          className: "w-[130px] pr-5",
        },
      }),
    ],
    [columnHelper]
  );

  return (
    <DataTable
      tableName="Appointment Report"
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
