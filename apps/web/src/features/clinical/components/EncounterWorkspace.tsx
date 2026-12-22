/**
 * @fileoverview Clinical Consultation Encounter & SOAP Charting Workspace
 * @module features/clinical/components/EncounterWorkspace
 */

import React, { useState } from "react";
import { Lock, Play, Save, Stethoscope } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  Button,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
  Badge,
  toast,
  Label,
} from "@elovira/ui";
import { useDoctors } from "@/lib/hooks/use-doctors";
import { formatStatusText } from "@/lib/display-labels";
import {
  useCreateEncounter,
  useFinalizeEncounter,
  useUpdateEncounter,
  type Encounter,
} from "@/lib/hooks/use-ehr";
import { EncounterClinicalOrdersPanel } from "./EncounterClinicalOrdersPanel";

interface EncounterWorkspaceProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patientId: string;
  patientName: string;
  initialEncounter?: Encounter | null;
}

export const EncounterWorkspace: React.FC<EncounterWorkspaceProps> = ({
  open,
  onOpenChange,
  patientId,
  patientName,
  initialEncounter,
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto rounded-sm p-5">
      {open ? (
        <EncounterWorkspaceBody
          key={initialEncounter?.id ?? patientId}
          onOpenChange={onOpenChange}
          patientId={patientId}
          patientName={patientName}
          initialEncounter={initialEncounter}
        />
      ) : null}
    </DialogContent>
  </Dialog>
);

const EncounterWorkspaceBody: React.FC<Omit<EncounterWorkspaceProps, "open">> = ({
  onOpenChange,
  patientId,
  patientName,
  initialEncounter,
}) => {
  const { data: doctors = [] } = useDoctors(1, 50);
  const [activeEncounter, setActiveEncounter] = useState<Encounter | null>(initialEncounter || null);
  const [selectedPractitionerId, setSelectedPractitionerId] = useState("");

  const [chiefComplaint, setChiefComplaint] = useState(initialEncounter?.chiefComplaint || "");
  const [hpi, setHpi] = useState(initialEncounter?.historyOfPresentIllness || "");
  const [exam, setExam] = useState(initialEncounter?.examinationNotes || "");
  const [assessment, setAssessment] = useState(initialEncounter?.assessmentNotes || "");
  const [plan, setPlan] = useState(initialEncounter?.clinicalPlan || "");

  const createEncounter = useCreateEncounter();
  const updateEncounter = useUpdateEncounter(activeEncounter?.id || "");
  const finalizeEncounter = useFinalizeEncounter();

  const practitionerId = selectedPractitionerId || doctors[0]?.id || "";
  const isLocked = activeEncounter?.status === "FINALIZED";

  const handleStartEncounter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!practitionerId || !chiefComplaint.trim()) {
      toast.error("Select attending physician and enter chief complaint");
      return;
    }
    try {
      const created = await createEncounter.mutateAsync({
        patientId,
        practitionerId,
        encounterType: "CONSULTATION",
        chiefComplaint: chiefComplaint.trim(),
        historyOfPresentIllness: hpi.trim() || undefined,
        examinationNotes: exam.trim() || undefined,
        assessmentNotes: assessment.trim() || undefined,
        clinicalPlan: plan.trim() || undefined,
      });
      setActiveEncounter(created);
      toast.success(`Encounter ${created.encounterNumber} started`);
    } catch {
      toast.error("Failed to start consultation encounter");
    }
  };

  const handleSaveSoap = async () => {
    if (!activeEncounter) return;
    try {
      const saved = await updateEncounter.mutateAsync({
        chiefComplaint: chiefComplaint.trim(),
        historyOfPresentIllness: hpi.trim() || undefined,
        examinationNotes: exam.trim() || undefined,
        assessmentNotes: assessment.trim() || undefined,
        clinicalPlan: plan.trim() || undefined,
      });
      setActiveEncounter(saved);
      toast.success("SOAP clinical notes saved");
    } catch {
      toast.error("Failed to save SOAP notes");
    }
  };

  const handleFinalize = async () => {
    if (!activeEncounter) return;
    try {
      await handleSaveSoap();
      await finalizeEncounter.mutateAsync(activeEncounter.id);
      setActiveEncounter({ ...activeEncounter, status: "FINALIZED" });
      toast.success("Encounter finalized and locked");
    } catch {
      toast.error("Failed to finalize encounter");
    }
  };

  return (
    <>
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between text-sm font-bold">
            <span className="flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-primary" />
              Clinical Encounter Workspace — {patientName}
            </span>
            {activeEncounter && (
              <Badge variant="outline" className="text-[11px] rounded-sm">
                {activeEncounter.encounterNumber} ({formatStatusText(activeEncounter.status)})
              </Badge>
            )}
          </DialogTitle>
        </DialogHeader>

        {!activeEncounter ? (
          <form onSubmit={handleStartEncounter} className="space-y-3 pt-2 text-xs">
            <div>
              <Label className="block font-medium mb-1">Attending Practitioner *</Label>
              <Select
                value={practitionerId || undefined}
                onValueChange={setSelectedPractitionerId}
                disabled={doctors.length === 0}
              >
                <SelectTrigger className="w-full h-9 text-xs rounded-sm">
                  <SelectValue placeholder="Select attending practitioner" />
                </SelectTrigger>
                <SelectContent className="z-[100]">
                  {doctors.map((doc) => (
                    <SelectItem key={doc.id} value={doc.id}>
                      Dr. {doc.firstName} {doc.lastName} ({doc.specialty})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="block font-medium mb-1">Chief Complaint (Subjective) *</Label>
              <Input
                value={chiefComplaint}
                onChange={(e) => setChiefComplaint(e.target.value)}
                placeholder="Primary reason for clinical presentation..."
                required
                className="h-9 text-xs"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={createEncounter.isPending} className="bg-primary text-white">
                <Play className="w-3.5 h-3.5 mr-1" />
                {createEncounter.isPending ? "Starting..." : "Start Encounter"}
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-4 pt-2 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="md:col-span-2">
                <Label className="block font-semibold mb-1">Chief Complaint (S)</Label>
                <Input value={chiefComplaint} onChange={(e) => setChiefComplaint(e.target.value)} disabled={isLocked} className="h-8 text-xs" />
              </div>
              <div>
                <Label className="block font-semibold mb-1">History of Present Illness (S)</Label>
                <Textarea value={hpi} onChange={(e) => setHpi(e.target.value)} rows={2} disabled={isLocked} className="text-xs" />
              </div>
              <div>
                <Label className="block font-semibold mb-1">Physical Examination (O)</Label>
                <Textarea value={exam} onChange={(e) => setExam(e.target.value)} rows={2} disabled={isLocked} className="text-xs" />
              </div>
              <div>
                <Label className="block font-semibold mb-1">Clinical Assessment (A)</Label>
                <Textarea value={assessment} onChange={(e) => setAssessment(e.target.value)} rows={2} disabled={isLocked} className="text-xs" />
              </div>
              <div>
                <Label className="block font-semibold mb-1">Treatment Plan (P)</Label>
                <Textarea value={plan} onChange={(e) => setPlan(e.target.value)} rows={2} disabled={isLocked} className="text-xs" />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <Button type="button" size="sm" variant="outline" disabled={isLocked || updateEncounter.isPending} onClick={handleSaveSoap}>
                <Save className="w-3.5 h-3.5 mr-1" /> Save SOAP Notes
              </Button>
              <Button type="button" size="sm" disabled={isLocked || finalizeEncounter.isPending} onClick={handleFinalize} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                <Lock className="w-3.5 h-3.5 mr-1" /> Finalize & Lock
              </Button>
            </div>

            <EncounterClinicalOrdersPanel
              patientId={patientId}
              encounterId={activeEncounter.id}
              disabled={isLocked}
            />
          </div>
        )}
    </>
  );
};
