/**
 * @file AllAppointmentsTable.tsx
 * @description Comprehensive clinical appointments roster table matching index.html.
 *
 * @module components/dashboard/AllAppointmentsTable
 */

import React from "react";
import { Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";

import doctor06 from "@/assets/img/doctors/doctor-06.jpg";
import doctor07 from "@/assets/img/doctors/doctor-07.jpg";
import doctor10 from "@/assets/img/doctors/doctor-10.jpg";
import doctor11 from "@/assets/img/doctors/doctor-11.jpg";
import doctor14 from "@/assets/img/doctors/doctor-14.jpg";

import avatar02 from "@/assets/img/profiles/avatar-02.jpg";
import avatar27 from "@/assets/img/profiles/avatar-27.jpg";
import avatar20 from "@/assets/img/profiles/avatar-20.jpg";
import avatar06 from "@/assets/img/profiles/avatar-06.jpg";
import avatar25 from "@/assets/img/profiles/avatar-25.jpg";

interface AppointmentRow {
  id: string;
  doctorName: string;
  doctorSpecialty: string;
  doctorAvatar: string;
  patientName: string;
  patientPhone: string;
  patientAvatar: string;
  dateTime: string;
  mode: "Online" | "In-Person";
  status: "Confirmed" | "Cancelled" | "Checked Out" | "Schedule";
}

const APPOINTMENTS_DATA: AppointmentRow[] = [
  {
    id: "app-1",
    doctorName: "Dr. John Smith",
    doctorSpecialty: "Neurosurgeon",
    doctorAvatar: doctor06,
    patientName: "Jesus Adams",
    patientPhone: "+1 41254 45214",
    patientAvatar: avatar02,
    dateTime: "28 May 2025 - 11:15 AM",
    mode: "Online",
    status: "Confirmed",
  },
  {
    id: "app-2",
    doctorName: "Dr. Lisa White",
    doctorSpecialty: "Oncologist",
    doctorAvatar: doctor07,
    patientName: "Ezra Belcher",
    patientPhone: "+1 65895 41247",
    patientAvatar: avatar27,
    dateTime: "29 May 2025 - 11:30 AM",
    mode: "In-Person",
    status: "Cancelled",
  },
  {
    id: "app-3",
    doctorName: "Dr. Patricia Brown",
    doctorSpecialty: "Pulmonologist",
    doctorAvatar: doctor10,
    patientName: "Glen Lentz",
    patientPhone: "+1 62458 45845",
    patientAvatar: avatar20,
    dateTime: "30 May 2025 - 09:30 AM",
    mode: "Online",
    status: "Confirmed",
  },
  {
    id: "app-4",
    doctorName: "Dr. Rachel Green",
    doctorSpecialty: "Urologist",
    doctorAvatar: doctor11,
    patientName: "Bernard Griffith",
    patientPhone: "+1 61422 45214",
    patientAvatar: avatar06,
    dateTime: "30 May 2025 - 10:00 AM",
    mode: "Online",
    status: "Checked Out",
  },
  {
    id: "app-5",
    doctorName: "Dr. Michael Smith",
    doctorSpecialty: "Cardiologist",
    doctorAvatar: doctor14,
    patientName: "John Elsass",
    patientPhone: "+1 47851 26371",
    patientAvatar: avatar25,
    dateTime: "30 May 2025 - 11:00 AM",
    mode: "Online",
    status: "Schedule",
  },
];

export const AllAppointmentsTable: React.FC = () => {
  const renderStatusBadge = (status: AppointmentRow["status"]) => {
    switch (status) {
      case "Confirmed":
        return (
          <Badge
            variant="outline"
            className="text-[11px] rounded-xs font-medium border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/30"
          >
            Confirmed
          </Badge>
        );
      case "Cancelled":
        return (
          <Badge
            variant="outline"
            className="text-[11px] rounded-xs font-medium border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/30"
          >
            Cancelled
          </Badge>
        );
      case "Checked Out":
        return (
          <Badge
            variant="outline"
            className="text-[11px] rounded-xs font-medium border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800"
          >
            Checked Out
          </Badge>
        );
      case "Schedule":
      default:
        return (
          <Badge
            variant="outline"
            className="text-[11px] rounded-xs font-medium border-sky-300 dark:border-sky-800 text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/30"
          >
            Schedule
          </Badge>
        );
    }
  };

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          All Appointments
        </h5>
        <Link
          to={"/appointments" as any}
          className="text-xs text-primary hover:underline font-semibold"
        >
          View All
        </Link>
      </div>

      {/* Table Body */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 font-semibold">
              <th className="py-2.5 px-4">Doctor</th>
              <th className="py-2.5 px-4">Patient</th>
              <th className="py-2.5 px-4">Date & Time</th>
              <th className="py-2.5 px-4">Mode</th>
              <th className="py-2.5 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {APPOINTMENTS_DATA.map((row) => (
              <tr
                key={row.id}
                className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
              >
                {/* Doctor */}
                <td className="py-2.5 px-4">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={row.doctorAvatar}
                      alt={row.doctorName}
                      className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                    />
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-slate-100 block">
                        {row.doctorName}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {row.doctorSpecialty}
                      </span>
                    </div>
                  </div>
                </td>

                {/* Patient */}
                <td className="py-2.5 px-4">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={row.patientAvatar}
                      alt={row.patientName}
                      className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                    />
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-slate-100 block">
                        {row.patientName}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {row.patientPhone}
                      </span>
                    </div>
                  </div>
                </td>

                {/* Date & Time */}
                <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300">
                  {row.dateTime}
                </td>

                {/* Mode */}
                <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300">
                  {row.mode}
                </td>

                {/* Status */}
                <td className="py-2.5 px-4">
                  {renderStatusBadge(row.status)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
