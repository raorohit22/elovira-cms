/**
 * @file ReceptionistTodayAppointmentsTable.tsx
 * @description Appointments table wiring real Queue Check-In + Appointment status updates.
 * @module features/receptionist-dashboard/components/ReceptionistTodayAppointmentsTable
 */

import React from "react";
import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { apiClient } from "@/lib/api-client";
import { useAppointments } from "@/lib/hooks/use-appointments";
import { useGenerateToken } from "@/lib/hooks/use-queue";
import avatar06 from "@/assets/img/profiles/avatar-06.jpg";

function getStatusBadge(status: string) {
  const s = (status || "").toUpperCase();
  if (s === "CHECKED_IN" || s === "COMPLETED") {
    return { label: s.replace(/_/g, " "), badgeClass: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" };
  }
  if (s === "IN_CONSULTATION") {
    return { label: "In Consultation", badgeClass: "bg-amber-500/10 text-amber-600 border-amber-500/20" };
  }
  return { label: s.replace(/_/g, " ") || "Scheduled", badgeClass: "bg-blue-500/10 text-blue-600 border-blue-500/20" };
}

export const ReceptionistTodayAppointmentsTable: React.FC = () => {
  const qc = useQueryClient();
  const { data: appointments = [], isLoading } = useAppointments();
  const generateToken = useGenerateToken();

  const handleCheckIn = async (row: { id: string; patientId: string; practitionerId: string; patientName?: string }) => {
    try {
      await apiClient.patch(`/clinic/appointments/${row.id}`, { status: "CHECKED_IN" });
      await generateToken.mutateAsync({
        patientId: row.patientId,
        practitionerId: row.practitionerId,
        appointmentId: row.id,
        priority: "NORMAL",
      });
      qc.invalidateQueries({ queryKey: ["appointments"] });
      qc.invalidateQueries({ queryKey: ["clinic", "dashboard", "receptionist"] });
      toast.success(`${row.patientName || "Patient"} checked in to live queue`);
    } catch {
      toast.error("Failed to check patient into queue");
    }
  };

  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs h-full">
      <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <CardTitle className="text-sm font-semibold text-foreground">Today&apos;s Appointments</CardTitle>
        <Button asChild variant="outline" size="sm" className="h-7 text-xs font-medium rounded-xs">
          <Link to="/receptionist-appointments">View All</Link>
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900 border-b text-slate-500">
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
                    <div className="flex items-center justify-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Loading...</div>
                  </td>
                </tr>
              ) : appointments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted-foreground">No appointments scheduled.</td>
                </tr>
              ) : (
                appointments.slice(0, 6).map((row) => {
                  const { label, badgeClass } = getStatusBadge(row.status);
                  const canCheckIn = row.status === "SCHEDULED" || row.status === "CONFIRMED";
                  return (
                    <tr key={row.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <img src={avatar06} alt={row.patientName || "Patient"} className="h-8 w-8 rounded-full object-cover" />
                          <div>
                            <span className="font-semibold block">{row.patientName || "Patient"}</span>
                            <span className="text-[11px] text-muted-foreground">{row.appointmentNumber}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{row.doctorName || "Practitioner"}</td>
                      <td className="px-4 py-3">{new Date(row.startTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</td>
                      <td className="px-4 py-3">
                        <span className={cn("px-2 py-0.5 rounded-xs text-[10px] font-semibold border", badgeClass)}>{label}</span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {canCheckIn ? (
                          <Button onClick={() => handleCheckIn(row)} size="sm" disabled={generateToken.isPending} className="h-7 px-2.5 text-xs bg-primary text-white">
                            Check In
                          </Button>
                        ) : (
                          <Button asChild variant="outline" size="sm" className="h-7 px-2.5 text-xs">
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
