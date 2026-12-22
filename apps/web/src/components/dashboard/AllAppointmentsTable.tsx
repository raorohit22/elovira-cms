/**
 * @file AllAppointmentsTable.tsx
 * @description Clinical appointments roster powered by live /clinic/dashboard/admin telemetry.
 * @module components/dashboard/AllAppointmentsTable
 */

import React from "react";
import { Link } from "react-router";
import { Loader2 } from "lucide-react";
import {
  Badge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@elovira/ui";
import { useAdminDashboardTelemetry } from "@/lib/hooks/use-dashboard-stats";
import defaultDocAvatar from "@/assets/img/doctors/doctor-06.jpg";
import defaultPatAvatar from "@/assets/img/profiles/avatar-02.jpg";
import { formatStatusText } from "@/lib/display-labels";

function badgeClassForStatus(status: string): string {
  const s = status.toUpperCase();
  if (s === "COMPLETED") return "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400";
  if (s === "CANCELLED" || s === "NO_SHOW") return "bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400";
  if (s === "CONFIRMED" || s === "CHECKED_IN" || s === "IN_CONSULTATION") return "bg-sky-50 text-sky-600 border-sky-200 dark:bg-sky-950/30 dark:text-sky-400";
  return "bg-indigo-50 text-indigo-600 border-indigo-200 dark:bg-indigo-950/30 dark:text-indigo-400";
}

export const AllAppointmentsTable: React.FC = () => {
  const { data: telemetry, isLoading } = useAdminDashboardTelemetry();
  const rows = telemetry?.allAppointments ?? [];

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">Recent Clinical Appointments</h5>
        <Link to="/receptionist-appointments" className="text-xs text-primary hover:underline font-semibold">
          View All
        </Link>
      </div>

      {isLoading ? (
        <div className="py-10 flex items-center justify-center text-xs text-muted-foreground gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading appointments roster...
        </div>
      ) : rows.length === 0 ? (
        <div className="py-10 text-center text-xs text-muted-foreground">No appointments scheduled yet.</div>
      ) : (
        <Table className="text-xs">
          <TableHeader className="bg-slate-50 dark:bg-slate-800/60 border-b text-slate-600 dark:text-slate-400 font-semibold">
            <TableRow className="hover:bg-transparent">
              <TableHead className="py-3 px-4 h-auto">Practitioner</TableHead>
              <TableHead className="py-3 px-4 h-auto">Patient</TableHead>
              <TableHead className="py-3 px-4 h-auto">Date &amp; Time</TableHead>
              <TableHead className="py-3 px-4 h-auto">Mode</TableHead>
              <TableHead className="py-3 px-4 h-auto text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {rows.map((app) => (
              <TableRow key={app.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                <TableCell className="py-3 px-4">
                  <div className="flex items-center gap-2.5">
                    <img src={defaultDocAvatar} alt={app.doctorName} className="w-8 h-8 rounded-full object-cover" />
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-slate-100">{app.doctorName}</p>
                      <p className="text-[11px] text-slate-500">{app.doctorSpecialty}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="py-3 px-4">
                  <div className="flex items-center gap-2.5">
                    <img src={defaultPatAvatar} alt={app.patientName} className="w-8 h-8 rounded-full object-cover" />
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-slate-100">{app.patientName}</p>
                      <p className="text-[11px] text-slate-500">{app.patientPhone}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="py-3 px-4 whitespace-nowrap">
                  {new Date(app.startTime).toLocaleString("en-US", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </TableCell>
                <TableCell className="py-3 px-4">
                  {app.appointmentType.toUpperCase().includes("TELE") ? "Online" : "In-Person"}
                </TableCell>
                <TableCell className="py-3 px-4 text-right">
                  <Badge variant="outline" className={`rounded-xs text-[11px] px-2 py-0.5 ${badgeClassForStatus(app.status)}`}>
                    {formatStatusText(app.status)}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
};
