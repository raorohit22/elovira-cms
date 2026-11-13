/**
 * @file PatientRecentAppointmentsTable.tsx
 * @description Patient Dashboard appointments table matching patient-dashboard.html lines 1024-1230.
 *
 * Implements:
 * - Doctor profile with avatar and specialty designation.
 * - Formatted date/time with consultation fee.
 * - Mode badge (Online vs In-Person).
 * - Multi-variant status badge indicators (Checked Out, Checked in, Cancelled, Schedule).
 * - Action triggers: quick calendar icon, edit offcanvas trigger, delete confirmation dialog.
 *
 * @module features/patient-dashboard/components/PatientRecentAppointmentsTable
 */

import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ChevronDown,
  CalendarPlus,
  MoreVertical,
  Edit,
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
import type { PatientAppointmentRecord, AppointmentStatus } from "../types";
import doctor01 from "@/assets/img/doctors/doctor-01.jpg";
import doctor09 from "@/assets/img/doctors/doctor-09.jpg";
import doctor03 from "@/assets/img/doctors/doctor-03.jpg";
import doctor04 from "@/assets/img/doctors/doctor-04.jpg";
import doctor05 from "@/assets/img/doctors/doctor-05.jpg";

const INITIAL_APPOINTMENTS: PatientAppointmentRecord[] = [
  {
    id: "app-1",
    doctorName: "Dr. Mick Thompson",
    doctorSpecialty: "Cardiologist",
    doctorAvatar: doctor01,
    dateTime: "27 May 2025 - 09:30 AM",
    fee: 400,
    mode: "Online",
    status: "Checked Out",
  },
  {
    id: "app-2",
    doctorName: "Dr. Sarah Johnson",
    doctorSpecialty: "Orthopedic Surgeon",
    doctorAvatar: doctor09,
    dateTime: "26 May 2025 - 10:15 AM",
    fee: 370,
    mode: "Online",
    status: "Checked in",
  },
  {
    id: "app-3",
    doctorName: "Dr. Emily Carter",
    doctorSpecialty: "Pediatrician",
    doctorAvatar: doctor03,
    dateTime: "25 May 2025 - 02:40 PM",
    fee: 450,
    mode: "In-Person",
    status: "Cancelled",
  },
  {
    id: "app-4",
    doctorName: "Dr. David Lee",
    doctorSpecialty: "Gynecologist",
    doctorAvatar: doctor04,
    dateTime: "24 May 2025 - 11:30 AM",
    fee: 310,
    mode: "In-Person",
    status: "Schedule",
  },
  {
    id: "app-5",
    doctorName: "Dr. Anna Kim",
    doctorSpecialty: "Psychiatrist",
    doctorAvatar: doctor05,
    dateTime: "23 May 2025 - 04:10 PM",
    fee: 400,
    mode: "Online",
    status: "Schedule",
  },
];

export const PatientRecentAppointmentsTable: React.FC = () => {
  const [appointments, setAppointments] = useState<PatientAppointmentRecord[]>(INITIAL_APPOINTMENTS);
  const [period, setPeriod] = useState<string>("Weekly");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const confirmDelete = () => {
    if (!deleteId) return;
    setAppointments((prev) => prev.filter((item) => item.id !== deleteId));
    toast.success("Appointment successfully deleted");
    setDeleteId(null);
  };

  const getStatusBadge = (status: AppointmentStatus) => {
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
      case "Schedule":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-800">
            Schedule
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-0">
          Recent Appointments
        </h5>
        <div className="flex items-center gap-2">
          <Link
            to="/patient-appointments"
            className="text-xs font-semibold text-primary hover:underline mr-1"
          >
            View All
          </Link>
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
              <DropdownMenuItem
                onClick={() => setPeriod("Weekly")}
                className="text-xs cursor-pointer"
              >
                Weekly
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setPeriod("Monthly")}
                className="text-xs cursor-pointer"
              >
                Monthly
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setPeriod("Yearly")}
                className="text-xs cursor-pointer"
              >
                Yearly
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="p-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border border-slate-200 dark:border-slate-800 rounded-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-2.5 px-3">Name &amp; Designation</th>
                <th className="py-2.5 px-3">Date &amp; Time</th>
                <th className="py-2.5 px-3">Consultation Fees</th>
                <th className="py-2.5 px-3">Mode</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {appointments.map((app) => (
                <tr key={app.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                  <td className="py-2.5 px-3">
                    <div className="flex items-center">
                      <img
                        src={app.doctorAvatar}
                        alt={app.doctorName}
                        className="w-9 h-9 rounded-full object-cover shrink-0 mr-2.5 border border-slate-200 dark:border-slate-700"
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 dark:text-slate-100 truncate mb-0">
                          {app.doctorName}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mb-0">
                          {app.doctorSpecialty}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-2.5 px-3 font-medium text-slate-700 dark:text-slate-300">
                    {app.dateTime}
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-slate-100">
                    ${app.fee}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                    {app.mode}
                  </td>
                  <td className="py-2.5 px-3">
                    {getStatusBadge(app.status)}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => toast.info(`Scheduling reminder for ${app.doctorName}`)}
                        className="h-7 w-7 rounded-xs border-slate-200 dark:border-slate-700 shadow-xs text-slate-600 dark:text-slate-300"
                        title="Add to Calendar"
                      >
                        <CalendarPlus className="w-3.5 h-3.5" />
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7 rounded-xs border-slate-200 dark:border-slate-700 shadow-xs text-slate-600 dark:text-slate-300"
                          >
                            <MoreVertical className="w-3.5 h-3.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-32 rounded-xs">
                          <DropdownMenuItem
                            onClick={() => toast.info(`Editing appointment with ${app.doctorName}`)}
                            className="text-xs cursor-pointer"
                          >
                            <Edit className="w-3.5 h-3.5 mr-2" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => setDeleteId(app.id)}
                            className="text-xs text-rose-600 dark:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete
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
      </div>

      {/* Delete Confirmation Modal */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="max-w-sm rounded-xs text-center p-6">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-950/40 text-danger flex items-center justify-center mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <DialogHeader className="text-center">
              <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
                Delete Confirmation
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Are you sure you want to delete this appointment?
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="flex items-center justify-center gap-2 mt-5 w-full sm:justify-center">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDeleteId(null)}
                className="h-8 text-xs rounded-xs"
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={confirmDelete}
                className="h-8 text-xs rounded-xs"
              >
                Yes, Delete
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
