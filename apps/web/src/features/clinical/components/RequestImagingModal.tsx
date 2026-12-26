/**
 * @file RequestImagingModal.tsx
 * @description Live Radiology imaging order modal populated from `/clinic/patients` and `/clinic/practitioners`.
 * @module features/clinical/components/RequestImagingModal
 */

import React, { useState } from "react";
import {
  Button,
  Input,
  Textarea,
  Modal,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Label,
} from "@elovira/ui";
import { useDoctors } from "@/lib/hooks/use-doctors";
import { usePatients } from "@/lib/hooks/use-patients";
import { mergeCurrentOption, useImagingModalityOptions } from "@/lib/hooks/use-master-options";
import type { ImagingModality, LabTestPriority } from "../types/clinical";

export interface CreateRadiologyOrderInput {
  patientId: string;
  orderingPhysicianId?: string;
  orderingPhysicianName: string;
  modality: ImagingModality;
  bodyPartExamined: string;
  urgency: LabTestPriority;
  clinicalHistory: string;
}

export interface RequestImagingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRequest: (input: CreateRadiologyOrderInput) => void;
}

export const RequestImagingModal: React.FC<RequestImagingModalProps> = ({
  isOpen,
  onClose,
  onRequest,
}) => {
  const { data: patients = [] } = usePatients();
  const { data: doctors = [] } = useDoctors();
  const { options: modalityMasterOpts } = useImagingModalityOptions();

  const [patientId, setPatientId] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [modality, setModality] = useState<ImagingModality>("" as ImagingModality);
  const resolvedModality = (modality || modalityMasterOpts[0]?.value || "X-Ray") as ImagingModality;
  const modalityOptions = mergeCurrentOption(modalityMasterOpts, resolvedModality);
  const [bodyArea, setBodyArea] = useState("");
  const [priority, setPriority] = useState<LabTestPriority>("Routine");
  const [indication, setIndication] = useState("");

  const resolvedPatientId = patientId || patients[0]?.id || "";
  const resolvedDoctorId = doctorId || doctors[0]?.id || "";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvedPatientId || !bodyArea.trim()) return;
    const selectedDoc = doctors.find((d) => d.id === resolvedDoctorId);
    onRequest({
      patientId: resolvedPatientId,
      orderingPhysicianId: selectedDoc?.id,
      orderingPhysicianName: selectedDoc ? `Dr. ${selectedDoc.firstName} ${selectedDoc.lastName}` : "Attending Physician",
      modality: resolvedModality,
      bodyPartExamined: bodyArea.trim(),
      urgency: priority,
      clinicalHistory: indication.trim(),
    });
    setBodyArea("");
    setIndication("");
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Request Diagnostic Imaging" className="sm:max-w-lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label className="text-xs font-medium block mb-1">Patient *</Label>
          <Select value={resolvedPatientId} onValueChange={setPatientId}>
            <SelectTrigger className="w-full h-9 text-xs"><SelectValue placeholder="Select patient" /></SelectTrigger>
            <SelectContent className="z-[1100]">
              {patients.map((p) => (
                <SelectItem key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.mrn})</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <Label className="text-xs font-medium block mb-1">Ordering Physician</Label>
            <Select value={resolvedDoctorId} onValueChange={setDoctorId}>
              <SelectTrigger className="w-full h-9 text-xs"><SelectValue placeholder="Select doctor" /></SelectTrigger>
              <SelectContent className="z-[1100]">
                {doctors.map((d) => (
                  <SelectItem key={d.id} value={d.id}>Dr. {d.firstName} {d.lastName}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs font-medium block mb-1">Modality *</Label>
            <Select value={resolvedModality} onValueChange={(v) => setModality(v as ImagingModality)}>
              <SelectTrigger className="w-full h-9 text-xs"><SelectValue placeholder="Select Modality" /></SelectTrigger>
              <SelectContent className="z-[1100]">
                {modalityOptions.map((mod) => (
                  <SelectItem key={mod.value} value={mod.value}>
                    {mod.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <Label className="text-xs font-medium block mb-1">Body Region *</Label>
            <Input required value={bodyArea} onChange={(e) => setBodyArea(e.target.value)} placeholder="e.g. Chest PA, Brain" className="h-9 text-xs" />
          </div>
          <div>
            <Label className="text-xs font-medium block mb-1">Priority</Label>
            <Select value={priority} onValueChange={(v) => setPriority(v as LabTestPriority)}>
              <SelectTrigger className="w-full h-9 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent className="z-[1100]">
                <SelectItem value="Routine">Routine</SelectItem>
                <SelectItem value="Urgent">Urgent</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <Label className="text-xs font-medium block mb-1">Clinical Indication</Label>
          <Textarea
            rows={3}
            value={indication}
            onChange={(e) => setIndication(e.target.value)}
            placeholder="Symptoms, provisional diagnosis, contrast instructions..."
            className="rounded-sm text-xs"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
          <Button type="submit" size="sm" className="bg-primary text-white">Create Imaging Order</Button>
        </div>
      </form>
    </Modal>
  );
};
