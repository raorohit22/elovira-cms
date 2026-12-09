/**
 * @file OrderLabTestModal.tsx
 * @description Modal dialog for ordering a new laboratory diagnostic test wired to PostgreSQL patients, doctors, and lab tests catalogue.
 *
 * @module features/clinical/components/OrderLabTestModal
 */

import React, { useEffect, useState } from "react";
import {
  Modal,
  Button,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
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

  useEffect(() => {
    if (isOpen && !patientId && patients[0]?.id) setPatientId(patients[0].id);
    if (isOpen && !practitionerId && doctors[0]?.id) setPractitionerId(doctors[0].id);
    if (isOpen && !testId && catalogTests[0]) {
      const first = catalogTests[0] as unknown as { id?: string; testCode?: string; code?: string };
      setTestId(first.id || first.testCode || first.code || "");
    }
  }, [isOpen, patientId, patients, practitionerId, doctors, testId, catalogTests]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const doc = doctors.find((d) => d.id === practitionerId);
    const matchedTest = catalogTests.find(
      (t) => ((t as unknown as { id?: string }).id || t.code) === testId,
    ) as unknown as { id?: string; name?: string; testName?: string } | undefined;
    if (!patientId || !testId) return;

    await onOrder({
      patientId,
      practitionerId: practitionerId || undefined,
      referredBy: doc ? `Dr. ${doc.firstName} ${doc.lastName}` : "On-Duty Physician",
      testId,
      testName: matchedTest?.name || matchedTest?.testName || testId,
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
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Patient <span className="text-rose-500">*</span>
            </label>
            <Select value={patientId} onValueChange={setPatientId}>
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
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Referred By <span className="text-rose-500">*</span>
            </label>
            <Select value={practitionerId} onValueChange={setPractitionerId}>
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
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Laboratory Test <span className="text-rose-500">*</span>
            </label>
            <Select value={testId} onValueChange={setTestId}>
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
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                Priority <span className="text-rose-500">*</span>
              </label>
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
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                Order Date <span className="text-rose-500">*</span>
              </label>
              <Input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="h-9 text-sm rounded-sm" />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Clinical Notes
            </label>
            <textarea
              rows={3}
              placeholder="Clinical indication, specimen instructions..."
              value={clinicalNotes}
              onChange={(e) => setClinicalNotes(e.target.value)}
              className="w-full rounded-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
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
