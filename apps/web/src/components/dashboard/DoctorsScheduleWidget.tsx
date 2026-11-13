/**
 * @file DoctorsScheduleWidget.tsx
 * @description Doctor roster availability metrics and quick-booking schedule widget matching index.html.
 *
 * @module components/dashboard/DoctorsScheduleWidget
 */

import React from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

import doctor02 from "@/assets/img/doctors/doctor-02.jpg";
import doctor03 from "@/assets/img/doctors/doctor-03.jpg";
import doctor04 from "@/assets/img/doctors/doctor-04.jpg";
import doctor14 from "@/assets/img/doctors/doctor-14.jpg";

interface ScheduleDoctor {
  id: string;
  name: string;
  specialty: string;
  avatar: string;
}

const DOCTORS: ScheduleDoctor[] = [
  {
    id: "doc-1",
    name: "Dr. Sarah Johnson",
    specialty: "Orthopedic Surgeon",
    avatar: doctor02,
  },
  {
    id: "doc-2",
    name: "Dr. Emily Carter",
    specialty: "Pediatrician",
    avatar: doctor03,
  },
  {
    id: "doc-3",
    name: "Dr. David Lee",
    specialty: "Gynecologist",
    avatar: doctor04,
  },
  {
    id: "doc-4",
    name: "Dr. Michael Smith",
    specialty: "Cardiologist",
    avatar: doctor14,
  },
];

export const DoctorsScheduleWidget: React.FC = () => {
  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col justify-between h-full">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Doctors Schedule
        </h5>
        <Link
          to="/clinic/doctors/doctor-schedule"
          className="text-xs text-primary hover:underline font-semibold"
        >
          View All
        </Link>
      </div>

      <div className="p-4 space-y-4 flex-1">
        {/* Metric Counters (Available, Unavailable, Leave) */}
        <div className="grid grid-cols-3 border border-slate-200 dark:border-slate-800 rounded-xs bg-slate-50/50 dark:bg-slate-800/40 p-2 text-center divide-x divide-slate-200 dark:divide-slate-800">
          <div>
            <p className="text-[11px] text-slate-500 mb-0.5">Available</p>
            <h4 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
              48
            </h4>
          </div>
          <div>
            <p className="text-[11px] text-slate-500 mb-0.5">Unavailable</p>
            <h4 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
              28
            </h4>
          </div>
          <div>
            <p className="text-[11px] text-slate-500 mb-0.5">Leave</p>
            <h4 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
              12
            </h4>
          </div>
        </div>

        {/* Doctor List */}
        <div className="space-y-3">
          {DOCTORS.map((doc) => (
            <div
              key={doc.id}
              className="flex items-center justify-between gap-3 p-1.5"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Link to="/clinic/doctors/doctor-details">
                  <img
                    src={doc.avatar}
                    alt={doc.name}
                    className="w-9 h-9 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                  />
                </Link>
                <div className="min-w-0">
                  <h6 className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate hover:text-primary">
                    <Link to="/clinic/doctors/doctor-details">{doc.name}</Link>
                  </h6>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {doc.specialty}
                  </p>
                </div>
              </div>

              <Link to={"/appointments" as any}>
                <Button
                  size="sm"
                  className="h-7 px-2.5 text-[11px] font-semibold rounded-xs bg-primary text-white shadow-xs shrink-0"
                >
                  Book Now
                </Button>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
