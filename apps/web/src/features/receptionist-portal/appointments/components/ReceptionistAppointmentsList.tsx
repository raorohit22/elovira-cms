/**
 * @file ReceptionistAppointmentsList.tsx
 * @description Receptionist Appointments directory matching receptionist-appointments.html.
 *
 * @module features/receptionist-portal/appointments/components/ReceptionistAppointmentsList
 */

import React, { useState, useMemo } from "react";
import { Link } from "@tanstack/react-router";
import {
  Search,
  Download,
  Plus,
  MoreVertical,
  CheckCircle,
  XCircle,
  CalendarDays,
  Loader2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useAppointments } from "@/lib/hooks/use-appointments";
import user01 from "@/assets/img/users/user-01.jpg";
import user02 from "@/assets/img/users/user-02.jpg";
import user03 from "@/assets/img/users/user-03.jpg";
import user04 from "@/assets/img/users/user-04.jpg";
import doctor01 from "@/assets/img/doctors/doctor-01.jpg";
import doctor02 from "@/assets/img/doctors/doctor-02.jpg";
import doctor03 from "@/assets/img/doctors/doctor-03.jpg";

interface AppointmentRecord {
  id: string;
  dateTime: string;
  patientName: string;
  patientPhone: string;
  avatar: string;
  doctorName: string;
  doctorSpecialty: string;
  doctorAvatar: string;
  mode: "In-person" | "Online";
  status: "Checked In" | "Checked Out" | "Scheduled" | "Confirmed" | "Cancelled";
}

const mockAppointments: AppointmentRecord[] = [
  {
    id: "1",
    dateTime: "16 Apr 2025 - 09:30 AM",
    patientName: "Alberto Ripley",
    patientPhone: "+1 56556 54565",
    avatar: user01,
    doctorName: "Dr. Mick Thompson",
    doctorSpecialty: "Cardiologist",
    doctorAvatar: doctor01,
    mode: "In-person",
    status: "Checked Out",
  },
  {
    id: "2",
    dateTime: "15 Apr 2025 - 11:20 AM",
    patientName: "Susan Babin",
    patientPhone: "+1 65658 95654",
    avatar: user02,
    doctorName: "Dr. Sarah Johnson",
    doctorSpecialty: "Orthopedic Surgeon",
    doctorAvatar: doctor02,
    mode: "Online",
    status: "Checked In",
  },
  {
    id: "3",
    dateTime: "02 Apr 2025 - 08:15 AM",
    patientName: "Carol Lam",
    patientPhone: "+1 41245 54132",
    avatar: user03,
    doctorName: "Dr. Emily Carter",
    doctorSpecialty: "General Medicine",
    doctorAvatar: doctor03,
    mode: "In-person",
    status: "Scheduled",
  },
  {
    id: "4",
    dateTime: "28 Mar 2025 - 02:45 PM",
    patientName: "Ezra Belcher",
    patientPhone: "+1 32165 49870",
    avatar: user04,
    doctorName: "Dr. Mick Thompson",
    doctorSpecialty: "Cardiologist",
    doctorAvatar: doctor01,
    mode: "In-person",
    status: "Confirmed",
  },
];

function adaptApiReceptionistAppointment(appt: Record<string, unknown>): AppointmentRecord {
  const dateStr = String(appt.date ?? "");
  const timeStr = String(appt.startTime ?? "");
  const formattedDateTime = dateStr && timeStr ? `${dateStr} - ${timeStr}` : dateStr || "Scheduled";

  const statusMap: Record<string, AppointmentRecord["status"]> = {
    "checked-in": "Checked In",
    completed: "Checked Out",
    scheduled: "Scheduled",
    confirmed: "Confirmed",
    cancelled: "Cancelled",
  };
  const statusRaw = String(appt.status ?? "scheduled").toLowerCase();
  const status = statusMap[statusRaw] ?? "Scheduled";

  const typeRaw = String(appt.type ?? "in-person").toLowerCase();
  const mode = typeRaw.includes("online") ? ("Online" as const) : ("In-person" as const);

  return {
    id: String(appt.id ?? `apt-${Math.random()}`),
    dateTime: formattedDateTime,
    patientName: String(appt.patientName ?? (appt.patientId ? `Patient #${String(appt.patientId).slice(0, 6)}` : "Walk-in Patient")),
    patientPhone: String(appt.patientPhone ?? "+1 555-0100"),
    avatar: user01,
    doctorName: String(appt.doctorName ?? "Dr. Mick Thompson"),
    doctorSpecialty: String(appt.departmentId ?? "General Medicine"),
    doctorAvatar: doctor01,
    mode,
    status,
  };
}

export const ReceptionistAppointmentsList: React.FC = () => {
  const { data: apiData } = useAppointments();
  const [localList, setLocalList] = useState<AppointmentRecord[] | null>(null);

  const appointments = useMemo<AppointmentRecord[]>(() => {
    if (localList !== null) return localList;
    if (Array.isArray(apiData) && apiData.length > 0) {
      return apiData.map((a) => adaptApiReceptionistAppointment(a as unknown as Record<string, unknown>));
    }
    return mockAppointments;
  }, [apiData, localList]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filtered = appointments.filter((a) => {
    const matchesSearch =
      a.patientName.toLowerCase().includes(search.toLowerCase()) ||
      a.doctorName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "All" || a.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleExport = (type: "PDF" | "Excel") => {
    toast.success(`Exporting appointments as ${type}...`);
  };

  const handleStatusChange = (id: string, newStatus: AppointmentRecord["status"]) => {
    setLocalList(
      appointments.map((a) => (a.id === id ? { ...a, status: newStatus } : a))
    );
    toast.success(`Appointment status updated to ${newStatus}`);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-lg font-bold text-foreground">Appointments</h1>
          <p className="text-xs text-muted-foreground">
            Manage upcoming patient consultations and check-in statuses
          </p>
        </div>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs font-medium rounded-xs border-slate-200 dark:border-slate-800 text-foreground"
              >
                <Download className="h-3.5 w-3.5 mr-1" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="text-xs">
              <DropdownMenuItem onClick={() => handleExport("PDF")}>
                Download as PDF
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("Excel")}>
                Download as Excel
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-8 text-xs font-medium rounded-xs border-slate-200 dark:border-slate-800 text-foreground"
          >
            <Link to="/receptionist-appointment-calendar">
              <CalendarDays className="h-3.5 w-3.5 mr-1" />
              Calendar View
            </Link>
          </Button>

          <Button
            asChild
            size="sm"
            className="h-8 text-xs font-semibold rounded-xs bg-primary text-white hover:bg-primary/95"
          >
            <Link to="/receptionist-new-appointment">
              <Plus className="h-3.5 w-3.5 mr-1" />
              New Appointment
            </Link>
          </Button>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patient, doctor..."
            className="pl-8 h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {["All", "Checked In", "Scheduled", "Confirmed", "Checked Out"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={cn(
                "px-2.5 py-1 text-xs rounded-xs font-medium transition-colors border",
                statusFilter === st
                  ? "bg-primary text-white border-primary"
                  : "bg-white dark:bg-slate-900 text-muted-foreground border-slate-200 dark:border-slate-800 hover:text-foreground"
              )}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Date & Time</th>
                  <th className="px-4 py-3 font-semibold">Patient</th>
                  <th className="px-4 py-3 font-semibold">Doctor</th>
                  <th className="px-4 py-3 font-semibold">Mode</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors"
                  >
                    <td className="px-4 py-3 font-medium text-foreground">
                      {item.dateTime}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={item.avatar}
                          alt={item.patientName}
                          className="h-8 w-8 rounded-full object-cover flex-shrink-0"
                        />
                        <div>
                          <span className="font-semibold text-foreground block">
                            {item.patientName}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {item.patientPhone}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <img
                          src={item.doctorAvatar}
                          alt={item.doctorName}
                          className="h-7 w-7 rounded-full object-cover flex-shrink-0"
                        />
                        <div>
                          <span className="font-medium text-foreground block">
                            {item.doctorName}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {item.doctorSpecialty}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground font-medium">
                      {item.mode}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded-xs text-[10px] font-semibold border",
                          item.status === "Checked In"
                            ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
                            : item.status === "Checked Out"
                            ? "bg-blue-500/10 text-blue-600 border-blue-500/20"
                            : item.status === "Confirmed"
                            ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                        )}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon-xs" className="h-7 w-7 p-0">
                            <MoreVertical className="h-3.5 w-3.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="text-xs">
                          {item.status !== "Checked In" && (
                            <DropdownMenuItem
                              onClick={() => handleStatusChange(item.id, "Checked In")}
                              className="cursor-pointer gap-2"
                            >
                              <CheckCircle className="h-3.5 w-3.5 text-emerald-600" />
                              Mark Checked In
                            </DropdownMenuItem>
                          )}
                          {item.status === "Checked In" && (
                            <DropdownMenuItem
                              onClick={() => handleStatusChange(item.id, "Checked Out")}
                              className="cursor-pointer gap-2"
                            >
                              <CheckCircle className="h-3.5 w-3.5 text-blue-600" />
                              Mark Checked Out
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem
                            onClick={() => handleStatusChange(item.id, "Cancelled")}
                            className="cursor-pointer gap-2 text-rose-600 focus:text-rose-600"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Cancel Appointment
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
