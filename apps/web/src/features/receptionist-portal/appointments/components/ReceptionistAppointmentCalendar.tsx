/**
 * @file ReceptionistAppointmentCalendar.tsx
 * @description Clinic calendar schedule view matching receptionist-appointment-calendar.html.
 *
 * @module features/receptionist-portal/appointments/components/ReceptionistAppointmentCalendar
 */

import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ChevronLeft,
  ChevronRight,
  List,
  Plus,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CalendarEvent {
  id: string;
  time: string;
  patient: string;
  doctor: string;
  room: string;
  type: "online" | "in-person";
}

const scheduleEvents: Record<number, CalendarEvent[]> = {
  3: [
    { id: "1", time: "09:00 AM", patient: "Alberto Ripley", doctor: "Dr. Thompson", room: "Room 101", type: "in-person" },
    { id: "2", time: "11:30 AM", patient: "Susan Babin", doctor: "Dr. Johnson", room: "Room 104", type: "online" },
  ],
  5: [
    { id: "3", time: "10:00 AM", patient: "Carol Lam", doctor: "Dr. Smith", room: "Room 102", type: "in-person" },
  ],
  10: [
    { id: "4", time: "02:15 PM", patient: "Ezra Belcher", doctor: "Dr. Carter", room: "Room 105", type: "in-person" },
    { id: "5", time: "04:00 PM", patient: "Diana White", doctor: "Dr. Thompson", room: "Room 101", type: "online" },
  ],
  16: [
    { id: "6", time: "09:30 AM", patient: "Emily Clark", doctor: "Dr. Patel", room: "Room 103", type: "in-person" },
    { id: "7", time: "01:00 PM", patient: "John Carter", doctor: "Dr. Lee", room: "Room 106", type: "in-person" },
  ],
};

export const ReceptionistAppointmentCalendar: React.FC = () => {
  const [currentMonth] = useState("April 2025");
  const days = Array.from({ length: 30 }, (_, i) => i + 1);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-lg font-bold text-foreground">Appointment Calendar</h1>
          <p className="text-xs text-muted-foreground">
            Monthly overview of doctor schedules and clinical bookings
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-8 text-xs font-medium rounded-xs border-slate-200 dark:border-slate-800 text-foreground"
          >
            <Link to="/receptionist-appointments">
              <List className="h-3.5 w-3.5 mr-1" />
              List View
            </Link>
          </Button>
          <Button
            asChild
            size="sm"
            className="h-8 text-xs font-semibold rounded-xs bg-primary text-white hover:bg-primary/95"
          >
            <Link to="/receptionist-new-appointment">
              <Plus className="h-3.5 w-3.5 mr-1" />
              Book Appointment
            </Link>
          </Button>
        </div>
      </div>

      {/* Calendar Card */}
      <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
        <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <CardTitle className="text-sm font-semibold text-foreground">
            {currentMonth}
          </CardTitle>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon-xs" className="h-7 w-7">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon-xs" className="h-7 w-7">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-4">
          <div className="grid grid-cols-7 gap-px bg-slate-200 dark:bg-slate-800 rounded-xs overflow-hidden text-xs">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div
                key={day}
                className="bg-slate-50 dark:bg-slate-900 p-2 font-semibold text-center text-muted-foreground"
              >
                {day}
              </div>
            ))}
            {days.map((d) => {
              const events = scheduleEvents[d] || [];
              return (
                <div
                  key={d}
                  className="bg-white dark:bg-slate-900 p-2 min-h-[90px] flex flex-col justify-between hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <span className="font-semibold text-foreground text-[11px]">
                    {d}
                  </span>
                  <div className="space-y-1 my-1">
                    {events.map((ev) => (
                      <div
                        key={ev.id}
                        className={cn(
                          "px-1.5 py-0.5 rounded-xs text-[10px] truncate leading-tight font-medium border",
                          ev.type === "online"
                            ? "bg-blue-500/10 text-blue-600 border-blue-500/20"
                            : "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                        )}
                        title={`${ev.time} - ${ev.patient} (${ev.doctor})`}
                      >
                        {ev.time}: {ev.patient}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
