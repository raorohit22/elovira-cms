/**
 * @file ReceptionistGenerateTokenForm.tsx
 * @description Live reception queue check-in form backed by `/clinic/patients`, `/clinic/practitioners`, and `/clinic/queue/check-in`.
 * @module features/receptionist-portal/queue/components/ReceptionistGenerateTokenForm
 */

import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Ticket } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDoctors } from "@/lib/hooks/use-doctors";
import { usePatients } from "@/lib/hooks/use-patients";
import { useGenerateToken } from "@/lib/hooks/use-queue";

export const ReceptionistGenerateTokenForm: React.FC = () => {
  const navigate = useNavigate();
  const { data: patients = [] } = usePatients();
  const { data: doctors = [] } = useDoctors();
  const checkInMutation = useGenerateToken();

  const [patientId, setPatientId] = useState("");
  const [practitionerId, setPractitionerId] = useState("");
  const [priority, setPriority] = useState<"NORMAL" | "URGENT" | "EMERGENCY">("NORMAL");
  const [roomNumber, setRoomNumber] = useState("Consultation Room 1");

  useEffect(() => {
    if (!patientId && patients[0]?.id) setPatientId(patients[0].id);
  }, [patients, patientId]);

  useEffect(() => {
    if (!practitionerId && doctors[0]?.id) setPractitionerId(doctors[0].id);
  }, [doctors, practitionerId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId || !practitionerId) {
      toast.error("Please select both a registered patient and attending doctor");
      return;
    }
    try {
      const ticket = await checkInMutation.mutateAsync({
        patientId,
        practitionerId,
        priority,
        roomNumber,
      });
      toast.success(`Queue token ${ticket.tokenNumber} issued successfully`);
      navigate({ to: "/receptionist-queue-live" });
    } catch {
      toast.error("Failed to generate waiting queue token");
    }
  };

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="icon-xs" className="h-8 w-8 text-muted-foreground">
            <Link to="/receptionist-queue-live">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-lg font-bold text-foreground">Generate Queue Token</h1>
            <p className="text-xs text-muted-foreground">
              Check in patient and allocate sequential clinic queue token
            </p>
          </div>
        </div>
      </div>

      <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  Patient <span className="text-destructive">*</span>
                </label>
                <Select value={patientId} onValueChange={setPatientId}>
                  <SelectTrigger className="h-9 text-xs rounded-xs">
                    <SelectValue placeholder="Select registered patient" />
                  </SelectTrigger>
                  <SelectContent>
                    {patients.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.firstName} {p.lastName} ({p.mrn})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  Attending Doctor <span className="text-destructive">*</span>
                </label>
                <Select value={practitionerId} onValueChange={setPractitionerId}>
                  <SelectTrigger className="h-9 text-xs rounded-xs">
                    <SelectValue placeholder="Select doctor" />
                  </SelectTrigger>
                  <SelectContent>
                    {doctors.map((d) => (
                      <SelectItem key={d.id} value={d.id}>
                        Dr. {d.firstName} {d.lastName} ({d.specialty})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  Consultation Room / Counter
                </label>
                <Input
                  value={roomNumber}
                  onChange={(e) => setRoomNumber(e.target.value)}
                  className="h-9 text-xs rounded-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  Queue Priority
                </label>
                <Select value={priority} onValueChange={(v) => setPriority(v as typeof priority)}>
                  <SelectTrigger className="h-9 text-xs rounded-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NORMAL">Normal</SelectItem>
                    <SelectItem value="URGENT">Urgent</SelectItem>
                    <SelectItem value="EMERGENCY">Emergency</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <Button asChild variant="outline" size="sm" className="text-xs">
                <Link to="/receptionist-queue-live">Cancel</Link>
              </Button>
              <Button type="submit" size="sm" disabled={checkInMutation.isPending} className="text-xs bg-primary text-white">
                <Ticket className="w-3.5 h-3.5 mr-1.5" />
                {checkInMutation.isPending ? "Issuing Token..." : "Issue Queue Token"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
