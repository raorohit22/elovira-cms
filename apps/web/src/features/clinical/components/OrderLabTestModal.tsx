/**
 * @file OrderLabTestModal.tsx
 * @description Modal dialog for ordering a new laboratory diagnostic test wired to PostgreSQL patients, doctors, and lab tests catalogue.
 *
 * @module features/clinical/components/OrderLabTestModal
 */

import React, { useState } from "react";
import {
  Modal,
  Button,
  Input,
  Textarea,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Label,
} from "@elovira/ui";
import { usePatients } from "@/lib/hooks/use-patients";
import { useDoctors } from "@/lib/hooks/use-doctors";
import { useLabTests } from "@/lib/hooks/use-laboratory";
import type { LabTestPriority, OrderLabTestFormData } from "../types/clinical";

export interface OrderLabTestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOrder: (formData: OrderLabTestFormData) => Promise<void> | void;
}

export const OrderLabTestModal: React.FC<OrderLabTestModalProps> = ({
  isOpen,
  onClose,
  onOrder,
}) => {
  const { data: patients = [] } = usePatients(1, 50);
  const { data: doctors = [] } = useDoctors(1, 50);
  const { data: catalogTests = [] } = useLabTests();

  const [patientId, setPatientId] = useState("");
  const [practitionerId, setPractitionerId] = useState("");
  const [testId, setTestId] = useState("");
  const [priority, setPriority] = useState<LabTestPriority>("Routine");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [clinicalNotes, setClinicalNotes] = useState("");

  const firstCatalogTest = catalogTests[0] as unknown as
    | { id?: string; testCode?: string; code?: string }
    | undefined;
  const resolvedPatientId = patientId || patients[0]?.id || "";
  const resolvedPractitionerId = practitionerId || doctors[0]?.id || "";
  const resolvedTestId =
    testId || firstCatalogTest?.id || firstCatalogTest?.testCode || firstCatalogTest?.code || "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const doc = doctors.find((d) => d.id === resolvedPractitionerId);
    const matchedTest = catalogTests.find(
      (t) => ((t as unknown as { id?: string }).id || t.code) === resolvedTestId,
    ) as unknown as { id?: string; name?: string; testName?: string } | undefined;
    if (!resolvedPatientId || !resolvedTestId) return;

    await onOrder({
      patientId: resolvedPatientId,
      practitionerId: resolvedPractitionerId || undefined,
      referredBy: doc ? `Dr. ${doc.firstName} ${doc.lastName}` : "On-Duty Physician",
      testId: resolvedTestId,
      testName: matchedTest?.name || matchedTest?.testName || resolvedTestId,
      priority,
      date,
      clinicalNotes: clinicalNotes.trim() || undefined,
    });
    setClinicalNotes("");
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Order Lab Test"
      className="sm:max-w-xl flex flex-col overflow-hidden max-h-[90vh]"
    >
      <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
        <div className="px-6 py-4 overflow-y-auto space-y-4 max-h-[calc(90vh-130px)]">
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Patient <span className="text-rose-500">*</span>
            </Label>
            <Select value={resolvedPatientId} onValueChange={setPatientId}>
              <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                <SelectValue placeholder="Select Patient" />
              </SelectTrigger>
              <SelectContent className="z-[1100]">
                {patients.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.firstName} {p.lastName} ({p.mrn})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Referred By <span className="text-rose-500">*</span>
            </Label>
            <Select value={resolvedPractitionerId} onValueChange={setPractitionerId}>
              <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                <SelectValue placeholder="Select Attending Doctor" />
              </SelectTrigger>
              <SelectContent className="z-[1100]">
                {doctors.map((doc) => (
                  <SelectItem key={doc.id} value={doc.id}>
                    Dr. {doc.firstName} {doc.lastName} ({doc.specialty})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Laboratory Test <span className="text-rose-500">*</span>
            </Label>
            <Select value={resolvedTestId} onValueChange={setTestId}>
              <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                <SelectValue placeholder="Select Diagnostic Test" />
              </SelectTrigger>
              <SelectContent className="z-[1100]">
                {catalogTests.map((t) => {
                  const row = t as unknown as { id?: string; code?: string; name?: string; testName?: string; category?: string };
                  const val = row.id || row.code || "";
                  return (
                    <SelectItem key={val} value={val}>
                      {row.name || row.testName} ({row.category || "Laboratory"})
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                Priority <span className="text-rose-500">*</span>
              </Label>
              <Select value={priority} onValueChange={(val) => setPriority(val as LabTestPriority)}>
                <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent className="z-[1100]">
                  <SelectItem value="Routine">Routine</SelectItem>
                  <SelectItem value="Urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                Order Date <span className="text-rose-500">*</span>
              </Label>
              <Input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="h-9 text-sm rounded-sm" />
            </div>
          </div>

          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Clinical Notes
            </Label>
            <Textarea
              rows={3}
              placeholder="Clinical indication, specimen instructions..."
              value={clinicalNotes}
              onChange={(e) => setClinicalNotes(e.target.value)}
              className="rounded-sm text-sm"
            />
          </div>
        </div>

        <div className="border-t border-slate-200 dark:border-slate-800 px-6 py-3 flex items-center justify-end gap-2 bg-slate-50/50 dark:bg-slate-900/50">
          <Button type="button" variant="outline" size="sm" onClick={onClose} className="rounded-sm text-xs font-medium">
            Cancel
          </Button>
          <Button type="submit" size="sm" className="rounded-sm bg-primary hover:bg-primary-hover text-white text-xs font-medium">
            Order Test
          </Button>
        </div>
      </form>
    </Modal>
  );
};
