/**
 * @file ReceptionistGenerateTokenForm.tsx
 * @description Live reception queue check-in form backed by `/clinic/patients`, `/clinic/practitioners`, and `/clinic/queue/check-in`.
 * @module features/receptionist-portal/queue/components/ReceptionistGenerateTokenForm
 */

import React, { useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, Printer, Ticket } from "lucide-react";
import {
  Button,
  Card,
  CardContent,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  toast,
  Label,
} from "@elovira/ui";
import { PrintPreviewDialog } from "@/features/documents/components/PrintPreviewDialog";
import { useDoctors } from "@/lib/hooks/use-doctors";
import { usePatients } from "@/lib/hooks/use-patients";
import { useGenerateToken } from "@/lib/hooks/use-queue";

export const ReceptionistGenerateTokenForm: React.FC = () => {
  const { data: patients = [] } = usePatients();
  const { data: doctors = [] } = useDoctors();
  const checkInMutation = useGenerateToken();

  const [patientId, setPatientId] = useState("");
  const [practitionerId, setPractitionerId] = useState("");
  const [priority, setPriority] = useState<"NORMAL" | "URGENT" | "EMERGENCY">("NORMAL");
  const [roomNumber, setRoomNumber] = useState("Consultation Room 1");
  const [issuedTicket, setIssuedTicket] = useState<{ tokenNumber: string; patientName: string; doctorName: string } | null>(null);

  const resolvedPatientId = patientId || patients[0]?.id || "";
  const resolvedPractitionerId = practitionerId || doctors[0]?.id || "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvedPatientId || !resolvedPractitionerId) {
      toast.error("Please select both a registered patient and attending doctor");
      return;
    }
    try {
      const ticket = await checkInMutation.mutateAsync({
        patientId: resolvedPatientId,
        practitionerId: resolvedPractitionerId,
        priority,
        roomNumber,
      });
      const pat = patients.find((p) => p.id === resolvedPatientId);
      const doc = doctors.find((d) => d.id === resolvedPractitionerId);
      setIssuedTicket({
        tokenNumber: ticket.tokenNumber,
        patientName: pat ? `${pat.firstName} ${pat.lastName}` : resolvedPatientId,
        doctorName: doc ? `Dr. ${doc.firstName} ${doc.lastName}` : "",
      });
      toast.success(`Queue token ${ticket.tokenNumber} issued successfully`);
    } catch {
      toast.error("Failed to generate waiting queue token");
    }
  };

  return (
    <div className="space-y-5 max-w-3xl mx-auto elovira-flow-container">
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
                <Label className="text-xs font-semibold text-foreground mb-1 block">
                  Patient <span className="text-destructive">*</span>
                </Label>
                <Select value={resolvedPatientId} onValueChange={setPatientId}>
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
                <Label className="text-xs font-semibold text-foreground mb-1 block">
                  Attending Doctor <span className="text-destructive">*</span>
                </Label>
                <Select value={resolvedPractitionerId} onValueChange={setPractitionerId}>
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
                <Label className="text-xs font-semibold text-foreground mb-1 block">
                  Consultation Room / Counter
                </Label>
                <Input
                  value={roomNumber}
                  onChange={(e) => setRoomNumber(e.target.value)}
                  className="h-9 text-xs rounded-xs"
                />
              </div>

              <div>
                <Label className="text-xs font-semibold text-foreground mb-1 block">
                  Queue Priority
                </Label>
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
                <Link to="/receptionist-queue-live">Live Queue</Link>
              </Button>
              {issuedTicket && (
                <Button type="button" variant="outline" size="sm" onClick={() => setIssuedTicket({ ...issuedTicket })} className="text-xs">
                  <Printer className="w-3.5 h-3.5 mr-1.5" /> Reprint Token ({issuedTicket.tokenNumber})
                </Button>
              )}
              <Button type="submit" size="sm" disabled={checkInMutation.isPending} className="text-xs bg-primary text-white">
                <Ticket className="w-3.5 h-3.5 mr-1.5" />
                {checkInMutation.isPending ? "Issuing Token..." : "Issue Queue Token"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {issuedTicket && (
        <PrintPreviewDialog
          isOpen={Boolean(issuedTicket)}
          onClose={() => setIssuedTicket(null)}
          title={`OPD Queue Slip — ${issuedTicket.tokenNumber}`}
          renderRequest={{
            documentType: "queue_token_slip",
            templateCode: "QUEUE_TOKEN_SLIP",
            paperConfig: { presetCode: "THERMAL_58MM" },
            context: {
              tokenNumber: issuedTicket.tokenNumber,
              department: roomNumber,
              patient: { name: issuedTicket.patientName },
              doctor: { name: issuedTicket.doctorName },
              document: { number: issuedTicket.tokenNumber, date: new Date().toISOString() },
            },
          }}
        />
      )}
    </div>
  );
};
