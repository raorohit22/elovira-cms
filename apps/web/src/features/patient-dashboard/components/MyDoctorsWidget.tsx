/**
 * @file MyDoctorsWidget.tsx
 * @description Patient Dashboard widget showing personal doctor directory matching patient-dashboard.html lines 554-624.
 *
 * @module features/patient-dashboard/components/MyDoctorsWidget
 */

import React from "react";
import { Link } from "@tanstack/react-router";
import type { PatientDoctorItem } from "../types";
import doctor01 from "@/assets/img/doctors/doctor-01.jpg";
import doctor02 from "@/assets/img/doctors/doctor-02.jpg";
import doctor03 from "@/assets/img/doctors/doctor-03.jpg";
import doctor04 from "@/assets/img/doctors/doctor-04.jpg";
import doctor05 from "@/assets/img/doctors/doctor-05.jpg";

const MY_DOCTORS: PatientDoctorItem[] = [
  {
    id: "doc-1",
    name: "Dr. Mick Thompson",
    specialty: "Cardiologist",
    avatar: doctor01,
    bookingsCount: 20,
  },
  {
    id: "doc-2",
    name: "Dr. Sarah Johnson",
    specialty: "Orthopedic Surgeon",
    avatar: doctor02,
    bookingsCount: 15,
  },
  {
    id: "doc-3",
    name: "Dr. Emily Carter",
    specialty: "Pediatrician",
    avatar: doctor03,
    bookingsCount: 12,
  },
  {
    id: "doc-4",
    name: "Dr. David Lee",
    specialty: "Gynecologist",
    avatar: doctor04,
    bookingsCount: 8,
  },
  {
    id: "doc-5",
    name: "Dr. Anna Kim",
    specialty: "Psychiatrist",
    avatar: doctor05,
    bookingsCount: 6,
  },
];

export const MyDoctorsWidget: React.FC = () => {
  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col h-full">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-0">
          My Doctors
        </h5>
        <Link
          to="/patient-doctors"
          className="text-xs font-semibold text-primary hover:underline"
        >
          View All
        </Link>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        {MY_DOCTORS.map((doc) => (
          <div
            key={doc.id}
            className="flex items-center justify-between gap-2"
          >
            <div className="flex items-center min-w-0">
              <img
                src={doc.avatar}
                alt={doc.name}
                className="w-10 h-10 rounded-full object-cover shrink-0 mr-2.5 border border-slate-200 dark:border-slate-700"
              />
              <div className="min-w-0">
                <Link
                  to="/patient-doctors"
                  className="text-xs font-semibold text-slate-900 dark:text-slate-100 hover:text-primary truncate block"
                >
                  {doc.name}
                </Link>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mb-0">
                  {doc.specialty}
                </p>
              </div>
            </div>

            <span className="shrink-0 px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800">
              {String(doc.bookingsCount).padStart(2, "0")} Bookings
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
