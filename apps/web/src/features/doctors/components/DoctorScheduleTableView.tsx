/**
 * Doctor Schedule Weekly Table Component
 *
 * Implements schedule matrix table matching preclinic `doctor-schedule.html`:
 * - Doctor profile column with avatar, name, designation.
 * - Department column.
 * - Telephone column.
 * - Circular day-of-week active toggle pills (M, T, W, T, F, S, S).
 * - Action menu per row.
 * - Fully accessible and responsive.
 *
 * @module features/doctors/components/DoctorScheduleTableView
 */

import React, { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
} from "@/components/ui/data-table";
import { MoreVertical, Edit, Trash2, Phone } from "lucide-react";
import { DataTable, DataTableColumnHeader } from "@/components/ui/data-table";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Doctor } from "../types/doctor";

export interface DoctorScheduleTableViewProps {
  doctors: Doctor[];
  onEdit: (doctor: Doctor) => void;
  onDelete: (doctor: Doctor) => void;
}

const WEEK_DAYS = ["M", "T", "W", "T", "F", "S", "S"] as const;

/**
 * DoctorScheduleTableView Component
 *
 * Renders weekly scheduling view with circular day indicators.
 */
export const DoctorScheduleTableView: React.FC<DoctorScheduleTableViewProps> = ({
  doctors,
  onEdit,
  onDelete,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  // Store active days mapping per doctor id (defaulting first 5 days active)
  const [activeDaysMap, setActiveDaysMap] = useState<Record<string, boolean[]>>(() => {
    const initial: Record<string, boolean[]> = {};
    doctors.forEach((doc, idx) => {
      // Vary schedule slightly per doctor
      if (idx % 3 === 0) {
        initial[doc.id] = [true, true, true, true, true, false, false];
      } else if (idx % 3 === 1) {
        initial[doc.id] = [true, false, true, false, true, true, false];
      } else {
        initial[doc.id] = [false, true, true, true, true, true, false];
      }
    });
    return initial;
  });

  const toggleDay = (doctorId: string, dayIndex: number) => {
    setActiveDaysMap((prev) => {
      const current = prev[doctorId] || [true, true, true, true, true, false, false];
      const next = [...current];
      next[dayIndex] = !next[dayIndex];
      return { ...prev, [doctorId]: next };
    });
  };

  const columnHelper = createColumnHelper<typeof stockFeatures, Doctor>();

  const columns = useMemo(
    () => [
      // Doctor Column
      columnHelper.accessor("name", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Doctor" />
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

      // Department Column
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

      // Phone Column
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

      // Availability Days Column (M T W T F S S)
      columnHelper.display({
        id: "availability",
        header: () => (
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Availability
          </span>
        ),
        cell: ({ row }) => {
          const doctorId = row.original.id;
          const days = activeDaysMap[doctorId] || [true, true, true, true, true, false, false];

          return (
            <div className="flex items-center gap-1.5 flex-wrap">
              {WEEK_DAYS.map((dayChar, dayIdx) => {
                const isActive = days[dayIdx];
                return (
                  <button
                    key={dayIdx}
                    type="button"
                    onClick={() => toggleDay(doctorId, dayIdx)}
                    title={`${isActive ? "Available" : "Unavailable"} on ${
                      ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][dayIdx]
                    }`}
                    className={`w-7 h-7 rounded-full text-xs font-semibold flex items-center justify-center transition-all cursor-pointer border ${
                      isActive
                        ? "bg-primary text-white border-primary shadow-xs"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700"
                    }`}
                  >
                    {dayChar}
                  </button>
                );
              })}
            </div>
          );
        },
      }),

      // Row Actions Column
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
    [activeDaysMap, columnHelper, onEdit, onDelete]
  );

  return (
    <DataTable
      tableName="Doctor Schedule"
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
