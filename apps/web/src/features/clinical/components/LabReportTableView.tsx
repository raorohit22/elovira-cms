/**
 * @file LabReportTableView.tsx
 * @description Enterprise TanStack Data Table for Lab & Diagnostic Reports matching lab-reports.html.
 *
 * Implements:
 * - Standardized DataTable toolbar with "Reports" title, search, and category filtering.
 * - Multi-select checkboxes with consistent layout spacing (w-[50px] pl-5).
 * - Patient column with avatar thumbnail.
 * - Result badges (Normal/Abnormal) and review status indicators.
 * - Context actions for View Details and PDF Download.
 *
 * @module features/clinical/components/LabReportTableView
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
  Avatar,
  AvatarImage,
  AvatarFallback,
} from "@elovira/ui";
import { Eye, Download } from "lucide-react";
import type { LabReport } from "../types/clinical";
import { useModuleTableView } from "@/hooks/useModuleTableView";
import { useUrlSearchFilter } from "@/hooks/useUrlSearchFilter";
import type { DataTableSavedViewItem } from "@elovira/ui/data-table";

const LAB_REPORT_PRESETS: DataTableSavedViewItem[] = [
  {
    id: "preset_lab_abnormal",
    name: "Abnormal Results",
    isPreset: true,
    state: { columnFilters: [{ id: "result", operator: "contains", value: "Abnormal" }] },
  },
  {
    id: "preset_lab_pending",
    name: "Pending Review",
    isPreset: true,
    state: { columnFilters: [{ id: "status", operator: "not_contains", value: "Reviewed" }] },
  },
];

export interface LabReportTableViewProps {
  reports: LabReport[];
  onView: (report: LabReport) => void;
  onDownload: (report: LabReport) => void;
}

export const LabReportTableView: React.FC<LabReportTableViewProps> = ({
  reports,
  onView,
  onDownload,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useUrlSearchFilter("q");
  const tableViewProps = useModuleTableView({
    moduleKey: "clinic.lab-reports",
    presetViews: LAB_REPORT_PRESETS,
  });

  const columnHelper = createColumnHelper<typeof stockFeatures, LabReport>();

  const columns = useMemo(
    () => [
      // Checkbox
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

      // Report ID
      columnHelper.accessor("reportId", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Report ID" />
        ),
        cell: ({ row }) => (
          <span
            onClick={() => onView(row.original)}
            className="font-semibold text-primary hover:underline cursor-pointer text-sm whitespace-nowrap"
          >
            {row.original.reportId}
          </span>
        ),
        meta: {
          className: "w-[100px]",
        },
      }),

      // Patient
      columnHelper.accessor("patient.name", {
        id: "patient",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Patient" />
        ),
        cell: ({ row }) => {
          const patient = row.original.patient;
          return (
            <div className="flex items-center gap-2">
              <Avatar className="w-8 h-8 rounded-full shrink-0 border border-slate-200 dark:border-slate-700">
                <AvatarImage src={patient.avatar} alt={patient.name} className="object-cover" />
                <AvatarFallback className="text-[10px] font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {patient.name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="font-medium text-slate-900 dark:text-slate-100 text-sm whitespace-nowrap">
                {patient.name}
              </span>
            </div>
          );
        },
        meta: {
          className: "min-w-[160px]",
        },
      }),

      // Test Name
      columnHelper.accessor("testName", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Test Name" />
        ),
        cell: ({ row }) => (
          <span className="font-medium text-slate-800 dark:text-slate-200 text-sm whitespace-nowrap">
            {row.original.testName}
          </span>
        ),
        meta: {
          className: "min-w-[190px]",
        },
      }),

      // Reviewed By
      columnHelper.accessor("reviewedBy", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Reviewed By" />
        ),
        cell: ({ row }) => (
          <span className="text-slate-600 dark:text-slate-400 text-sm whitespace-nowrap">
            {row.original.reviewedBy}
          </span>
        ),
        meta: {
          className: "min-w-[150px]",
        },
      }),

      // Date
      columnHelper.accessor("date", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Date" />
        ),
        cell: ({ row }) => (
          <span className="text-slate-600 dark:text-slate-400 text-sm whitespace-nowrap">
            {row.original.date}
          </span>
        ),
        meta: {
          className: "w-[120px]",
        },
      }),

      // Result
      columnHelper.accessor("result", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Result" />
        ),
        cell: ({ row }) => {
          const result = row.original.result;
          const isNormal = result === "Normal";
          return (
            <Badge
              variant="outline"
              className={
                isNormal
                  ? "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-xs font-medium px-2 py-0.5 rounded-sm"
                  : "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 text-xs font-medium px-2 py-0.5 rounded-sm"
              }
            >
              {result}
            </Badge>
          );
        },
        meta: {
          className: "w-[95px]",
        },
      }),

      // Status
      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => {
          const status = row.original.status;
          const isReviewed = status === "Reviewed";
          return (
            <Badge
              variant="outline"
              className={
                isReviewed
                  ? "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-xs font-medium px-2 py-0.5 rounded-sm whitespace-nowrap"
                  : "border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 text-xs font-medium px-2 py-0.5 rounded-sm whitespace-nowrap"
              }
            >
              {status}
            </Badge>
          );
        },
        meta: {
          className: "w-[130px]",
        },
      }),

      // Actions
      columnHelper.display({
        id: "actions",
        enableHiding: false,
        meta: {
          className: "text-right pr-6 w-[80px]",
        },
        cell: ({ row }) => {
          const report = row.original;
          return (
            <div className="flex items-center justify-end gap-1.5">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => onView(report)}
                className="w-7 h-7 rounded-sm border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 p-0"
                title="View Report"
              >
                <Eye className="w-3.5 h-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => onDownload(report)}
                className="w-7 h-7 rounded-sm border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 p-0"
                title="Download Report"
              >
                <Download className="w-3.5 h-3.5" />
              </Button>
            </div>
          );
        },
      }),
    ],
    [columnHelper, onView, onDownload]
  );

  return (
    <DataTable
      tableName="Reports"
      columns={columns}
      data={reports}
      sorting={sorting}
      setSorting={setSorting}
      globalFilter={globalFilter}
      setGlobalFilter={setGlobalFilter}
      columnFilters={columnFilters}
      setColumnFilters={setColumnFilters}
      tableClassName="min-w-full"
      {...tableViewProps}
    />
  );
};
