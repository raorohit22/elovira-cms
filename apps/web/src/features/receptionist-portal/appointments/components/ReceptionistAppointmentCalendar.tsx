/**
 * @file ReceptionistAppointmentCalendar.tsx
 * @description Clinic calendar schedule wired cleanly to PostgreSQL `/clinic/appointments`.
 *
 * @module features/receptionist-portal/appointments/components/ReceptionistAppointmentCalendar
 */

import React, { useMemo, useState } from "react";
import { Link } from "react-router";
import { ChevronLeft, ChevronRight, List, Plus } from "lucide-react";
import { Card, CardContent, Button } from "@elovira/ui";
import { useAppointments } from "@/lib/hooks/use-appointments";

export const ReceptionistAppointmentCalendar: React.FC = () => {
  const { data: appointmentsData } = useAppointments(1, 200);
  const appointments = useMemo(() => appointmentsData ?? [], [appointmentsData]);
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  const { year, month } = cursor;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = new Date(year, month, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const shiftMonth = (delta: number) => {
    setCursor((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const eventsByDay = useMemo(() => {
    const map = new Map<number, typeof appointments>();
    for (const apt of appointments) {
      const dt = new Date(apt.startTime);
      if (dt.getFullYear() === year && dt.getMonth() === month) {
        const day = dt.getDate();
        const existing = map.get(day) ?? [];
        existing.push(apt);
        map.set(day, existing);
      }
    }
    return map;
  }, [appointments, year, month]);

  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-lg font-bold text-foreground">Appointment Calendar</h1>
          <p className="text-xs text-muted-foreground">Monthly overview of doctor schedules and clinical bookings</p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm" className="h-8 text-xs font-medium rounded-xs">
            <Link to="/receptionist-appointments"><List className="h-3.5 w-3.5 mr-1" /> List View</Link>
          </Button>
          <Button asChild size="sm" className="h-8 text-xs font-semibold rounded-xs bg-primary text-white">
            <Link to="/receptionist-new-appointment"><Plus className="h-3.5 w-3.5 mr-1" /> Book Appointment</Link>
          </Button>
        </div>
      </div>

      <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
        <div className="p-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-foreground">{monthLabel}</h3>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon-xs" onClick={() => shiftMonth(-1)}><ChevronLeft className="h-4 w-4" /></Button>
            <Button variant="outline" size="icon-xs" onClick={() => shiftMonth(1)}><ChevronRight className="h-4 w-4" /></Button>
          </div>
        </div>
        <CardContent className="p-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
            {days.map((day) => {
              const items = eventsByDay.get(day) ?? [];
              return (
                <div key={day} className="min-h-[92px] p-2 border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900">
                  <div className="text-[11px] font-bold text-muted-foreground mb-1">{day}</div>
                  <div className="space-y-1">
                    {items.slice(0, 3).map((evt) => (
                      <div key={evt.id} className="px-1.5 py-1 rounded-xs bg-primary/10 text-primary text-[10px] font-medium truncate">
                        {new Date(evt.startTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · {evt.patientName || "Patient"}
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
