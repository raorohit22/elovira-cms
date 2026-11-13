/**
 * @file PatientReportTableView.tsx
 * @description Enterprise TanStack Data Table for Patients Report matching patient-report.html.
 *
 * Implements:
 * - Columns: Patient, Age/Gender, Contact Info (Phone & Email), Practitioner, Location, Last Visit, Status
 * - Status styling: Available (soft-success), Unavailable (soft-danger)
 * - Standardized design tokens: rounded-xs, shadow-xs, border-slate-200
 *
 * @module features/administration/reports/components/PatientReportTableView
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
  PatientReportItem,
  PatientReportStatus,
} from "../types/patient-report";

export interface PatientReportTableViewProps {
  data: PatientReportItem[];
}

export const PatientReportTableView: React.FC<PatientReportTableViewProps> = ({
  data,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columnHelper =
    createColumnHelper<typeof stockFeatures, PatientReportItem>();

  const columns = useMemo(
    () => [
      // 1. Patient Name
      columnHelper.accessor("patientName", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Patient" />
        ),
        cell: ({ row }) => (
          <span className="font-semibold text-slate-900 dark:text-white text-xs">
            {row.original.patientName}
          </span>
        ),
        meta: {
          className: "min-w-[160px] pl-5",
        },
      }),

      // 2. Age/Gender
      columnHelper.accessor("ageGender", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Age/Gender" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {row.original.ageGender}
          </span>
        ),
        meta: {
          className: "w-[120px]",
        },
      }),

      // 3. Contact Info (Phone + Email)
      columnHelper.accessor("phone", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Contact Info" />
        ),
        cell: ({ row }) => (
          <div>
            <p className="text-xs font-medium text-slate-900 dark:text-white mb-0.5">
              {row.original.phone}
            </p>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {row.original.email}
            </span>
          </div>
        ),
        meta: {
          className: "min-w-[170px]",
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
          className: "min-w-[160px]",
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
          className: "w-[130px]",
        },
      }),

      // 6. Last Visit
      columnHelper.accessor("lastVisit", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Last Visit" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
            {row.original.lastVisit}
          </span>
        ),
        meta: {
          className: "w-[130px]",
        },
      }),

      // 7. Status Badge
      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => {
          const status: PatientReportStatus = row.original.status;
          const badgeStyle =
            status === "Available"
              ? "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40"
              : "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40";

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
          className: "w-[120px] pr-5",
        },
      }),
    ],
    [columnHelper]
  );

  return (
    <DataTable
      tableName="Patients Report"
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
