/**
 * @file DoctorRecentAppointmentsTable.tsx
 * @description Recent patient appointments table for Doctor Dashboard matching doctor-dashboard.html lines 720-928.
 *
 * Implements:
 * - Patient record with avatar, full name, and contact identifier.
 * - Consultation mode indicator (Online vs In-Person).
 * - Multi-variant status badge indicators (Checked Out, Checked in, Cancelled, Schedule).
 * - Action triggers: Quick calendar scheduling, edit offcanvas trigger, delete confirmation dialog.
 *
 * @module features/doctor-dashboard/components/DoctorRecentAppointmentsTable
 */

import React, { useState } from "react";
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
import type { DoctorAppointmentItem, AppointmentStatus } from "../types";

import avatar06 from "@/assets/img/profiles/avatar-06.jpg";
import avatar12 from "@/assets/img/profiles/avatar-12.jpg";
import avatar08 from "@/assets/img/profiles/avatar-08.jpg";
import avatar22 from "@/assets/img/profiles/avatar-22.jpg";
import avatar25 from "@/assets/img/profiles/avatar-25.jpg";

const INITIAL_APPOINTMENTS: DoctorAppointmentItem[] = [
  {
    id: "app-101",
    patientName: "Alberto Ripley",
    patientPhone: "+1 56556 54565",
    patientAvatar: avatar06,
    dateTime: "27 May 2025 - 09:30 AM",
    mode: "Online",
    status: "Checked Out",
    fee: 400,
  },
  {
    id: "app-102",
    patientName: "Susan Babin",
    patientPhone: "+1 65658 95654",
    patientAvatar: avatar12,
    dateTime: "26 May 2025 - 10:15 AM",
    mode: "Online",
    status: "Checked in",
    fee: 370,
  },
  {
    id: "app-103",
    patientName: "Carol Lam",
    patientPhone: "+1 55654 56647",
    patientAvatar: avatar08,
    dateTime: "25 May 2025 - 02:40 PM",
    mode: "In-Person",
    status: "Cancelled",
    fee: 450,
  },
  {
    id: "app-104",
    patientName: "Marsha Noland",
    patientPhone: "+1 65668 54558",
    patientAvatar: avatar22,
    dateTime: "24 May 2025 - 11:30 AM",
    mode: "In-Person",
    status: "Schedule",
    fee: 310,
  },
  {
    id: "app-105",
    patientName: "John Elsass",
    patientPhone: "47851263",
    patientAvatar: avatar25,
    dateTime: "23 May 2025 - 04:10 PM",
    mode: "Online",
    status: "Schedule",
    fee: 400,
  },
];

export const DoctorRecentAppointmentsTable: React.FC = () => {
  const [appointments, setAppointments] =
    useState<DoctorAppointmentItem[]>(INITIAL_APPOINTMENTS);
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
    }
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
            {appointments.map((item) => (
              <tr
                key={item.id}
                className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
              >
                {/* Patient Profile */}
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

                {/* Date & Time */}
                <td className="py-3 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                  {item.dateTime}
                </td>

                {/* Mode */}
                <td className="py-3 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                  {item.mode}
                </td>

                {/* Status */}
                <td className="py-3 px-4 whitespace-nowrap">
                  {getStatusBadge(item.status)}
                </td>

                {/* Consultation Fees */}
                <td className="py-3 px-4 font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  ${item.fee}
                </td>

                {/* Actions */}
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
                      <DropdownMenuContent align="end" className="w-28 rounded-xs">
                        <DropdownMenuItem
                          onClick={() =>
                            toast.info(`Editing appointment for ${item.patientName}`)
                          }
                          className="text-xs cursor-pointer"
                        >
                          <Edit className="w-3 h-3 mr-1.5 text-slate-400" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => setDeleteId(item.id)}
                          className="text-xs cursor-pointer text-danger focus:text-danger"
                        >
                          <Trash2 className="w-3 h-3 mr-1.5" />
                          Delete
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

      {/* Delete Confirmation Dialog */}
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
                Are you sure you want to delete this appointment record?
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
