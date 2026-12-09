/**
 * @file TestimonialsTableView.tsx
 * @description Enterprise TanStack Data Table for Testimonials matching testimonials.html.
 *
 * Implements:
 * - Columns: Customer (Avatar + Name), Country, Email, Comment, Created On, Actions
 * - Dropdown actions with side="bottom" sideOffset={4}: Edit and Delete
 * - Standardized design tokens: rounded-xs, shadow-xs, border-slate-200
 *
 * @module features/content/testimonials/components/TestimonialsTableView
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
import { getCountryFlagUrl } from "@/features/locations/utils/country-flags";
import type { TestimonialItem } from "../types/testimonial";

export interface TestimonialsTableViewProps {
  data: TestimonialItem[];
  onEdit: (testimonial: TestimonialItem) => void;
  onDelete: (testimonial: TestimonialItem) => void;
}

export const TestimonialsTableView: React.FC<TestimonialsTableViewProps> = ({
  data,
  onEdit,
  onDelete,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columnHelper =
    createColumnHelper<typeof stockFeatures, TestimonialItem>();

  const columns = useMemo(
    () => [
      // 1. Customer (Avatar + Name)
      columnHelper.accessor("customerName", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Customer" />
        ),
        cell: ({ row }) => {
          const initials =
            row.original.customerName
              .split(" ")
              .filter(Boolean)
              .slice(0, 2)
              .map((p) => p[0]?.toUpperCase() || "")
              .join("") || "PT";
          return (
            <div className="flex items-center gap-2.5">
              {row.original.customerAvatar ? (
                <img
                  src={row.original.customerAvatar}
                  alt={row.original.customerName}
                  className="w-8 h-8 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700 shadow-2xs"
                />
              ) : (
                <span className="w-8 h-8 rounded-full bg-primary/10 text-primary text-[11px] font-bold flex items-center justify-center shrink-0 border border-slate-200 dark:border-slate-700">
                  {initials}
                </span>
              )}
              <span className="font-semibold text-slate-900 dark:text-white text-xs">
                {row.original.customerName}
              </span>
            </div>
          );
        },
        meta: {
          className: "min-w-[180px] pl-5",
        },
      }),

      // 2. Country (Flag + Code)
      columnHelper.accessor("countryCode", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Country" />
        ),
        cell: ({ row }) => {
          const flag = getCountryFlagUrl(row.original.countryCode);
          return (
            <div className="flex items-center gap-1.5">
              {flag && (
                <img
                  src={flag}
                  alt={row.original.countryCode}
                  className="w-4 h-4 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                />
              )}
              <span className="font-mono text-xs text-slate-700 dark:text-slate-300">
                {row.original.countryCode}
              </span>
            </div>
          );
        },
        meta: {
          className: "w-[120px]",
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
          className: "min-w-[160px]",
        },
      }),

      // 4. Comment
      columnHelper.accessor("comment", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Comment" />
        ),
        cell: ({ row }) => (
          <p
            className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 max-w-md"
            title={row.original.comment}
          >
            {row.original.comment}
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
      tableName="Testimonials"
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
