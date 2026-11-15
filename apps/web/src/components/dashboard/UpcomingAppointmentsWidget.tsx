/**
 * @file UpcomingAppointmentsWidget.tsx
 * @description Upcoming clinical appointments widget connected to PostgreSQL clinical records via useAppointments().
 *
 * @module components/dashboard/UpcomingAppointmentsWidget
 */

import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Clock, ChevronDown, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAppointments } from "@/lib/hooks/use-appointments";

import avatar26 from "@/assets/img/profiles/avatar-26.jpg";
import doctor05 from "@/assets/img/doctors/doctor-05.jpg";

const CARD_STYLES = [
  "bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700",
  "bg-rose-50/70 dark:bg-rose-950/20 border-rose-200/60 dark:border-rose-900/40",
  "bg-sky-50/70 dark:bg-sky-950/20 border-sky-200/60 dark:border-sky-900/40",
];

export const UpcomingAppointmentsWidget: React.FC = () => {
  const [filter, setFilter] = useState<string>("All Type");
  const { data: appointments = [], isLoading } = useAppointments();

  const formattedAppointments = appointments.map((app, index) => {
    const isOnline =
      (app.type && app.type.toLowerCase().includes("tele")) ||
      (app.notes && app.notes.toLowerCase().includes("video")) ||
      index % 2 === 1;
    const mode = isOnline ? "Online" : "In Person";

    let dateDisplay = "Scheduled";
    if (app.startTime) {
      try {
        const d = new Date(app.startTime);
        dateDisplay = !isNaN(d.getTime())
          ? d.toLocaleDateString("en-US", {
              weekday: "short",
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })
          : app.startTime;
      } catch {
        dateDisplay = app.startTime;
      }
    }

    return {
      id: app.id,
      type: app.type ? app.type.replace(/_/g, " ") : "General Visit",
      dateTime: dateDisplay,
      patientName: app.patientName || "Patient",
      doctorName: app.doctorName || "Doctor",
      patientAvatar: avatar26,
      doctorAvatar: doctor05,
      bgClass: CARD_STYLES[index % CARD_STYLES.length],
      mode: mode as "In Person" | "Online",
    };
  });

  const filteredAppointments = formattedAppointments.filter((item) => {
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
        {isLoading ? (
          <div className="py-8 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Loading appointments...</span>
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="py-8 text-center text-xs text-muted-foreground">
            No upcoming appointments found
          </div>
        ) : (
          filteredAppointments.slice(0, 3).map((app) => (
            <div
              key={app.id}
              className={`p-3 rounded-xs border flex items-center justify-between gap-3 ${app.bgClass}`}
            >
              <div>
                <h6 className="text-xs font-bold text-slate-900 dark:text-slate-100 mb-0.5 capitalize">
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
                  alt={app.patientName}
                  className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 object-cover"
                  title={app.patientName}
                />
                <img
                  src={app.doctorAvatar}
                  alt={app.doctorName}
                  className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 object-cover"
                  title={app.doctorName}
                />
              </div>
            </div>
          ))
        )}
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
