/**
 * @file ReceptionistTodayAppointmentsTable.tsx
 * @description Today's appointments table matching receptionist-dashboard.html lines 522-636.
 *
 * @module features/receptionist-dashboard/components/ReceptionistTodayAppointmentsTable
 */

import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import avatar06 from "@/assets/img/profiles/avatar-06.jpg";
import avatar12 from "@/assets/img/profiles/avatar-12.jpg";
import avatar08 from "@/assets/img/profiles/avatar-08.jpg";
import avatar09 from "@/assets/img/profiles/avatar-09.jpg";

interface AppointmentRow {
  id: string;
  patientName: string;
  code: string;
  avatar: string;
  doctorName: string;
  time: string;
  status: "Checked In" | "Waiting" | "Scheduled";
}

const initialRows: AppointmentRow[] = [
  {
    id: "1",
    patientName: "Alberto Ripley",
    code: "#AP455698",
    avatar: avatar06,
    doctorName: "Dr. Michael Smith",
    time: "09:30 AM",
    status: "Checked In",
  },
  {
    id: "2",
    patientName: "Susan Babin",
    code: "#AP455699",
    avatar: avatar12,
    doctorName: "Dr. Sarah Patel",
    time: "10:15 AM",
    status: "Waiting",
  },
  {
    id: "3",
    patientName: "Carol Lam",
    code: "#AP455700",
    avatar: avatar08,
    doctorName: "Dr. Michael Smith",
    time: "11:00 AM",
    status: "Scheduled",
  },
  {
    id: "4",
    patientName: "Diana White",
    code: "#AP455701",
    avatar: avatar09,
    doctorName: "Dr. Michael Smith",
    time: "11:00 AM",
    status: "Checked In",
  },
];

export const ReceptionistTodayAppointmentsTable: React.FC = () => {
  const [appointments, setAppointments] = useState<AppointmentRow[]>(initialRows);

  const handleCheckIn = (id: string, name: string) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: "Checked In" } : a))
    );
    toast.success(`${name} checked in successfully!`);
  };

  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs h-full">
      <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <CardTitle className="text-sm font-semibold text-foreground">
          Today's Appointments
        </CardTitle>
        <Button
          asChild
          variant="outline"
          size="sm"
          className="h-7 text-xs font-medium rounded-xs border-slate-200 dark:border-slate-800 text-foreground"
        >
          <Link to="/receptionist-appointments">View All</Link>
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-semibold">Patient</th>
                <th className="px-4 py-3 font-semibold">Doctor</th>
                <th className="px-4 py-3 font-semibold">Time</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {appointments.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={row.avatar}
                        alt={row.patientName}
                        className="h-8 w-8 rounded-full object-cover flex-shrink-0"
                      />
                      <div>
                        <span className="font-semibold text-foreground block">
                          {row.patientName}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {row.code}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground font-medium">
                    {row.doctorName}
                  </td>
                  <td className="px-4 py-3 text-foreground font-medium">
                    {row.time}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded-xs text-[10px] font-semibold border",
                        row.status === "Checked In"
                          ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                          : row.status === "Waiting"
                          ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
                          : "bg-blue-500/10 text-blue-600 border-blue-500/20"
                      )}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {row.status === "Waiting" ? (
                      <Button
                        onClick={() => handleCheckIn(row.id, row.patientName)}
                        size="sm"
                        className="h-7 px-2.5 text-xs font-semibold rounded-xs bg-primary text-white hover:bg-primary/95"
                      >
                        Check In
                      </Button>
                    ) : (
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="h-7 px-2.5 text-xs font-medium rounded-xs border-slate-200 dark:border-slate-800 text-foreground"
                      >
                        <Link to="/receptionist-appointments">View</Link>
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
};
