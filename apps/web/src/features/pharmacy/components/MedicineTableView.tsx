/**
 * @file MedicineTableView.tsx
 * @description Enterprise TanStack Data Table for the Medicines inventory matching medicines.html.
 *
 * Implements:
 * - Multi-select checkboxes with consistent alignment (w-[50px] pl-5)
 * - Category-specific medicine avatars with distinct color coding
 * - SKU subtitle under medicine name with direct click-to-view navigation
 * - Unit price, stock count, and health status indicators
 * - Standardized row action dropdowns (Edit, View, Delete)
 * - Real-time filtering by category and stock availability status
 *
 * @module features/pharmacy/components/MedicineTableView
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@elovira/ui";
import {
  Pill,
  Droplet,
  Syringe,
  Package,
  Layers,
  MoreVertical,
  Edit,
  Eye,
  Trash2,
} from "lucide-react";
import { PermissionGate } from "@/components/auth/PermissionGate";
import type { Medicine, MedicineCategory } from "../types/medicine";
import { useUrlSearchFilter } from "@/hooks/useUrlSearchFilter";
import { formatCategoryLabel, formatStatusText } from "@/lib/display-labels";

export interface MedicineTableViewProps {
  medicines: Medicine[];
  onView: (medicine: Medicine) => void;
  onEdit: (medicine: Medicine) => void;
  onDelete: (medicine: Medicine) => void;
}

/**
 * Helper to render category-specific colored icon avatars
 */
const renderCategoryAvatar = (category: MedicineCategory) => {
  switch (category) {
    case "Tablet":
      return (
        <span className="w-9 h-9 rounded-sm bg-primary/10 text-primary flex items-center justify-center shrink-0 border border-primary/20">
          <Pill className="w-4 h-4" />
        </span>
      );
    case "Capsule":
      return (
        <span className="w-9 h-9 rounded-sm bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-200 dark:border-emerald-800">
          <Layers className="w-4 h-4" />
        </span>
      );
    case "Syrup":
      return (
        <span className="w-9 h-9 rounded-sm bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0 border border-sky-200 dark:border-sky-800">
          <Droplet className="w-4 h-4" />
        </span>
      );
    case "Injectable":
      return (
        <span className="w-9 h-9 rounded-sm bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 border border-rose-200 dark:border-rose-800">
          <Syringe className="w-4 h-4" />
        </span>
      );
    default:
      return (
        <span className="w-9 h-9 rounded-sm bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0 border border-purple-200 dark:border-purple-800">
          <Package className="w-4 h-4" />
        </span>
      );
  }
};

export const MedicineTableView: React.FC<MedicineTableViewProps> = ({
  medicines,
  onView,
  onEdit,
  onDelete,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useUrlSearchFilter("q");

  const columnHelper = createColumnHelper<typeof stockFeatures, Medicine>();

  const columns = useMemo(
    () => [
      // Checkbox Column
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

      // Medicine Column (Avatar + Name + SKU)
      columnHelper.accessor("name", {
        id: "name",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Medicine" />
        ),
        cell: ({ row }) => {
          const med = row.original;
          return (
            <div className="flex items-center gap-3">
              {renderCategoryAvatar(med.category)}
              <div>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => onView(med)}
                  className="h-auto px-0 py-0 hover:bg-transparent font-medium text-slate-900 dark:text-slate-100 hover:text-primary text-sm text-left justify-start block"
                >
                  {med.name}
                </Button>
                <span className="text-xs text-slate-500 font-mono block">
                  SKU: {med.sku}
                </span>
              </div>
            </div>
          );
        },
        meta: {
          className: "min-w-[220px]",
        },
      }),

      // Category Column
      columnHelper.accessor("category", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Category" />
        ),
        cell: ({ row }) => (
          <span className="text-sm text-slate-700 dark:text-slate-300 font-medium">
            {formatCategoryLabel(row.original.category)}
          </span>
        ),
        meta: {
          className: "w-[120px]",
        },
      }),

      // Manufacturer Column
      columnHelper.accessor("manufacturer", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Manufacturer" />
        ),
        cell: ({ row }) => (
          <span className="text-sm text-slate-600 dark:text-slate-400">
            {row.original.manufacturer}
          </span>
        ),
        meta: {
          className: "min-w-[160px]",
        },
      }),

      // Unit Price Column
      columnHelper.accessor("unitPrice", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Unit Price" />
        ),
        cell: ({ row }) => (
          <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm whitespace-nowrap">
            ${row.original.unitPrice.toFixed(2)}
          </span>
        ),
        meta: {
          className: "w-[110px]",
        },
      }),

      // Stock Column
      columnHelper.accessor("stock", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Stock" />
        ),
        cell: ({ row }) => (
          <span className="font-medium text-slate-800 dark:text-slate-200 text-sm">
            {row.original.stock}
          </span>
        ),
        meta: {
          className: "w-[90px]",
        },
      }),

      // Status Column
      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => {
          const status = row.original.status;
          const lower = String(status || "").toLowerCase();
          let badgeClass =
            "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40";
          if (lower === "low stock" || lower === "low_stock") {
            badgeClass =
              "border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40";
          } else if (lower === "out of stock" || lower === "out_of_stock") {
            badgeClass =
              "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40";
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
          className: "w-[120px]",
        },
      }),

      // Row Actions Dropdown
      columnHelper.display({
        id: "actions",
        enableHiding: false,
        meta: {
          className: "text-right pr-6 w-[70px]",
        },
        cell: ({ row }) => {
          const med = row.original;
          return (
            <div className="flex items-center justify-end">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="w-7 h-7 rounded-sm p-0 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    title="Actions"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-[140px] rounded-sm shadow-sm z-[1100]"
                >
                  <PermissionGate permission="clinic:pharmacy:write">
                    <DropdownMenuItem
                      className="cursor-pointer text-xs"
                      onClick={() => onEdit(med)}
                    >
                      <Edit className="w-3.5 h-3.5 mr-2 text-slate-500" />
                      Edit
                    </DropdownMenuItem>
                  </PermissionGate>
                  <DropdownMenuItem
                    className="cursor-pointer text-xs"
                    onClick={() => onView(med)}
                  >
                    <Eye className="w-3.5 h-3.5 mr-2 text-slate-500" />
                    View
                  </DropdownMenuItem>
                  <PermissionGate permission="clinic:pharmacy:write">
                    <DropdownMenuItem
                      className="cursor-pointer text-rose-600 focus:text-rose-600 text-xs"
                      onClick={() => onDelete(med)}
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-2 text-rose-500" />
                      Delete
                    </DropdownMenuItem>
                  </PermissionGate>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        },
      }),
    ],
    [columnHelper, onView, onEdit, onDelete]
  );

  return (
    <DataTable
      tableName="Medicines"
      columns={columns}
      data={medicines}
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
