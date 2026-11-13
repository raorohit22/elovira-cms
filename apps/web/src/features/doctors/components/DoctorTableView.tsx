/**
 * Doctor Table View Presentation Component
 *
 * Implements data table view matching preclinic theme `doctors-list.html`:
 * - Doctor avatar, clickable name (links to `/doctor-details`), and designation.
 * - Department column with badge/text.
 * - Phone and Email contact columns with mailto/tel shortcuts.
 * - Consultation fee column.
 * - Status indicator badge (Available, Unavailable, On Leave).
 * - Row context menu (Edit, Delete).
 *
 * @module features/doctors/components/DoctorTableView
 */

import React, { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
} from "@/components/ui/data-table";
import { MoreVertical, Edit, Trash2, Mail, Phone } from "lucide-react";
import { DataTable, DataTableColumnHeader } from "@/components/ui/data-table";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Doctor } from "../types/doctor";

export interface DoctorTableViewProps {
  doctors: Doctor[];
  onEdit: (doctor: Doctor) => void;
  onDelete: (doctor: Doctor) => void;
}

/**
 * DoctorTableView Component
 *
 * TanStack-powered responsive table for the doctors directory.
 * Consistent with contacts table styling with `rounded-sm` and `shadow-xs`.
 */
export const DoctorTableView: React.FC<DoctorTableViewProps> = ({
  doctors,
  onEdit,
  onDelete,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const columnHelper = createColumnHelper<typeof stockFeatures, Doctor>();

  const columns = useMemo(
    () => [
      // Selection Checkbox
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

      // Name & Designation column
      columnHelper.accessor("name", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Name & Designation" />
        ),
        cell: ({ row }) => {
          const doctor = row.original;
          return (
            <div className="flex items-center gap-3">
              <Link
                to="/clinic/doctors/doctor-details"
                search={{ id: doctor.id }}
                className="shrink-0"
              >
                <Avatar className="w-10 h-10 rounded-full shrink-0 border border-slate-200 dark:border-slate-700">
                  <AvatarImage
                    src={doctor.avatar}
                    alt={doctor.name}
                    className="object-cover"
                  />
                  <AvatarFallback className="text-xs font-semibold">
                    {doctor.name.replace(/^Dr\.\s*/, "").slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </Link>
              <div className="min-w-0">
                <Link
                  to="/clinic/doctors/doctor-details"
                  search={{ id: doctor.id }}
                  className="font-medium text-sm text-slate-900 dark:text-slate-100 hover:text-primary transition-colors block truncate"
                >
                  {doctor.name}
                </Link>
                <span className="text-xs text-slate-500 dark:text-slate-400 block truncate">
                  {doctor.specialization}
                </span>
              </div>
            </div>
          );
        },
      }),

      // Department column
      columnHelper.accessor("department", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Department" />
        ),
        cell: ({ getValue }) => (
          <span className="text-sm text-slate-700 dark:text-slate-300 font-normal">
            {getValue()}
          </span>
        ),
      }),

      // Phone column
      columnHelper.accessor("phone", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Phone" />
        ),
        cell: ({ getValue }) => (
          <a
            href={`tel:${getValue()}`}
            className="text-sm text-slate-600 dark:text-slate-400 hover:text-primary transition-colors inline-flex items-center gap-1.5"
          >
            <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{getValue()}</span>
          </a>
        ),
      }),

      // Email column
      columnHelper.accessor("email", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Email" />
        ),
        cell: ({ getValue }) => (
          <a
            href={`mailto:${getValue()}`}
            className="text-sm text-slate-600 dark:text-slate-400 hover:text-primary transition-colors inline-flex items-center gap-1.5 truncate max-w-[180px]"
          >
            <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{getValue()}</span>
          </a>
        ),
      }),

      // Consultation Fees column
      columnHelper.accessor("consultationFee", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Fees" />
        ),
        cell: ({ getValue }) => (
          <span className="text-sm font-semibold text-primary">
            ${getValue()}
          </span>
        ),
      }),

      // Status column
      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ getValue }) => {
          const status = getValue();
          const badgeVariants: Record<string, string> = {
            Available:
              "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
            Unavailable:
              "bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800",
            "On Leave":
              "bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800",
          };

          return (
            <Badge
              className={`text-xs font-medium border px-2 py-0.5 rounded-sm ${badgeVariants[status] || badgeVariants["Available"]}`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                  status === "Available"
                    ? "bg-emerald-500"
                    : status === "Unavailable"
                      ? "bg-rose-500"
                      : "bg-amber-500"
                }`}
              />
              {status}
            </Badge>
          );
        },
      }),

      // Row Actions column
      columnHelper.display({
        id: "actions",
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => {
          const doctor = row.original;
          return (
            <div className="text-right pr-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-opacity"
                    data-title="Actions"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[140px] rounded-sm shadow-sm">
                  <DropdownMenuItem
                    className="cursor-pointer text-sm"
                    onClick={() => onEdit(doctor)}
                  >
                    <Edit className="w-4 h-4 mr-2 text-slate-500" />
                    Edit Doctor
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer text-rose-600 focus:text-rose-600 text-sm"
                    onClick={() => onDelete(doctor)}
                  >
                    <Trash2 className="w-4 h-4 mr-2 text-rose-500" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        },
      }),
    ],
    [columnHelper, onEdit, onDelete]
  );

  return (
    <DataTable
      tableName="Doctors"
      columns={columns as any}
      data={doctors}
      sorting={sorting}
      setSorting={setSorting}
      globalFilter={globalFilter}
      setGlobalFilter={setGlobalFilter}
      columnFilters={columnFilters}
      setColumnFilters={setColumnFilters}
    />
  );
};
