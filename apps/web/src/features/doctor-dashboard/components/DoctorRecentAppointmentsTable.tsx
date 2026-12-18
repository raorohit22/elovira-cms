/**
 * @file DoctorRecentAppointmentsTable.tsx
 * @description Recent patient appointments table for Doctor Dashboard wired to live PostgreSQL encounters.
 *
 * Implements:
 * - Real patient records with avatar, name, and contact identifier.
 * - Consultation mode indicator (Online vs In-Person).
 * - Multi-variant status badge indicators (Checked Out, Checked in, Cancelled, Schedule).
 * - Action triggers: Quick calendar scheduling, status update trigger, delete/cancel confirmation dialog.
 *
 * @module features/doctor-dashboard/components/DoctorRecentAppointmentsTable
 */

import React, { useState } from "react";
import {
  ChevronDown,
  CalendarPlus,
  MoreVertical,
  CheckCircle,
  XCircle,
} from "lucide-react";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  toast,
} from "@elovira/ui";
import type { DoctorAppointmentItem, AppointmentStatus } from "../types";
import {
  useDoctorDashboard,
  useUpdateDoctorAppointmentStatus,
  type DoctorDashboardData,
} from "@/lib/hooks/use-doctor-portal";
import avatar06 from "@/assets/img/profiles/avatar-06.jpg";

interface DoctorRecentAppointmentsTableProps {
  appointments?: DoctorDashboardData["recentAppointments"];
}

export const DoctorRecentAppointmentsTable: React.FC<DoctorRecentAppointmentsTableProps> = ({
  appointments: propAppointments,
}) => {
  const [period, setPeriod] = useState<string>("Weekly");
  const [cancelId, setCancelId] = useState<string | null>(null);

  const { data: dashboardData } = useDoctorDashboard();
  const updateStatusMutation = useUpdateDoctorAppointmentStatus();

  const appointments: DoctorAppointmentItem[] = (
    propAppointments ?? dashboardData?.recentAppointments ?? []
  ).map((a) => ({
    id: a.id,
    patientName: a.patientName,
    patientPhone: a.patientPhone,
    patientAvatar: a.patientAvatar || avatar06,
    dateTime: a.dateTime,
    mode: a.mode,
    status: a.status,
    fee: a.fee,
  }));

  const handleUpdateStatus = (id: string, status: AppointmentStatus) => {
    updateStatusMutation.mutate(
      { appointmentId: id, status },
      {
        onSuccess: () => {
          toast.success(`Appointment status updated to ${status}`);
        },
        onError: () => {
          toast.error("Failed to update appointment status");
        },
      }
    );
  };

  const confirmCancel = () => {
    if (!cancelId) return;
    handleUpdateStatus(cancelId, "Cancelled");
    setCancelId(null);
  };

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Recent Appointments
        </h5>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-xs rounded-xs border-slate-200 dark:border-slate-700 shadow-xs flex items-center gap-1 font-medium bg-transparent text-slate-700 dark:text-slate-200"
            >
              {period} <ChevronDown className="w-3 h-3 text-slate-400" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-28 rounded-xs">
            {["Weekly", "Monthly", "Yearly"].map((p) => (
              <DropdownMenuItem
                key={p}
                onClick={() => setPeriod(p)}
                className="text-xs cursor-pointer"
              >
                {p}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Table */}
      <Table className="text-xs">
        <TableHeader>
          <TableRow className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 font-semibold hover:bg-slate-50/75">
            <TableHead className="py-2.5 px-4 h-auto">Patient</TableHead>
            <TableHead className="py-2.5 px-4 h-auto">Date &amp; Time</TableHead>
            <TableHead className="py-2.5 px-4 h-auto">Mode</TableHead>
            <TableHead className="py-2.5 px-4 h-auto">Status</TableHead>
            <TableHead className="py-2.5 px-4 h-auto">Consultation Fees</TableHead>
            <TableHead className="py-2.5 px-4 h-auto text-right">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
          {appointments.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="py-8 text-center text-slate-400">
                No appointments found for this period
              </TableCell>
            </TableRow>
          ) : (
            appointments.map((item) => (
              <TableRow
                key={item.id}
                className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
              >
                <TableCell className="py-3 px-4">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={item.patientAvatar}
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
                  {item.dateTime}
                </TableCell>
                <TableCell className="py-3 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                  {item.mode}
                </TableCell>
                <TableCell className="py-3 px-4 whitespace-nowrap">
                  <StatusBadge
                    status={item.status}
                    showDot={false}
                    className="rounded-sm px-2 py-0.5 text-[11px] font-semibold"
                  />
                </TableCell>
                <TableCell className="py-3 px-4 font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  ${item.fee}
                </TableCell>
                <TableCell className="py-3 px-4 text-right whitespace-nowrap">
                  <div className="flex items-center justify-end gap-1.5">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7 rounded-xs border-slate-200 dark:border-slate-700 shadow-xs"
                      onClick={() =>
                        toast.info(`Scheduling follow-up for ${item.patientName}`)
                      }
                      title="Add follow-up schedule"
                    >
                      <CalendarPlus className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
                    </Button>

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
                          onClick={() => handleUpdateStatus(item.id, "Checked in")}
                          className="text-xs cursor-pointer"
                        >
                          <CheckCircle className="w-3 h-3 mr-1.5 text-emerald-500" />
                          Check In
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleUpdateStatus(item.id, "Checked Out")}
                          className="text-xs cursor-pointer"
                        >
                          <CheckCircle className="w-3 h-3 mr-1.5 text-sky-500" />
                          Check Out
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => setCancelId(item.id)}
                          className="text-xs cursor-pointer text-danger focus:text-danger"
                        >
                          <XCircle className="w-3 h-3 mr-1.5" />
                          Cancel
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      {/* Cancel Confirmation Dialog */}
      <Dialog open={!!cancelId} onOpenChange={() => setCancelId(null)}>
        <DialogContent className="max-w-sm rounded-xs text-center p-6">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-950/40 text-danger flex items-center justify-center mb-3">
              <XCircle className="w-6 h-6" />
            </div>
            <DialogHeader className="text-center">
              <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
                Cancel Appointment
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Are you sure you want to cancel this appointment?
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="flex items-center justify-center gap-2 mt-5 w-full sm:justify-center">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCancelId(null)}
                className="h-8 text-xs rounded-xs"
              >
                Keep
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={confirmCancel}
                className="h-8 text-xs rounded-xs"
              >
                Yes, Cancel
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
