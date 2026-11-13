/**
 * @file TopPatientsWidget.tsx
 * @description Top clinical patients roster by appointment frequency and total spend matching index.html.
 *
 * @module components/dashboard/TopPatientsWidget
 */

import React from "react";
import { Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";

import avatar02 from "@/assets/img/profiles/avatar-02.jpg";
import avatar27 from "@/assets/img/profiles/avatar-27.jpg";
import avatar20 from "@/assets/img/profiles/avatar-20.jpg";
import avatar06 from "@/assets/img/profiles/avatar-06.jpg";
import avatar25 from "@/assets/img/profiles/avatar-25.jpg";

interface PatientEntry {
  id: string;
  name: string;
  totalPaid: string;
  appointmentsCount: string;
  avatar: string;
}

const TOP_PATIENTS: PatientEntry[] = [
  {
    id: "pat-1",
    name: "Jesus Adams",
    totalPaid: "Total Paid : $6589",
    appointmentsCount: "80 Appointments",
    avatar: avatar02,
  },
  {
    id: "pat-2",
    name: "Ezra Belcher",
    totalPaid: "Total Paid : $5632",
    appointmentsCount: "60 Appointments",
    avatar: avatar27,
  },
  {
    id: "pat-3",
    name: "Glen Lentz",
    totalPaid: "Total Paid : $4125",
    appointmentsCount: "40 Appointments",
    avatar: avatar20,
  },
  {
    id: "pat-4",
    name: "Bernard Griffith",
    totalPaid: "Total Paid : $3140",
    appointmentsCount: "25 Appointments",
    avatar: avatar06,
  },
  {
    id: "pat-5",
    name: "John Elsass",
    totalPaid: "Total Paid : $2654",
    appointmentsCount: "25 Appointments",
    avatar: avatar25,
  },
];

export const TopPatientsWidget: React.FC = () => {
  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col justify-between h-full">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Top 5 Patients
        </h5>
        <Link
          to="/clinic/patients"
          className="text-xs text-primary hover:underline font-semibold"
        >
          View All
        </Link>
      </div>

      {/* Body */}
      <div className="p-4 space-y-3 flex-1 divide-y divide-slate-100 dark:divide-slate-800/60">
        {TOP_PATIENTS.map((patient, index) => (
          <div
            key={patient.id}
            className={`flex items-center justify-between gap-3 ${
              index > 0 ? "pt-3" : ""
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Link to="/clinic/patients/patient-details">
                <img
                  src={patient.avatar}
                  alt={patient.name}
                  className="w-9 h-9 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                />
              </Link>
              <div className="min-w-0">
                <h6 className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate hover:text-primary">
                  <Link to="/clinic/patients/patient-details">{patient.name}</Link>
                </h6>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {patient.totalPaid}
                </p>
              </div>
            </div>

            <Badge
              variant="outline"
              className="text-[11px] rounded-xs font-medium border-primary/40 text-primary bg-primary/5 px-2 py-0.5 shrink-0"
            >
              {patient.appointmentsCount}
            </Badge>
          </div>
        ))}
      </div>
    </div>
  );
};
