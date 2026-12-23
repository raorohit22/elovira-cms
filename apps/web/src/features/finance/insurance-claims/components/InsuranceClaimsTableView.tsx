/**
 * @file InsuranceClaimsTableView.tsx
 * @description Enterprise TanStack Data Table for Insurance Claims matching insurance-claims.html.
 *
 * Implements:
 * - Search by Claim ID or Patient Name
 * - Multi-criteria filtering by Status and Insurer Provider
 * - Clickable Claim ID and Eye Action button to inspect claim details
 * - Status badges (Approved, Under Review, Rejected, Submitted)
 * - Pure TypeScript models and Shadcn UI components
 *
 * @module features/finance/insurance-claims/components/InsuranceClaimsTableView
 */

import React, { useMemo, useState } from "react";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
  DataTable,
  DataTableColumnHeader,
  Badge,
  Button,
} from "@elovira/ui";
import { Eye } from "lucide-react";
import { useUrlSearchFilter } from "@/hooks/useUrlSearchFilter";
import type { InsuranceClaim, ClaimStatus } from "../types/claim";

export interface InsuranceClaimsTableViewProps {
  claims: InsuranceClaim[];
  onViewClaim: (claim: InsuranceClaim) => void;
}

export const InsuranceClaimsTableView: React.FC<InsuranceClaimsTableViewProps> = ({
  claims,
  onViewClaim,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useUrlSearchFilter("q");

  const columnHelper =
    createColumnHelper<typeof stockFeatures, InsuranceClaim>();

  const columns = useMemo(
    () => [
      // Claim ID
      columnHelper.accessor("claimNumber", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Claim ID" />
        ),
        cell: ({ row }) => (
          <Button
            type="button"
            variant="link"
            size="xs"
            onClick={() => onViewClaim(row.original)}
            className="h-auto p-0 font-semibold text-primary text-xs"
          >
            {row.original.claimNumber}
          </Button>
        ),
        meta: {
          className: "w-[130px] pl-5",
        },
      }),

      // Patient
      columnHelper.accessor((row) => row.patient.name, {
        id: "patient",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Patient" />
        ),
        cell: ({ row }) => {
          const patient = row.original.patient;
          const initials =
            patient.name
              .split(" ")
              .filter(Boolean)
              .slice(0, 2)
              .map((p) => p[0]?.toUpperCase() || "")
              .join("") || "PT";
          return (
            <div
              className="flex items-center gap-2.5 py-0.5 cursor-pointer"
              onClick={() => onViewClaim(row.original)}
            >
              {patient.avatar ? (
                <img
                  src={patient.avatar}
                  alt={patient.name}
                  className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                />
              ) : (
                <span className="w-8 h-8 rounded-full bg-primary/10 text-primary text-xs font-semibold flex items-center justify-center border border-slate-200 dark:border-slate-700 shrink-0">
                  {initials}
                </span>
              )}
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 hover:text-primary">
                {patient.name}
              </span>
            </div>
          );
        },
        meta: {
          className: "min-w-[180px]",
        },
      }),

      // Insurer
      columnHelper.accessor("insurer", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Insurer" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-700 dark:text-slate-300 font-medium">
            {row.original.insurer}
          </span>
        ),
        meta: {
          className: "min-w-[170px]",
        },
      }),

      // Claim Amount
      columnHelper.accessor("amount", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Claim Amount" />
        ),
        cell: ({ row }) => (
          <span className="text-xs font-bold text-slate-900 dark:text-white">
            ${row.original.amount.toLocaleString()}
          </span>
        ),
        meta: {
          className: "w-[130px]",
        },
      }),

      // Submitted On
      columnHelper.accessor("submittedOn", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Submitted On" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {row.original.submittedOn}
          </span>
        ),
        meta: {
          className: "w-[130px]",
        },
      }),

      // Status
      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => {
          const status: ClaimStatus = row.original.status;
          let badgeStyle =
            "border-sky-300 dark:border-sky-800 text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/40";
          if (status === "Approved") {
            badgeStyle =
              "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40";
          } else if (status === "Under Review") {
            badgeStyle =
              "border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40";
          } else if (status === "Rejected") {
            badgeStyle =
              "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40";
          }

          return (
            <Badge
              variant="outline"
              className={`${badgeStyle} text-xs font-medium px-2 py-0.5 rounded-xs whitespace-nowrap`}
            >
              {status}
            </Badge>
          );
        },
        meta: {
          className: "w-[130px]",
        },
      }),

      // Action: View
      columnHelper.display({
        id: "actions",
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => (
          <div className="flex justify-end pr-5">
            <Button
              variant="outline"
              size="icon"
              className="h-7 w-7 text-slate-600 dark:text-slate-400 hover:text-primary hover:border-primary/40 shadow-xs rounded-xs"
              onClick={() => onViewClaim(row.original)}
              title="View Claim Details"
            >
              <Eye className="w-3.5 h-3.5" />
            </Button>
          </div>
        ),
        meta: {
          className: "w-[70px] pr-5",
        },
      }),
    ],
    [columnHelper, onViewClaim]
  );

  return (
    <DataTable
      tableName="Insurance Claims"
      columns={columns}
      data={claims}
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
