/**
 * @file OnlineConsultationsView.tsx
 * @description Live WebRTC telehealth consultation orchestrator backed by `/clinic/teleconsultations`.
 * @module features/doctor-portal/consultations/components/OnlineConsultationsView
 */

import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Video } from "lucide-react";
import {
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  toast,
} from "@elovira/ui";
import { apiClient } from "@/lib/api-client";
import { useAppointments } from "@/lib/hooks/use-appointments";
import { ConsultationPatientCard, type PatientSummaryData } from "./ConsultationPatientCard";
import { ConsultationVideoRoom } from "./ConsultationVideoRoom";
import { ConsultationVitalsPrescription, type ConsultationMedicineItem } from "./ConsultationVitalsPrescription";

interface ActiveTeleconsultationDto {
  id: string;
  patientId: string;
  patientName: string;
  patientMrn: string;
  patientAge: number;
  patientGender: string;
  patientBloodGroup: string;
  appointmentDate: string;
  clinicalReason: string;
  department: string;
  doctorName: string;
  doctorSpecialty: string;
  meetingRoomId?: string;
  joinUrl: string;
  vitals: { temp: string; pulse: string; bp: string; respiration: string };
  medicines: ConsultationMedicineItem[];
}

const ACTIVE_TELECONSULTATION_KEY = ["clinic", "teleconsultations", "active"] as const;

export const OnlineConsultationsView: React.FC = () => {
  const queryClient = useQueryClient();
  const { data: appointments = [] } = useAppointments();
  const {
    data: session = null,
    isLoading: loading,
  } = useQuery<ActiveTeleconsultationDto | null>({
    queryKey: ACTIVE_TELECONSULTATION_KEY,
    queryFn: async () => {
      try {
        return await apiClient.get<ActiveTeleconsultationDto>("/clinic/teleconsultations/active");
      } catch {
        return null;
      }
    },
  });
  const [callActive, setCallActive] = useState(true);
  const [selectedApptId, setSelectedApptId] = useState("");
  const [starting, setStarting] = useState(false);

  const resolvedApptId = selectedApptId || appointments[0]?.id || "";

  const handleStartSession = async () => {
    if (!resolvedApptId) {
      toast.error("Select an appointment first");
      return;
    }
    setStarting(true);
    try {
      await apiClient.post("/clinic/teleconsultations", { appointmentId: resolvedApptId });
      await queryClient.invalidateQueries({ queryKey: ACTIVE_TELECONSULTATION_KEY });
      setCallActive(true);
      toast.success("Teleconsultation room created");
    } catch {
      toast.error("Failed to launch teleconsultation room");
    } finally {
      setStarting(false);
    }
  };

  const handleSaveVitals = async (vitals: { temp: string; pulse: string; bp: string; respiration: string }) => {
    if (!session) return;
    try {
      await apiClient.post("/clinic/teleconsultations/vitals", { patientId: session.patientId, ...vitals });
      queryClient.setQueryData<ActiveTeleconsultationDto | null>(ACTIVE_TELECONSULTATION_KEY, (prev) =>
        prev ? { ...prev, vitals } : null,
      );
      toast.success("Vitals saved to clinical record");
    } catch {
      toast.error("Failed to save patient vitals");
    }
  };

  const handleAddMedicine = async (med: { name: string; dosage: string }) => {
    if (!session) return;
    try {
      const res = await apiClient.post<{ id: string }>("/clinic/teleconsultations/prescriptions", {
        patientId: session.patientId,
        name: med.name,
        dosage: med.dosage,
        frequency: "Once daily",
        duration: "7 Days",
      });
      const newMed: ConsultationMedicineItem = {
        id: res.id || `med-${Date.now()}`,
        name: med.name,
        dosage: med.dosage,
        frequency: "Once daily",
        duration: "7 Days",
      };
      queryClient.setQueryData<ActiveTeleconsultationDto | null>(ACTIVE_TELECONSULTATION_KEY, (prev) =>
        prev ? { ...prev, medicines: [...prev.medicines, newMed] } : null,
      );
      toast.success("Medication appended to digital prescription");
    } catch {
      toast.error("Failed to save prescription item");
    }
  };

  const handleEndCall = async () => {
    setCallActive(false);
    if (session) {
      await apiClient.post(`/clinic/teleconsultations/${session.id}/end`, {}).catch(() => undefined);
    }
    toast.info("Teleconsultation finalized");
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm p-8 text-center space-y-4">
        <Video className="w-10 h-10 text-primary mx-auto opacity-80" />
        <div className="space-y-1">
          <h4 className="font-semibold text-base text-slate-900 dark:text-white">No Active Teleconsultation Session</h4>
          <p className="text-xs text-slate-500">Select a scheduled appointment to initiate a WebRTC video room.</p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2 max-w-md mx-auto">
          <Select value={resolvedApptId} onValueChange={setSelectedApptId}>
            <SelectTrigger className="w-64 h-9 text-xs">
              <SelectValue placeholder="Choose scheduled appointment" />
            </SelectTrigger>
            <SelectContent>
              {appointments.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.appointmentNumber || a.id} &bull; {a.patientName || "Patient"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button size="sm" onClick={handleStartSession} disabled={starting || !resolvedApptId} className="bg-primary text-white text-xs h-9">
            {starting ? "Starting..." : "Start Room"}
          </Button>
        </div>
      </div>
    );
  }

  const patientSummary: PatientSummaryData = {
    patientId: session.patientId,
    patientName: session.patientName,
    patientMrn: session.patientMrn,
    patientAge: session.patientAge,
    patientGender: session.patientGender,
    patientBloodGroup: session.patientBloodGroup,
    appointmentDate: session.appointmentDate,
    clinicalReason: session.clinicalReason,
    department: session.department,
  };

  return (
    <div className="space-y-4">
      <ConsultationPatientCard patient={patientSummary} />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7">
          <ConsultationVideoRoom
            roomId={session.meetingRoomId || session.id}
            callActive={callActive}
            patientName={session.patientName}
            doctorName={session.doctorName}
            onEndCall={handleEndCall}
            onReconnect={() => setCallActive(true)}
          />
        </div>
        <div className="lg:col-span-5">
          <ConsultationVitalsPrescription
            vitals={session.vitals}
            medicines={session.medicines}
            onSaveVitals={handleSaveVitals}
            onAddMedicine={handleAddMedicine}
            onRemoveMedicine={(id) =>
              queryClient.setQueryData<ActiveTeleconsultationDto | null>(ACTIVE_TELECONSULTATION_KEY, (prev) =>
                prev ? { ...prev, medicines: prev.medicines.filter((m) => m.id !== id) } : null,
              )
            }
          />
        </div>
      </div>
    </div>
  );
};
