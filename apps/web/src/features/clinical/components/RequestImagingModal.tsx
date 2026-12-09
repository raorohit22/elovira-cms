/**
 * @file RequestImagingModal.tsx
 * @description Live Radiology imaging order modal populated from `/clinic/patients` and `/clinic/practitioners`.
 * @module features/clinical/components/RequestImagingModal
 */

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDoctors } from "@/lib/hooks/use-doctors";
import { usePatients } from "@/lib/hooks/use-patients";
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

  const [patientId, setPatientId] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [modality, setModality] = useState<ImagingModality>("X-Ray");
  const [bodyArea, setBodyArea] = useState("");
  const [priority, setPriority] = useState<LabTestPriority>("Routine");
  const [indication, setIndication] = useState("");

  useEffect(() => {
    if (isOpen && !patientId && patients[0]?.id) setPatientId(patients[0].id);
    if (isOpen && !doctorId && doctors[0]?.id) setDoctorId(doctors[0].id);
  }, [isOpen, patients, doctors, patientId, doctorId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId || !bodyArea.trim()) return;
    const selectedDoc = doctors.find((d) => d.id === doctorId);
    onRequest({
      patientId,
      orderingPhysicianId: selectedDoc?.id,
      orderingPhysicianName: selectedDoc ? `Dr. ${selectedDoc.firstName} ${selectedDoc.lastName}` : "Attending Physician",
      modality,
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
          <label className="text-xs font-medium block mb-1">Patient *</label>
          <Select value={patientId} onValueChange={setPatientId}>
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
            <label className="text-xs font-medium block mb-1">Ordering Physician</label>
            <Select value={doctorId} onValueChange={setDoctorId}>
              <SelectTrigger className="w-full h-9 text-xs"><SelectValue placeholder="Select doctor" /></SelectTrigger>
              <SelectContent className="z-[1100]">
                {doctors.map((d) => (
                  <SelectItem key={d.id} value={d.id}>Dr. {d.firstName} {d.lastName}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs font-medium block mb-1">Modality *</label>
            <Select value={modality} onValueChange={(v) => setModality(v as ImagingModality)}>
              <SelectTrigger className="w-full h-9 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent className="z-[1100]">
                <SelectItem value="X-Ray">X-Ray</SelectItem>
                <SelectItem value="MRI">MRI</SelectItem>
                <SelectItem value="CT Scan">CT Scan</SelectItem>
                <SelectItem value="Ultrasound">Ultrasound</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium block mb-1">Body Region *</label>
            <Input required value={bodyArea} onChange={(e) => setBodyArea(e.target.value)} placeholder="e.g. Chest PA, Brain" className="h-9 text-xs" />
          </div>
          <div>
            <label className="text-xs font-medium block mb-1">Priority</label>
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
          <label className="text-xs font-medium block mb-1">Clinical Indication</label>
          <textarea
            rows={3}
            value={indication}
            onChange={(e) => setIndication(e.target.value)}
            placeholder="Symptoms, provisional diagnosis, contrast instructions..."
            className="w-full rounded-sm border border-slate-200 dark:border-slate-800 bg-transparent px-3 py-2 text-xs"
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
