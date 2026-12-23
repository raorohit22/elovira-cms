/**
 * @file ReceptionistAppointmentsList.tsx
 * @description Receptionist Appointments directory wired cleanly to PostgreSQL `/clinic/appointments`.
 *
 * @module features/receptionist-portal/appointments/components/ReceptionistAppointmentsList
 */

import React, { useMemo, useState } from "react";
import { Link } from "react-router";
import { Search, Plus, MoreVertical, CheckCircle, XCircle, CalendarDays } from "lucide-react";
import {
  Card,
  CardContent,
  Button,
  Input,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  toast,
} from "@elovira/ui";
import { formatMachineLabel, formatStatusText } from "@/lib/display-labels";
import { useUrlSearchFilter } from "@/hooks/useUrlSearchFilter";
import {
  useAppointments,
  useCancelAppointment,
  useUpdateAppointmentById,
} from "@/lib/hooks/use-appointments";

export const ReceptionistAppointmentsList: React.FC = () => {
  const { data: appointments = [], isLoading } = useAppointments(1, 100);
  const updateAppt = useUpdateAppointmentById();
  const cancelAppt = useCancelAppointment();

  const [search, setSearch] = useUrlSearchFilter("q");
  const [statusFilter, setStatusFilter] = useState("All");

  const filtered = useMemo(
    () =>
      appointments.filter((a) => {
        const q = search.toLowerCase();
        const matchesSearch =
          !q ||
          (a.patientName || "").toLowerCase().includes(q) ||
          (a.doctorName || "").toLowerCase().includes(q) ||
          a.appointmentNumber.toLowerCase().includes(q);
        const matchesStatus = statusFilter === "All" || a.status.toUpperCase() === statusFilter;
        return matchesSearch && matchesStatus;
      }),
    [appointments, search, statusFilter],
  );

  const handleStatusChange = async (id: string, status: string) => {
    try {
      if (status === "CANCELLED") {
        await cancelAppt.mutateAsync({ id, reason: "Cancelled by front desk" });
      } else {
        await updateAppt.mutateAsync({ id, status });
      }
      toast.success(`Appointment updated to ${status}`);
    } catch {
      toast.error("Failed to update appointment");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-lg font-bold text-foreground">Appointments</h1>
          <p className="text-xs text-muted-foreground">Manage patient consultations and check-in statuses</p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm" className="h-8 text-xs font-medium rounded-xs border-slate-200 dark:border-slate-800 text-foreground">
            <Link to="/receptionist-appointment-calendar">
              <CalendarDays className="h-3.5 w-3.5 mr-1" /> Calendar View
            </Link>
          </Button>
          <Button asChild size="sm" className="h-8 text-xs font-semibold rounded-xs bg-primary text-white hover:bg-primary/95">
            <Link to="/receptionist-new-appointment">
              <Plus className="h-3.5 w-3.5 mr-1" /> New Appointment
            </Link>
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patient, doctor, apt #..." className="pl-8 h-8 text-xs rounded-xs" />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {["All", "SCHEDULED", "CONFIRMED", "CHECKED_IN", "COMPLETED", "CANCELLED"].map((st) => (
            <Button
              key={st}
              type="button"
              size="xs"
              variant={statusFilter === st ? "default" : "outline"}
              onClick={() => setStatusFilter(st)}
              className="rounded-xs font-medium"
            >
              {st}
            </Button>
          ))}
        </div>
      </div>

      <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs overflow-hidden">
        <CardContent className="p-0">
          <Table className="text-xs">
            <TableHeader className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500">
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-4 py-3 h-auto font-semibold">Date &amp; Time</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold">Patient</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold">Doctor</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold">Type</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold">Status</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="px-4 py-6 text-center text-muted-foreground">{isLoading ? "Loading appointments..." : "No appointments found."}</TableCell></TableRow>
              ) : (
                filtered.map((a) => (
                  <TableRow key={a.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50">
                    <TableCell className="px-4 py-3">{new Date(a.startTime).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</TableCell>
                    <TableCell className="px-4 py-3 font-semibold text-foreground">{a.patientName || a.patientId}</TableCell>
                    <TableCell className="px-4 py-3">
                      <span className="block font-medium">{a.doctorName || a.practitionerId}</span>
                      <span className="text-[11px] text-muted-foreground">{a.doctorSpecialty || "Clinic"}</span>
                    </TableCell>
                    <TableCell className="px-4 py-3">{formatMachineLabel(a.appointmentType)}</TableCell>
                    <TableCell className="px-4 py-3"><span className="px-2 py-0.5 rounded-xs text-[10px] font-semibold bg-primary/10 text-primary">{formatStatusText(a.status)}</span></TableCell>
                    <TableCell className="px-4 py-3 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon-xs"><MoreVertical className="h-3.5 w-3.5" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="text-xs">
                          <DropdownMenuItem onClick={() => handleStatusChange(a.id, "CHECKED_IN")}><CheckCircle className="h-3.5 w-3.5 mr-2 text-emerald-600" /> Check In</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleStatusChange(a.id, "COMPLETED")}><CheckCircle className="h-3.5 w-3.5 mr-2 text-blue-600" /> Mark Completed</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleStatusChange(a.id, "CANCELLED")} className="text-rose-600"><XCircle className="h-3.5 w-3.5 mr-2" /> Cancel</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};
