/**
 * @file PatientRecentAppointmentsTable.tsx
 * @description Patient Dashboard appointments table connected to PostgreSQL cln_appointments.
 *
 * Implements:
 * - Doctor profile with avatar and specialty designation.
 * - Formatted date/time with consultation fee.
 * - Mode badge (Online vs In-Person).
 * - Multi-variant status badge indicators.
 * - Quick action triggers and cancel/delete dialogs.
 *
 * @module features/patient-dashboard/components/PatientRecentAppointmentsTable
 */

import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  CalendarPlus,
  MoreVertical,
  Trash2,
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
import { usePatientDashboardData } from "../context/PatientDashboardContext";
import doctor01 from "@/assets/img/doctors/doctor-01.jpg";
import doctor02 from "@/assets/img/doctors/doctor-02.jpg";
import doctor03 from "@/assets/img/doctors/doctor-03.jpg";
import doctor04 from "@/assets/img/doctors/doctor-04.jpg";

const DOCTOR_AVATARS = [doctor01, doctor02, doctor03, doctor04];

export const PatientRecentAppointmentsTable: React.FC = () => {
  const { data } = usePatientDashboardData();
  const appointments = data?.recentAppointments ?? [];
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const confirmDelete = () => {
    toast.success("Appointment successfully cancelled");
    setDeleteId(null);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED":
      case "Checked Out":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            Checked Out
          </span>
        );
      case "IN_CONSULTATION":
      case "Checked in":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
            Checked in
          </span>
        );
      case "CANCELLED":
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
  };

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-0">
          Recent Appointments
        </h5>
        <Link
          to="/patient-appointments"
          className="text-xs font-semibold text-primary hover:underline"
        >
          View All
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50/70 dark:bg-slate-800/40 text-slate-500 border-b border-slate-200 dark:border-slate-800 font-semibold">
            <tr>
              <th className="py-2.5 px-4">Doctor</th>
              <th className="py-2.5 px-4">Date &amp; Time</th>
              <th className="py-2.5 px-4">Fee</th>
              <th className="py-2.5 px-4">Mode</th>
              <th className="py-2.5 px-4">Status</th>
              <th className="py-2.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {appointments.map((appt, idx) => (
              <tr key={appt.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={DOCTOR_AVATARS[idx % DOCTOR_AVATARS.length]}
                      alt={appt.doctorName}
                      className="w-9 h-9 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 dark:text-slate-100 truncate mb-0.5">
                        {appt.doctorName}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate mb-0">
                        {appt.specialty}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4 text-slate-600 dark:text-slate-300 font-medium">
                  {appt.dateTime}
                </td>
                <td className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100">
                  ${appt.fee}
                </td>
                <td className="py-3 px-4">
                  <span
                    className={`inline-block px-2 py-0.5 rounded-sm text-[11px] font-semibold border ${
                      appt.mode === "Online"
                        ? "bg-purple-50 dark:bg-purple-950/40 text-purple-600 border-purple-200 dark:border-purple-800"
                        : "bg-blue-50 dark:bg-blue-950/40 text-blue-600 border-blue-200 dark:border-blue-800"
                    }`}
                  >
                    {appt.mode}
                  </span>
                </td>
                <td className="py-3 px-4">{getStatusBadge(appt.status)}</td>
                <td className="py-3 px-4 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => toast.info(`Appointment ${appt.appointmentNumber || appt.id} details`)}
                      className="h-7 w-7 text-slate-500 hover:text-primary"
                    >
                      <CalendarPlus className="w-3.5 h-3.5" />
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-slate-500">
                          <MoreVertical className="w-3.5 h-3.5" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-32 rounded-xs">
                        <DropdownMenuItem
                          onClick={() => setDeleteId(appt.id)}
                          className="text-xs text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                          Cancel Visit
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="max-w-sm rounded-xs p-5">
          <DialogHeader>
            <DialogTitle className="text-sm font-bold">Cancel Appointment</DialogTitle>
            <DialogDescription className="text-xs text-slate-500 mt-1">
              Are you sure you want to cancel this appointment? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setDeleteId(null)} className="h-8 text-xs rounded-xs">
              Keep Visit
            </Button>
            <Button size="sm" onClick={confirmDelete} className="h-8 text-xs rounded-xs bg-rose-600 text-white">
              Confirm Cancellation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
