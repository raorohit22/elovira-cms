/**
 * @file LabTestTableView.tsx
 * @description Enterprise TanStack Data Table for Lab Tests matching lab-tests.html.
 *
 * Implements:
 * - Standardized DataTable toolbar with "Lab Tests" title, search, and status filtering.
 * - Multi-select checkboxes with consistent layout spacing (w-[50px] pl-5).
 * - Patient column with avatar thumbnail.
 * - Priority badges and status indicators.
 * - Actions triggers for View Details and Upload Results.
 *
 * @module features/clinical/components/LabTestTableView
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
import { Eye, Upload } from "lucide-react";
import { PermissionGate } from "@/components/auth/PermissionGate";
import type { LabTest } from "../types/clinical";
import { formatStatusText } from "@/lib/display-labels";

export interface LabTestTableViewProps {
  labTests: LabTest[];
  onView: (test: LabTest) => void;
  onUploadResult: (test: LabTest) => void;
}

export const LabTestTableView: React.FC<LabTestTableViewProps> = ({
  labTests,
  onView,
  onUploadResult,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columnHelper = createColumnHelper<typeof stockFeatures, LabTest>();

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

      // Test ID
      columnHelper.accessor("testId", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Test ID" />
        ),
        cell: ({ row }) => (
          <span
            onClick={() => onView(row.original)}
            className="font-semibold text-primary hover:underline cursor-pointer text-sm whitespace-nowrap"
          >
            {row.original.testId}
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
          className: "min-w-[200px]",
        },
      }),

      // Referred By
      columnHelper.accessor("referredBy", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Referred By" />
        ),
        cell: ({ row }) => (
          <span className="text-slate-600 dark:text-slate-400 text-sm whitespace-nowrap">
            {row.original.referredBy}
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

      // Priority
      columnHelper.accessor("priority", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Priority" />
        ),
        cell: ({ row }) => {
          const isUrgent = String(row.original.priority || "").toLowerCase() === "urgent";
          return (
            <Badge
              variant="outline"
              className={
                isUrgent
                  ? "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 text-xs font-medium px-2 py-0.5 rounded-sm"
                  : "border-sky-300 dark:border-sky-800 text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/40 text-xs font-medium px-2 py-0.5 rounded-sm"
              }
            >
              {formatStatusText(row.original.priority)}
            </Badge>
          );
        },
        meta: {
          className: "w-[90px]",
        },
      }),

      // Status
      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => {
          const status = row.original.status;
          let badgeClass =
            "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40";
          if (status === "Pending Collection") {
            badgeClass =
              "border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40";
          } else if (status === "In Progress") {
            badgeClass =
              "border-blue-300 dark:border-blue-800 text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40";
          } else if (status === "Sample Collected") {
            badgeClass =
              "border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800";
          }

          return (
            <Badge
              variant="outline"
              className={`${badgeClass} text-xs font-medium px-2 py-0.5 rounded-sm whitespace-nowrap`}
            >
              {formatStatusText(status)}
            </Badge>
          );
        },
        meta: {
          className: "w-[140px]",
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
          const test = row.original;
          return (
            <div className="flex items-center justify-end gap-1.5">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => onView(test)}
                className="w-7 h-7 rounded-sm border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 p-0"
                title="View Details"
              >
                <Eye className="w-3.5 h-3.5" />
              </Button>
              <PermissionGate permission="clinic:lab:write">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => onUploadResult(test)}
                  className="w-7 h-7 rounded-sm border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 p-0"
                  title="Upload Result"
                >
                  <Upload className="w-3.5 h-3.5" />
                </Button>
              </PermissionGate>
            </div>
          );
        },
      }),
    ],
    [columnHelper, onView, onUploadResult]
  );

  return (
    <DataTable
      tableName="Lab Tests"
      columns={columns}
      data={labTests}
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
