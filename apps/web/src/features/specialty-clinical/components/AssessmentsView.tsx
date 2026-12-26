/**
 * @file AssessmentsView.tsx
 * @description Specialty Clinical Assessments, MEWS Auto-Scoring & Immutable Legal Addenda.
 *
 * @module features/specialty-clinical/components/AssessmentsView
 */

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FilePlus2, Lock, Plus } from "lucide-react";
import { AnimatedIcon } from "@elovira/ui/icons";
import {
  Button,
  Input,
  Badge,
  Modal,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Label,
} from "@elovira/ui";
import { apiClient } from "@/lib/api-client";

interface PatientLite {
  id: string;
  first_name: string;
  last_name: string;
  mrn: string;
}

interface PractitionerLite {
  id: string;
  first_name: string;
  last_name: string;
  specialty: string;
}

interface AssessmentRow {
  id: string;
  assessment_code: string;
  patient_id: string;
  patient_name: string;
  patient_mrn: string;
  practitioner_name: string;
  specialty: string;
  acuity_level: string;
  mews_score: number;
  chief_complaint: string;
  treatment_plan: string;
  status: string;
  is_locked: boolean;
  created_at: string;
  amendments?: Array<{
    id: string;
    practitioner_name: string;
    amendment_reason: string;
    addendum_text: string;
    created_at: string;
  }>;
}

export const AssessmentsView: React.FC = () => {
  const queryClient = useQueryClient();

  const { data: assessments = [] } = useQuery<AssessmentRow[]>({
    queryKey: ["clinical-assessments"],
    queryFn: () => apiClient.get<AssessmentRow[]>("/clinic/assessments"),
  });
  const { data: patients = [] } = useQuery<PatientLite[]>({
    queryKey: ["clinic-patients-lite"],
    queryFn: () => apiClient.get<PatientLite[]>("/clinic/patients"),
  });
  const { data: practitioners = [] } = useQuery<PractitionerLite[]>({
    queryKey: ["clinic-practitioners-lite"],
    queryFn: () => apiClient.get<PractitionerLite[]>("/clinic/practitioners"),
  });

  const [createOpen, setCreateOpen] = useState(false);
  const [amendTarget, setAmendTarget] = useState<AssessmentRow | null>(null);

  const [patientId, setPatientId] = useState("");
  const [practitionerId, setPractitionerId] = useState("");
  const [chiefComplaint, setChiefComplaint] = useState("");
  const [treatmentPlan, setTreatmentPlan] = useState("");
  const [systolicBp, setSystolicBp] = useState("120");
  const [heartRate, setHeartRate] = useState("78");
  const [respiratoryRate, setRespiratoryRate] = useState("16");
  const [temperatureC, setTemperatureC] = useState("37.0");

  const [amendReason, setAmendReason] = useState("");
  const [addendumText, setAddendumText] = useState("");

  const createMutation = useMutation({
    mutationFn: () =>
      apiClient.post("/clinic/assessments", {
        patientId: patientId || patients[0]?.id,
        practitionerId: practitionerId || practitioners[0]?.id,
        chiefComplaint,
        treatmentPlan,
        vitals: {
          systolicBp: Number(systolicBp),
          heartRate: Number(heartRate),
          respiratoryRate: Number(respiratoryRate),
          temperatureC: Number(temperatureC),
          consciousnessLevel: "ALERT",
        },
        isLocked: true,
      }),
    onSuccess: () => {
      setCreateOpen(false);
      setChiefComplaint("");
      setTreatmentPlan("");
      void queryClient.invalidateQueries({ queryKey: ["clinical-assessments"] });
      void queryClient.invalidateQueries({ queryKey: ["clinical-insights"] });
    },
  });

  const amendMutation = useMutation({
    mutationFn: () =>
      apiClient.post(`/clinic/assessments/${amendTarget?.id}/amendments`, {
        practitionerId: practitioners[0]?.id || "prac_system",
        practitionerName: practitioners[0]
          ? `Dr. ${practPractName(practitioners[0])}`
          : "Attending Clinician",
        amendmentReason: amendReason,
        addendumText,
      }),
    onSuccess: () => {
      setAmendTarget(null);
      setAmendReason("");
      setAddendumText("");
      void queryClient.invalidateQueries({ queryKey: ["clinical-assessments"] });
    },
  });

  return (
    <div className="space-y-4">
      <div data-icon-trigger="true" className="flex items-center justify-between rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex items-center gap-2.5">
          <AnimatedIcon name="encounters" size={26} />
          <div>
            <h5 className="text-sm font-bold">Structured Clinical Assessments & MEWS Triage</h5>
            <p className="text-xs text-muted-foreground">Signed assessments lock cleanly; legal updates append as immutable addenda</p>
          </div>
        </div>
        <Button size="sm" onClick={() => setCreateOpen(true)} className="bg-primary text-white text-xs h-8">
          <Plus className="h-3.5 w-3.5 mr-1.5" /> New Assessment
        </Button>
      </div>

      <div className="space-y-3">
        {assessments.length === 0 ? (
          <div className="rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-center text-xs text-muted-foreground">
            No clinical assessments recorded yet. Click "New Assessment" to compute MEWS triage and sign off.
          </div>
        ) : (
          assessments.map((asm) => (
            <div key={asm.id} className="rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <code className="text-xs font-semibold text-primary">{asm.assessment_code}</code>
                  <span className="text-sm font-semibold">{asm.patient_name}</span>
                  <Badge variant="outline" className="text-[10px]">{asm.patient_mrn}</Badge>
                  <Badge variant={asm.mews_score >= 4 ? "destructive" : "secondary"} className="text-[10px]">
                    MEWS {asm.mews_score} · {asm.acuity_level}
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  {asm.is_locked && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 font-medium">
                      <Lock className="h-3 w-3" /> Signed & Locked
                    </span>
                  )}
                  <Button type="button" size="sm" variant="outline" onClick={() => setAmendTarget(asm)} className="h-7 text-xs">
                    <FilePlus2 className="h-3 w-3 mr-1" /> Append Addendum
                  </Button>
                </div>
              </div>
              <div className="text-xs text-slate-700 dark:text-slate-300">
                <strong>Chief Complaint:</strong> {asm.chief_complaint} · <strong>Plan:</strong> {asm.treatment_plan}
              </div>
              <div className="text-[11px] text-muted-foreground">
                Clinician: {asm.practitioner_name} ({asm.specialty}) · {new Date(asm.created_at).toLocaleString()}
              </div>
              {asm.amendments && asm.amendments.length > 0 && (
                <div className="mt-2 rounded-xs bg-slate-50 dark:bg-slate-800/60 p-2 space-y-1">
                  <div className="text-[11px] font-semibold uppercase text-muted-foreground">Legal Addenda</div>
                  {asm.amendments.map((amd) => (
                    <div key={amd.id} className="text-xs border-l-2 border-primary pl-2">
                      <span className="font-medium">{amd.amendment_reason}:</span> {amd.addendum_text}
                      <span className="text-[10px] text-muted-foreground ml-2">({amd.practitioner_name})</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Create Signed Clinical Assessment" className="max-w-lg">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="space-y-3"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="block text-xs font-semibold">Patient *</Label>
              <Select value={patientId || patients[0]?.id || undefined} onValueChange={setPatientId} disabled={patients.length === 0}>
                <SelectTrigger className="mt-1 h-9 w-full rounded-xs text-xs"><SelectValue placeholder="Select patient" /></SelectTrigger>
                <SelectContent className="z-[1100]">
                  {patients.map((p) => (<SelectItem key={p.id} value={p.id}>{p.first_name} {p.last_name} ({p.mrn})</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="block text-xs font-semibold">Clinician *</Label>
              <Select value={practitionerId || practitioners[0]?.id || undefined} onValueChange={setPractitionerId} disabled={practitioners.length === 0}>
                <SelectTrigger className="mt-1 h-9 w-full rounded-xs text-xs"><SelectValue placeholder="Select clinician" /></SelectTrigger>
                <SelectContent className="z-[1100]">
                  {practitioners.map((d) => (<SelectItem key={d.id} value={d.id}>Dr. {d.first_name} {d.last_name}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            <div>
              <Label className="block text-[11px] font-semibold">SBP (mmHg)</Label>
              <Input type="number" value={systolicBp} onChange={(e) => setSystolicBp(e.target.value)} className="h-8 text-xs" />
            </div>
            <div>
              <Label className="block text-[11px] font-semibold">HR (bpm)</Label>
              <Input type="number" value={heartRate} onChange={(e) => setHeartRate(e.target.value)} className="h-8 text-xs" />
            </div>
            <div>
              <Label className="block text-[11px] font-semibold">RR (/min)</Label>
              <Input type="number" value={respiratoryRate} onChange={(e) => setRespiratoryRate(e.target.value)} className="h-8 text-xs" />
            </div>
            <div>
              <Label className="block text-[11px] font-semibold">Temp (°C)</Label>
              <Input type="number" step="0.1" value={temperatureC} onChange={(e) => setTemperatureC(e.target.value)} className="h-8 text-xs" />
            </div>
          </div>

          <div>
            <Label className="block text-xs font-semibold">Chief Complaint *</Label>
            <Input required value={chiefComplaint} onChange={(e) => setChiefComplaint(e.target.value)} placeholder="e.g. Fever & persistent cough x 3 days" className="h-9 text-xs" />
          </div>
          <div>
            <Label className="block text-xs font-semibold">Treatment Plan *</Label>
            <Input required value={treatmentPlan} onChange={(e) => setTreatmentPlan(e.target.value)} placeholder="e.g. CBC, Chest X-ray, supportive antipyretics" className="h-9 text-xs" />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <Button type="button" variant="outline" size="sm" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit" size="sm" disabled={createMutation.isPending} className="bg-primary text-white">
              Sign & Lock Assessment
            </Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={Boolean(amendTarget)} onClose={() => setAmendTarget(null)} title={`Add Legal Addendum — ${amendTarget?.assessment_code || ""}`} className="max-w-md">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            amendMutation.mutate();
          }}
          className="space-y-3"
        >
          <div>
            <Label className="block text-xs font-semibold">Amendment Reason *</Label>
            <Input required value={amendReason} onChange={(e) => setAmendReason(e.target.value)} placeholder="Post-lab result clarification" className="h-9 text-xs" />
          </div>
          <div>
            <Label className="block text-xs font-semibold">Addendum Text *</Label>
            <Input required value={addendumText} onChange={(e) => setAddendumText(e.target.value)} placeholder="CRP elevated; added oral antibiotics" className="h-9 text-xs" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setAmendTarget(null)}>Cancel</Button>
            <Button type="submit" size="sm" disabled={amendMutation.isPending} className="bg-primary text-white">Append Immutable Addendum</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

function practPractName(p: PractitionerLite): string {
  return `${p.first_name} ${p.last_name}`.trim();
}
