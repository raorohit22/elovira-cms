/**
 * @file ReceptionistAppointmentRequestsList.tsx
 * @description Appointment confirmation queue wired to PostgreSQL `/clinic/appointments`.
 *
 * @module features/receptionist-portal/appointments/components/ReceptionistAppointmentRequestsList
 */

import React, { useMemo, useState } from "react";
import { Search, Check, X } from "lucide-react";
import {
  Card,
  CardContent,
  Button,
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  toast,
} from "@elovira/ui";
import {
  useAppointments,
  useCancelAppointment,
  useUpdateAppointmentById,
} from "@/lib/hooks/use-appointments";

export const ReceptionistAppointmentRequestsList: React.FC = () => {
  const { data: appointments = [], isLoading } = useAppointments(1, 100);
  const updateAppt = useUpdateAppointmentById();
  const cancelAppt = useCancelAppointment();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");

  const pending = useMemo(
    () =>
      appointments.filter((a) => {
        const isPending = a.status.toUpperCase() === "SCHEDULED";
        const q = search.toLowerCase();
        const matchesSearch =
          !q ||
          (a.patientName || "").toLowerCase().includes(q) ||
          (a.doctorName || "").toLowerCase().includes(q);
        const matchesType = typeFilter === "All" || a.appointmentType === typeFilter;
        return isPending && matchesSearch && matchesType;
      }),
    [appointments, search, typeFilter],
  );

  const handleConfirm = async (id: string, name: string) => {
    try {
      await updateAppt.mutateAsync({ id, status: "CONFIRMED" });
      toast.success(`Appointment confirmed for ${name}`);
    } catch {
      toast.error("Failed to confirm appointment");
    }
  };

  const handleDecline = async (id: string, name: string) => {
    try {
      await cancelAppt.mutateAsync({ id, reason: "Declined during intake triage" });
      toast.info(`Appointment cancelled for ${name}`);
    } catch {
      toast.error("Failed to cancel appointment");
    }
  };

  return (
    <div className="space-y-5">
      <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-lg font-bold text-foreground">Appointment Requests</h1>
        <p className="text-xs text-muted-foreground">Review and confirm scheduled bookings pending verification</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patient, doctor..." className="pl-8 h-8 text-xs rounded-xs" />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {["All", "CONSULTATION", "TELEHEALTH", "FOLLOW_UP", "EMERGENCY"].map((t) => (
            <Button
              key={t}
              type="button"
              size="xs"
              variant={typeFilter === t ? "default" : "outline"}
              onClick={() => setTypeFilter(t)}
              className="rounded-xs font-medium"
            >
              {t}
            </Button>
          ))}
        </div>
      </div>

      <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs overflow-hidden">
        <CardContent className="p-0">
          <Table className="text-xs">
            <TableHeader className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500">
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-4 py-3 h-auto font-semibold">Patient</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold">Preferred Doctor</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold">Requested Slot</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold">Type</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold">Notes</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
              {pending.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="px-4 py-6 text-center text-muted-foreground">{isLoading ? "Loading booking requests..." : "No pending appointment confirmations."}</TableCell></TableRow>
              ) : (
                pending.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="px-4 py-3 font-semibold text-foreground">{r.patientName || r.patientId}</TableCell>
                    <TableCell className="px-4 py-3">{r.doctorName || r.practitionerId}</TableCell>
                    <TableCell className="px-4 py-3">{new Date(r.startTime).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</TableCell>
                    <TableCell className="px-4 py-3">{r.appointmentType}</TableCell>
                    <TableCell className="px-4 py-3 text-muted-foreground">{r.reason || "--"}</TableCell>
                    <TableCell className="px-4 py-3 text-right space-x-1">
                      <Button size="sm" onClick={() => handleConfirm(r.id, r.patientName || "Patient")} className="h-7 text-[11px] bg-emerald-600 text-white">
                        <Check className="h-3 w-3 mr-1" /> Confirm
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleDecline(r.id, r.patientName || "Patient")} className="h-7 text-[11px] text-rose-600">
                        <X className="h-3 w-3 mr-1" /> Decline
                      </Button>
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
