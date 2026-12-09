/**
 * @file ReceptionistAppointmentRequestsWidget.tsx
 * @description Live upcoming/scheduled appointment confirmations backed by /clinic/appointments.
 * @module features/receptionist-dashboard/components/ReceptionistAppointmentRequestsWidget
 */

import React from "react";
import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Check, Loader2, X } from "lucide-react";
import { toast } from "sonner";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { apiClient } from "@/lib/api-client";
import { useReceptionistTelemetry } from "@/lib/hooks/use-dashboard-stats";

export const ReceptionistAppointmentRequestsWidget: React.FC = () => {
  const qc = useQueryClient();
  const { data: telemetry, isLoading } = useReceptionistTelemetry();
  const requests = telemetry?.appointmentRequests ?? [];

  const handleConfirm = async (id: string, name: string) => {
    try {
      await apiClient.patch(`/clinic/appointments/${id}`, { status: "CONFIRMED" });
      toast.success(`Appointment confirmed for ${name}`);
      qc.invalidateQueries({ queryKey: ["clinic", "dashboard", "receptionist"] });
      qc.invalidateQueries({ queryKey: ["appointments"] });
    } catch {
      toast.error("Failed to confirm appointment");
    }
  };

  const handleDecline = async (id: string, name: string) => {
    try {
      await apiClient.post(`/clinic/appointments/${id}/cancel`, { reason: "Declined at front desk" });
      toast.info(`Appointment cancelled for ${name}`);
      qc.invalidateQueries({ queryKey: ["clinic", "dashboard", "receptionist"] });
      qc.invalidateQueries({ queryKey: ["appointments"] });
    } catch {
      toast.error("Failed to cancel appointment");
    }
  };

  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs h-full">
      <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <CardTitle className="text-sm font-semibold text-foreground">Pending Confirmations</CardTitle>
        <Button asChild variant="outline" size="sm" className="h-7 text-xs font-medium rounded-xs">
          <Link to="/receptionist-appointment-requests">View All</Link>
        </Button>
      </CardHeader>
      <CardContent className="pt-3 divide-y divide-slate-100 dark:divide-slate-800">
        {isLoading ? (
          <div className="py-8 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading requests...
          </div>
        ) : requests.length === 0 ? (
          <div className="py-8 text-center text-xs text-muted-foreground">No pending appointment requests.</div>
        ) : (
          requests.slice(0, 6).map((req) => (
            <div key={req.id} className="py-2.5 flex items-center justify-between gap-2 first:pt-0 last:pb-0 text-xs">
              <div className="min-w-0">
                <p className="font-semibold text-foreground truncate">{req.patientName}</p>
                <p className="text-[11px] text-muted-foreground truncate">
                  {req.doctorName} · {new Date(req.startTime).toLocaleString()} ({req.appointmentType})
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <Button size="icon" variant="outline" className="h-7 w-7 text-emerald-600" onClick={() => handleConfirm(req.id, req.patientName)} title="Confirm">
                  <Check className="w-3.5 h-3.5" />
                </Button>
                <Button size="icon" variant="outline" className="h-7 w-7 text-rose-600" onClick={() => handleDecline(req.id, req.patientName)} title="Cancel">
                  <X className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};
