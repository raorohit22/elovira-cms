/**
 * Clinic Patients Headless Data Table Component
 *
 * Implements a TanStack Table grid for patient directory management matching `patients.html`:
 * - Row selection checkboxes.
 * - Patient avatar, name, age, gender.
 * - Attending physician profile linkage.
 * - Phone, address, last visit date.
 * - Status indicators for Available and Unavailable.
 * - Actions: appointment scheduling trigger, view profile, edit, and delete.
 * - Consistent `rounded-sm` design tokens throughout.
 *
 * @module features/patients/components/PatientTableView
 */

import React, { useMemo, useState } from "react";
import { withSearch } from "@/router/navigation";
import { Link } from "react-router";
import {
  createColumnHelper,
  stockFeatures,
  type SortingState,
  type ColumnFiltersState,
  DataTable,
  DataTableColumnHeader,
  Avatar,
  AvatarImage,
  AvatarFallback,
  Button,
  Badge,
  Checkbox,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@elovira/ui";
import {
  MoreVertical,
  Edit,
  Trash2,
  Eye,
  CalendarCog,
  Phone,
  MapPin,
} from "lucide-react";
import type { Patient } from "../types/patient";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { usePermissions } from "@/hooks/use-permissions";
import { useModuleTableView } from "@/hooks/useModuleTableView";
import type { DataTableSavedViewItem } from "@elovira/ui/data-table";
import { downloadCSV } from "@elovira/ui/data-table";

const PATIENT_PRESET_VIEWS: DataTableSavedViewItem[] = [
  {
    id: "preset_patients_available",
    name: "Available Patients",
    isPreset: true,
    state: { columnFilters: [{ id: "status", value: "Available" }] },
  },
  {
    id: "preset_patients_unavailable",
    name: "Follow-up / Unavailable",
    isPreset: true,
    state: { columnFilters: [{ id: "status", value: "Unavailable" }] },
  },
];

export interface PatientTableViewProps {
  patients: Patient[];
  onEdit: (patient: Patient) => void;
  onDelete: (patient: Patient) => void;
  onView?: (patient: Patient) => void;
}

/**
 * PatientTableView Component
 *
 * TanStack-powered responsive table for the patient registry.
 */
export const PatientTableView: React.FC<PatientTableViewProps> = ({
  patients,
  onEdit,
  onDelete,
  onView,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const { hasPermission } = usePermissions();
  const tableViewProps = useModuleTableView({
    moduleKey: "clinic.patients",
    presetViews: PATIENT_PRESET_VIEWS,
  });

  const calendarRoute = hasPermission("clinic:doctor-portal:read")
    ? "/doctors-appointments"
    : "/receptionist-appointment-calendar";

  const columnHelper = createColumnHelper<typeof stockFeatures, Patient>();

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

      // Patient Name, Avatar & Demographics
      columnHelper.accessor("name", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Patient" />
        ),
        cell: ({ row }) => {
          const patient = row.original;
          return (
            <div className="flex items-center gap-3">
              <Link
 to={withSearch("/clinic/patients/patient-details", { id: patient.id })}
 
 className="shrink-0"
 >
                <Avatar className="w-8 h-8 rounded-full shrink-0 border border-slate-200 dark:border-slate-700">
                  <AvatarImage
                    src={patient.avatar}
                    alt={patient.name}
                    className="object-cover"
                  />
                  <AvatarFallback className="text-xs font-semibold">
                    {patient.name.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </Link>
              <div className="min-w-0">
                <Link
 to={withSearch("/clinic/patients/patient-details", { id: patient.id })}
 
 className="font-medium text-sm text-slate-900 dark:text-slate-100 hover:text-primary transition-colors block truncate"
 >
                  {patient.name}
                </Link>
                <span className="text-xs text-slate-500 dark:text-slate-400 block truncate">
                  {patient.age}, {patient.gender}
                </span>
              </div>
            </div>
          );
        },
      }),

      // Phone Number
      columnHelper.accessor("phone", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Phone" />
        ),
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 font-medium">
            <Phone className="w-3.5 h-3.5 text-slate-400" />
            <span>{row.original.phone}</span>
          </div>
        ),
      }),

      // Attending Doctor
      columnHelper.accessor((row) => row.doctor.name, {
        id: "doctor",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Doctor" />
        ),
        cell: ({ row }) => {
          const doctor = row.original.doctor;
          return (
            <div className="flex items-center gap-2.5">
              <Link
 to={withSearch("/clinic/doctors/doctor-details", { id: doctor.id })}
 
 className="shrink-0"
 >
                <Avatar className="w-8 h-8 rounded-full shrink-0 border border-slate-200 dark:border-slate-700">
                  <AvatarImage
                    src={doctor.avatar}
                    alt={doctor.name}
                    className="object-cover"
                  />
                  <AvatarFallback className="text-[10px] font-semibold">
                    {doctor.name.replace(/^Dr\.\s*/, "").slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </Link>
              <div className="min-w-0">
                <Link
 to={withSearch("/clinic/doctors/doctor-details", { id: doctor.id })}
 
 className="font-medium text-xs text-slate-900 dark:text-slate-100 hover:text-primary transition-colors block truncate"
 >
                  {doctor.name}
                </Link>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate">
                  {doctor.specialization}
                </span>
              </div>
            </div>
          );
        },
      }),

      // Address
      columnHelper.accessor("address", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Address" />
        ),
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate max-w-[160px]">{row.original.address}</span>
          </div>
        ),
      }),

      // Last Visit Date
      columnHelper.accessor("lastVisit", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Last Visit" />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">
            {row.original.lastVisit}
          </span>
        ),
      }),

      // Status Badge
      columnHelper.accessor("status", {
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => {
          const status = row.original.status;
          const isAvailable = status === "Available";

          return (
            <Badge
              variant="outline"
              className={`text-xs font-medium px-2 py-0.5 rounded-sm border ${
                isAvailable
                  ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
                  : "bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                  isAvailable ? "bg-emerald-500" : "bg-rose-500"
                }`}
              />
              {status}
            </Badge>
          );
        },
      }),

      // Actions Column
      columnHelper.display({
        id: "actions",
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => {
          const patient = row.original;
          return (
            <div className="flex items-center justify-end gap-1.5 pr-2">
              {/* Calendar Appointments Button */}
              <PermissionGate permission="clinic:appointments:read">
                <Link
                  to={calendarRoute}
                  className="w-7 h-7 rounded-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 inline-flex items-center justify-center text-slate-500 hover:text-primary hover:border-primary transition-colors shadow-2xs"
                  title="Calendar Appointments"
                >
                  <CalendarCog className="w-3.5 h-3.5" />
                </Link>
              </PermissionGate>

              {/* Context Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="w-7 h-7 rounded-sm p-0 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    data-title="Actions"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-[140px] rounded-sm shadow-sm"
                >
                  <PermissionGate permission="clinic:patients:write">
                    <DropdownMenuItem
                      className="cursor-pointer text-xs"
                      onClick={() => onEdit(patient)}
                    >
                      <Edit className="w-3.5 h-3.5 mr-2 text-slate-500" />
                      Edit
                    </DropdownMenuItem>
                  </PermissionGate>
                  <DropdownMenuItem
                    className="cursor-pointer text-xs"
                    onClick={() => onView ? onView(patient) : undefined}
                    asChild
                  >
                    <Link
 to={withSearch("/clinic/patients/patient-details", { id: patient.id })}
 
 >
                      <Eye className="w-3.5 h-3.5 mr-2 text-slate-500" />
                      View
                    </Link>
                  </DropdownMenuItem>
                  <PermissionGate permission="clinic:patients:delete">
                    <DropdownMenuItem
                      className="cursor-pointer text-rose-600 focus:text-rose-600 text-xs"
                      onClick={() => onDelete(patient)}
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
    [calendarRoute, columnHelper, onEdit, onDelete, onView]
  );

  return (
    <DataTable
      tableName="Patients"
      columns={columns}
      data={patients}
      sorting={sorting}
      setSorting={setSorting}
      globalFilter={globalFilter}
      setGlobalFilter={setGlobalFilter}
      columnFilters={columnFilters}
      setColumnFilters={setColumnFilters}
      bulkActions={(selected, clearSelection) => (
        <Button
          type="button"
          variant="outline"
          size="xs"
          onClick={() => {
            downloadCSV(
              [
                { id: "name", label: "Patient" },
                { id: "phone", label: "Phone" },
                { id: "lastVisit", label: "Last Visit" },
                { id: "status", label: "Status" },
              ],
              selected as unknown as Record<string, unknown>[],
              "selected-patients.csv"
            );
            clearSelection();
          }}
        >
          Export Selected ({selected.length})
        </Button>
      )}
      renderSubComponent={(row) => {
        const p = row.original;
        return (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <span className="text-muted-foreground block">Patient</span>
              <span className="font-semibold text-foreground">{p.name} ({p.age}, {p.gender})</span>
            </div>
            <div>
              <span className="text-muted-foreground block">Attending Physician</span>
              <span className="font-medium text-foreground">{p.doctor.name} — {p.doctor.specialization}</span>
            </div>
            <div>
              <span className="text-muted-foreground block">Contact &amp; Address</span>
              <span className="text-foreground">{p.phone} · {p.address}</span>
            </div>
            <div className="flex items-center sm:justify-end">
              <Button asChild size="xs" variant="outline">
                <Link to={withSearch("/clinic/patients/patient-details", { id: p.id })}>
                  Open Patient Chart
                </Link>
              </Button>
            </div>
          </div>
        );
      }}
      {...tableViewProps}
    />
  );
};
