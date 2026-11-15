/**
 * @file ReceptionistTodayAppointmentsTable.tsx
 * @description Today's appointments table connected to PostgreSQL clinical records via useAppointments().
 *
 * @module features/receptionist-dashboard/components/ReceptionistTodayAppointmentsTable
 */

import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useAppointments } from "@/lib/hooks/use-appointments";
import avatar06 from "@/assets/img/profiles/avatar-06.jpg";

/**
 * Normalizes status string to display badge styling
 */
function getStatusBadge(status: string) {
  const s = (status || "").toUpperCase();
  if (s === "CHECKED_IN" || s === "CHECKED IN") {
    return {
      label: "Checked In",
      badgeClass: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
    };
  }
  if (s === "WAITING" || s === "IN_PROGRESS" || s === "IN-PROGRESS") {
    return {
      label: "Waiting",
      badgeClass: "bg-amber-500/10 text-amber-600 border-amber-500/20",
    };
  }
  return {
    label: "Scheduled",
    badgeClass: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  };
}

export const ReceptionistTodayAppointmentsTable: React.FC = () => {
  const { data: appointments = [], isLoading } = useAppointments();
  const [checkedInIds, setCheckedInIds] = useState<Set<string>>(new Set());

  const handleCheckIn = (id: string, name: string) => {
    setCheckedInIds((prev) => new Set(prev).add(id));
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
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted-foreground">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Loading scheduled appointments...</span>
                    </div>
                  </td>
                </tr>
              ) : appointments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted-foreground">
                    No appointments scheduled for today
                  </td>
                </tr>
              ) : (
                appointments.slice(0, 6).map((row) => {
                  const isCheckedIn = checkedInIds.has(row.id);
                  const effectiveStatus = isCheckedIn ? "CHECKED_IN" : row.status;
                  const { label, badgeClass } = getStatusBadge(effectiveStatus);
                  const patientName = row.patientName || "Patient";
                  const doctorName = row.doctorName || "Doctor";
                  const timeDisplay = row.startTime
                    ? (row.startTime.includes("T")
                        ? new Date(row.startTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                        : row.startTime)
                    : "09:00 AM";

                  return (
                    <tr
                      key={row.id}
                      className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={avatar06}
                            alt={patientName}
                            className="h-8 w-8 rounded-full object-cover flex-shrink-0"
                          />
                          <div>
                            <span className="font-semibold text-foreground block">
                              {patientName}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                              {row.id.startsWith("apt_") ? `#${row.id.slice(0, 8).toUpperCase()}` : row.id}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground font-medium">
                        {doctorName}
                      </td>
                      <td className="px-4 py-3 text-foreground font-medium">
                        {timeDisplay}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "px-2 py-0.5 rounded-xs text-[10px] font-semibold border",
                            badgeClass
                          )}
                        >
                          {label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {label !== "Checked In" ? (
                          <Button
                            onClick={() => handleCheckIn(row.id, patientName)}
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
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
};
