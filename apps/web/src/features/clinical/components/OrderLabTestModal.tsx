/**
 * @file OrderLabTestModal.tsx
 * @description Modal dialog for ordering a new laboratory diagnostic test.
 * Replaces the original drawer (#order_lab_test) with a standardized enterprise centered Modal.
 *
 * @module features/clinical/components/OrderLabTestModal
 */

import React, { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { CLINICAL_PATIENTS, CLINICAL_DOCTORS } from "../data/mock-clinical";
import type { LabTestPriority, OrderLabTestFormData } from "../types/clinical";

export interface OrderLabTestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOrder: (formData: OrderLabTestFormData) => void;
}

export const OrderLabTestModal: React.FC<OrderLabTestModalProps> = ({
  isOpen,
  onClose,
  onOrder,
}) => {
  const [patientId, setPatientId] = useState(CLINICAL_PATIENTS[0]?.id || "");
  const [referredBy, setReferredBy] = useState(CLINICAL_DOCTORS[0]?.name || "");
  const [testName, setTestName] = useState("Complete Blood Count (CBC)");
  const [priority, setPriority] = useState<LabTestPriority>("Routine");
  const [date, setDate] = useState(() => {
    const today = new Date();
    return `${today.getDate()} ${today.toLocaleString("en-US", { month: "short" })} ${today.getFullYear()}`;
  });
  const [clinicalNotes, setClinicalNotes] = useState("");

  const resetForm = () => {
    setPatientId(CLINICAL_PATIENTS[0]?.id || "");
    setReferredBy(CLINICAL_DOCTORS[0]?.name || "");
    setTestName("Complete Blood Count (CBC)");
    setPriority("Routine");
    const today = new Date();
    setDate(`${today.getDate()} ${today.toLocaleString("en-US", { month: "short" })} ${today.getFullYear()}`);
    setClinicalNotes("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId || !testName.trim()) return;

    onOrder({
      patientId,
      referredBy,
      testName: testName.trim(),
      priority,
      date,
      clinicalNotes: clinicalNotes.trim(),
    });

    resetForm();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        resetForm();
        onClose();
      }}
      title="Order Lab Test"
      className="sm:max-w-xl flex flex-col overflow-hidden max-h-[90vh]"
    >
      <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
        <div className="px-6 py-4 overflow-y-auto space-y-4 max-h-[calc(90vh-130px)]">
          {/* Patient Selection */}
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Patient <span className="text-rose-500">*</span>
            </label>
            <Select value={patientId} onValueChange={setPatientId}>
              <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                <SelectValue placeholder="Select Patient" />
              </SelectTrigger>
              <SelectContent className="z-[1100]">
                {CLINICAL_PATIENTS.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    <div className="flex items-center gap-2">
                      <Avatar className="w-5 h-5 rounded-full shrink-0">
                        <AvatarImage src={p.avatar} alt={p.name} />
                        <AvatarFallback className="text-[10px]">
                          {p.name.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span>{p.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Referred By */}
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Referred By <span className="text-rose-500">*</span>
            </label>
            <Select value={referredBy} onValueChange={setReferredBy}>
              <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                <SelectValue placeholder="Select Doctor" />
              </SelectTrigger>
              <SelectContent className="z-[1100]">
                {CLINICAL_DOCTORS.map((doc) => (
                  <SelectItem key={doc.id} value={doc.name}>
                    {doc.name} ({doc.department})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Test Type */}
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Test Type <span className="text-rose-500">*</span>
            </label>
            <Select value={testName} onValueChange={setTestName}>
              <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                <SelectValue placeholder="Select Test" />
              </SelectTrigger>
              <SelectContent className="z-[1100]">
                <SelectItem value="Complete Blood Count (CBC)">Complete Blood Count (CBC)</SelectItem>
                <SelectItem value="Lipid Profile">Lipid Profile</SelectItem>
                <SelectItem value="Thyroid Function Test">Thyroid Function Test</SelectItem>
                <SelectItem value="Blood Glucose (Fasting)">Blood Glucose (Fasting)</SelectItem>
                <SelectItem value="Urinalysis">Urinalysis</SelectItem>
                <SelectItem value="Liver Function Panel">Liver Function Panel</SelectItem>
                <SelectItem value="Renal Function Test">Renal Function Test</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Priority & Date Grid */}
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
                Date <span className="text-rose-500">*</span>
              </label>
              <Input
                required
                placeholder="dd/mm/yyyy"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-9 text-sm rounded-sm"
              />
            </div>
          </div>

          {/* Clinical Notes */}
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Clinical Notes
            </label>
            <textarea
              rows={4}
              placeholder="Enter clinical notes, symptoms, or special instructions..."
              value={clinicalNotes}
              onChange={(e) => setClinicalNotes(e.target.value)}
              className="w-full rounded-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary min-h-[100px] resize-y"
            />
          </div>
        </div>

        {/* Modal Footer */}
        <div className="border-t border-slate-200 dark:border-slate-800 px-6 py-3 flex items-center justify-end gap-2 bg-slate-50/50 dark:bg-slate-900/50">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              resetForm();
              onClose();
            }}
            className="rounded-sm text-xs font-medium"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="rounded-sm bg-primary hover:bg-primary-hover text-white text-xs font-medium"
          >
            Order Test
          </Button>
        </div>
      </form>
    </Modal>
  );
};
