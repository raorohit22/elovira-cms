/**
 * @file ReceptionistAppointmentRequestsList.tsx
 * @description Appointment confirmation queue wired to PostgreSQL `/clinic/appointments`.
 *
 * @module features/receptionist-portal/appointments/components/ReceptionistAppointmentRequestsList
 */

import React, { useMemo, useState } from "react";
import { Search, Check, X } from "lucide-react";
import { Card, CardContent, Button, Input } from "@elovira/ui";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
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
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={cn(
                "px-2.5 py-1 text-xs rounded-xs font-medium border",
                typeFilter === t ? "bg-primary text-white border-primary" : "bg-white dark:bg-slate-900 text-muted-foreground border-slate-200 dark:border-slate-800",
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Patient</th>
                  <th className="px-4 py-3 font-semibold">Preferred Doctor</th>
                  <th className="px-4 py-3 font-semibold">Requested Slot</th>
                  <th className="px-4 py-3 font-semibold">Type</th>
                  <th className="px-4 py-3 font-semibold">Notes</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {pending.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-6 text-center text-muted-foreground">{isLoading ? "Loading booking requests..." : "No pending appointment confirmations."}</td></tr>
                ) : (
                  pending.map((r) => (
                    <tr key={r.id}>
                      <td className="px-4 py-3 font-semibold text-foreground">{r.patientName || r.patientId}</td>
                      <td className="px-4 py-3">{r.doctorName || r.practitionerId}</td>
                      <td className="px-4 py-3">{new Date(r.startTime).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</td>
                      <td className="px-4 py-3">{r.appointmentType}</td>
                      <td className="px-4 py-3 text-muted-foreground">{r.reason || "--"}</td>
                      <td className="px-4 py-3 text-right space-x-1">
                        <Button size="sm" onClick={() => handleConfirm(r.id, r.patientName || "Patient")} className="h-7 text-[11px] bg-emerald-600 text-white">
                          <Check className="h-3 w-3 mr-1" /> Confirm
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleDecline(r.id, r.patientName || "Patient")} className="h-7 text-[11px] text-rose-600">
                          <X className="h-3 w-3 mr-1" /> Decline
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
