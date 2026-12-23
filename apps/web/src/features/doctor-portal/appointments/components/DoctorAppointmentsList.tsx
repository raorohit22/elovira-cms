/**
 * @file DoctorAppointmentsList.tsx
 * @description Doctor Portal Appointments management view wired to PostgreSQL via useDoctorAppointments.
 *
 * Implements:
 * - Search bar with filter popover and Mode dropdown.
 * - Responsive appointments table with patient profile, contact, mode, and status badges.
 * - Interactive status update mutations (Check In, Check Out, Cancel).
 *
 * @module features/doctor-portal/appointments/components/DoctorAppointmentsList
 */

import React, { useState, useMemo } from "react";
import {
  Search,
  ChevronDown,
  MoreVertical,
  CheckCircle,
  XCircle,
  Eye,
} from "lucide-react";
import {
  Button,
  Input,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  toast,
} from "@elovira/ui";
import {
  useDoctorPortalAppointments,
  useUpdateDoctorAppointmentStatus,
  type DoctorAppointmentRecord,
} from "@/lib/hooks/use-doctor-portal";
import { useUrlSearchFilter } from "@/hooks/useUrlSearchFilter";
import { DoctorAppointmentsFilterPopover } from "./DoctorAppointmentsFilterPopover";
import user01 from "@/assets/img/users/user-01.jpg";

export const DoctorAppointmentsList: React.FC = () => {
  const [searchQuery, setSearchQuery] = useUrlSearchFilter("q");
  const [modeFilter, setModeFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [filterOpen, setFilterOpen] = useState(false);

  const { data: appointments = [], isLoading } = useDoctorPortalAppointments(
    undefined,
    statusFilter !== "All" ? statusFilter : undefined,
    searchQuery || undefined
  );
  const updateStatusMutation = useUpdateDoctorAppointmentStatus();

  const filteredAppointments = useMemo(() => {
    return appointments.filter((item) => {
      const matchMode = modeFilter === "All" || item.mode === modeFilter;
      return matchMode;
    });
  }, [appointments, modeFilter]);

  const handleStatusChange = (appointmentId: string, status: string) => {
    updateStatusMutation.mutate(
      { appointmentId, status },
      {
        onSuccess: () => {
          toast.success(`Appointment status updated to ${status}`);
        },
        onError: () => {
          toast.error("Failed to update status");
        },
      }
    );
  };

  return (
    <div className="space-y-4">
      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Search by patient name or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-8 text-xs rounded-xs"
          />
        </div>

        {/* Filter Controls */}
        <div className="flex items-center gap-2">
          {/* Mode Selector */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-1 font-medium bg-white dark:bg-slate-900"
              >
                Mode: {modeFilter} <ChevronDown className="w-3 h-3 text-slate-400" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40 rounded-xs">
              <DropdownMenuItem onClick={() => setModeFilter("All")} className="text-xs cursor-pointer">
                All Modes
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setModeFilter("In-person")} className="text-xs cursor-pointer">
                In-person
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setModeFilter("Online Consultation")} className="text-xs cursor-pointer">
                Online Consultation
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Filter Popover */}
          <DoctorAppointmentsFilterPopover
            open={filterOpen}
            onOpenChange={setFilterOpen}
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            onReset={() => {
              setModeFilter("All");
              setStatusFilter("All");
              setSearchQuery("");
            }}
          />
        </div>
      </div>

      {/* Appointments Table */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
        <Table className="text-xs">
          <TableHeader>
            <TableRow className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 font-semibold hover:bg-slate-50/75">
              <TableHead className="py-2.5 px-4 h-auto">Date &amp; Time</TableHead>
              <TableHead className="py-2.5 px-4 h-auto">Patient</TableHead>
              <TableHead className="py-2.5 px-4 h-auto">Mode</TableHead>
              <TableHead className="py-2.5 px-4 h-auto">Status</TableHead>
              <TableHead className="py-2.5 px-4 h-auto text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="py-8 text-center text-slate-500">
                  Loading appointments from database...
                </TableCell>
              </TableRow>
            ) : filteredAppointments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-8 text-center text-slate-500">
                  No appointments found matching your filter criteria.
                </TableCell>
              </TableRow>
            ) : (
              filteredAppointments.map((item) => (
                <TableRow
                  key={item.id}
                  className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <TableCell className="py-3 px-4 font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap">
                    {item.dateTime}
                  </TableCell>

                  <TableCell className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={item.patientAvatar || user01}
                        alt={item.patientName}
                        className="w-8 h-8 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 dark:text-slate-100 truncate mb-0.5">
                          {item.patientName}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mb-0">
                          {item.patientPhone}
                        </p>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="py-3 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {item.mode}
                  </TableCell>

                  <TableCell className="py-3 px-4 whitespace-nowrap">
                    <AppointmentStatusBadge status={item.status} />
                  </TableCell>

                  <TableCell className="py-3 px-4 text-right whitespace-nowrap">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-7 w-7 rounded-xs border-slate-200 dark:border-slate-700 shadow-xs"
                        >
                          <MoreVertical className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-36 rounded-xs">
                        <DropdownMenuItem
                          onClick={() => toast.info(`Viewing details for ${item.patientName}`)}
                          className="text-xs cursor-pointer"
                        >
                          <Eye className="w-3 h-3 mr-1.5 text-slate-400" />
                          View
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleStatusChange(item.id, "Checked in")}
                          className="text-xs cursor-pointer"
                        >
                          <CheckCircle className="w-3 h-3 mr-1.5 text-emerald-500" />
                          Check In
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleStatusChange(item.id, "Checked Out")}
                          className="text-xs cursor-pointer"
                        >
                          <CheckCircle className="w-3 h-3 mr-1.5 text-sky-500" />
                          Check Out
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleStatusChange(item.id, "Cancelled")}
                          className="text-xs cursor-pointer text-danger focus:text-danger"
                        >
                          <XCircle className="w-3 h-3 mr-1.5" />
                          Cancel
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

function AppointmentStatusBadge({ status }: { status: DoctorAppointmentRecord["status"] }) {
  switch (status) {
    case "Checked Out":
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
          Checked Out
        </span>
      );
    case "Checked in":
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
          Checked in
        </span>
      );
    case "Cancelled":
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800">
          Cancelled
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-800">
          Schedule
        </span>
      );
  }
}
