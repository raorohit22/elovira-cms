/**
 * @file FaqTableView.tsx
 * @description Enterprise TanStack Data Table for FAQ items matching faq.html.
 *
 * Implements:
 * - Columns: Questions, Answer (line-clamp), Category badge, Actions dropdown
 * - Dropdown actions with side="bottom" sideOffset={4}: Edit and Delete
 * - Standardized design tokens: rounded-xs, shadow-xs, border-slate-200
 *
 * @module features/content/faq/components/FaqTableView
 */

import React, { useMemo, useState } from "react";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
} from "@/components/ui/data-table";
import { MoreVertical, Pencil, Trash2 } from "lucide-react";
import { DataTable, DataTableColumnHeader } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { FaqItem } from "../types/faq";

export interface FaqTableViewProps {
  data: FaqItem[];
  onEdit: (faq: FaqItem) => void;
  onDelete: (faq: FaqItem) => void;
}

export const FaqTableView: React.FC<FaqTableViewProps> = ({
  data,
  onEdit,
  onDelete,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columnHelper = createColumnHelper<typeof stockFeatures, FaqItem>();

  const columns = useMemo(
    () => [
      // 1. Questions
      columnHelper.accessor("question", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Questions" />
        ),
        cell: ({ row }) => (
          <span className="font-semibold text-slate-900 dark:text-white text-xs">
            {row.original.question}
          </span>
        ),
        meta: {
          className: "min-w-[240px] pl-5",
        },
      }),

      // 2. Answer
      columnHelper.accessor("answer", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Answer" />
        ),
        cell: ({ row }) => (
          <p
            className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 max-w-xl"
            title={row.original.answer}
          >
            {row.original.answer}
          </p>
        ),
        meta: {
          className: "min-w-[320px]",
        },
      }),

      // 3. Category
      columnHelper.accessor("category", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Category" />
        ),
        cell: ({ row }) => (
          <span className="inline-flex items-center px-2 py-0.5 rounded-xs text-2xs font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            {row.original.category}
          </span>
        ),
        meta: {
          className: "w-[140px]",
        },
      }),

      // 4. Actions Dropdown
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
      tableName="FAQ"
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
