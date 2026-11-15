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
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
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
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 font-semibold">
              <th className="py-2.5 px-4">Patient</th>
              <th className="py-2.5 px-4">Date & Time</th>
              <th className="py-2.5 px-4">Mode</th>
              <th className="py-2.5 px-4">Status</th>
              <th className="py-2.5 px-4">Consultation Fees</th>
              <th className="py-2.5 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {appointments.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400">
                  No appointments found for this period
                </td>
              </tr>
            ) : (
              appointments.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <td className="py-3 px-4">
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
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {item.dateTime}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {item.mode}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <StatusBadge status={item.status} />
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    ${item.fee}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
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
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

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

function StatusBadge({ status }: { status: AppointmentStatus }) {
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
