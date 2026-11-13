/**
 * @file UpcomingAppointmentsWidget.tsx
 * @description Upcoming clinical appointments widget with stacked doctor-patient avatars matching index.html.
 *
 * @module components/dashboard/UpcomingAppointmentsWidget
 */

import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Clock, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import avatar26 from "@/assets/img/profiles/avatar-26.jpg";
import doctor05 from "@/assets/img/doctors/doctor-05.jpg";
import user17 from "@/assets/img/users/user-17.jpg";
import doctor10 from "@/assets/img/doctors/doctor-10.jpg";
import user16 from "@/assets/img/users/user-16.jpg";
import doctor09 from "@/assets/img/doctors/doctor-09.jpg";

interface AppointmentItem {
  id: string;
  type: string;
  dateTime: string;
  patientAvatar: string;
  doctorAvatar: string;
  bgClass: string;
  mode: "In Person" | "Online";
}

const INITIAL_APPOINTMENTS: AppointmentItem[] = [
  {
    id: "app-1",
    type: "General Visit",
    dateTime: "Wed, 05 Apr 2025, 06:30 PM",
    patientAvatar: avatar26,
    doctorAvatar: doctor05,
    bgClass: "bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700",
    mode: "In Person",
  },
  {
    id: "app-2",
    type: "General Visit",
    dateTime: "Wed, 05 Apr 2025, 04:10 PM",
    patientAvatar: user17,
    doctorAvatar: doctor10,
    bgClass: "bg-rose-50/70 dark:bg-rose-950/20 border-rose-200/60 dark:border-rose-900/40",
    mode: "Online",
  },
  {
    id: "app-3",
    type: "General Visit",
    dateTime: "Wed, 05 Apr 2025, 10:00 AM",
    patientAvatar: user16,
    doctorAvatar: doctor09,
    bgClass: "bg-sky-50/70 dark:bg-sky-950/20 border-sky-200/60 dark:border-sky-900/40",
    mode: "Online",
  },
];

export const UpcomingAppointmentsWidget: React.FC = () => {
  const [filter, setFilter] = useState<string>("All Type");

  const filteredAppointments = INITIAL_APPOINTMENTS.filter((item) => {
    if (filter === "In Person") return item.mode === "In Person";
    if (filter === "Online") return item.mode === "Online";
    return true;
  });

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col justify-between h-full">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Appointments
        </h5>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-xs rounded-xs border-slate-200 dark:border-slate-700 shadow-xs flex items-center gap-1"
            >
              {filter} <ChevronDown className="w-3 h-3 text-slate-400" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-32 rounded-xs">
            <DropdownMenuItem onClick={() => setFilter("All Type")} className="text-xs cursor-pointer">
              All Type
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setFilter("In Person")} className="text-xs cursor-pointer">
              In Person
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setFilter("Online")} className="text-xs cursor-pointer">
              Online
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Body */}
      <div className="p-4 space-y-3 flex-1">
        {filteredAppointments.map((app) => (
          <div
            key={app.id}
            className={`p-3 rounded-xs border flex items-center justify-between gap-3 ${app.bgClass}`}
          >
            <div>
              <h6 className="text-xs font-bold text-slate-900 dark:text-slate-100 mb-0.5">
                {app.type}
              </h6>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Clock className="w-3 h-3 text-slate-400" />
                {app.dateTime}
              </p>
            </div>

            {/* Stacked Avatars (Patient + Doctor) */}
            <div className="flex -space-x-2 shrink-0">
              <img
                src={app.patientAvatar}
                alt="Patient"
                className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 object-cover"
                title="Patient"
              />
              <img
                src={app.doctorAvatar}
                alt="Doctor"
                className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 object-cover"
                title="Doctor"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Footer CTA */}
      <div className="p-4 pt-0">
        <Link to={"/appointments" as any} className="block">
          <Button
            type="button"
            variant="outline"
            className="w-full h-8 text-xs rounded-xs border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100"
          >
            View All Appointments
          </Button>
        </Link>
      </div>
    </div>
  );
};
