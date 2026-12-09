/**
 * @file NewClaimModal.tsx
 * @description Centered Dialog modal for creating a new insurance claim with standardized design tokens.
 *
 * Implements:
 * - Patient selection dropdown
 * - Related Invoice association
 * - Insurance Provider selection & policy number entry
 * - Claim amount and diagnosis inputs
 * - Supporting documents file upload dropzone
 * - Design tokens: rounded-xs and shadow-xs across inputs and action buttons
 *
 * @module features/finance/insurance-claims/components/NewClaimModal
 */

import React, { useEffect, useMemo, useState } from "react";
import { UploadCloud, Send } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  Button,
  Input,
  Label,
  Textarea,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@elovira/ui";
import { usePatients } from "@/lib/hooks/use-patients";
import { useInvoices, type Invoice } from "@/lib/hooks/use-billing";
import type { InsuranceProvider, NewClaimFormData } from "../types/claim";

export interface NewClaimModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: NewClaimFormData) => Promise<void> | void;
}

const INSURER_OPTIONS = [
  "BlueShield Health",
  "MediCare Plus",
  "SecureLife Insurance",
];

const EMPTY_FORM: NewClaimFormData = {
  patientId: "",
  relatedInvoice: "",
  insurer: INSURER_OPTIONS[0],
  policyNumber: "",
  amount: "",
  diagnosis: "",
};

export const NewClaimModal: React.FC<NewClaimModalProps> = ({
  open,
  onOpenChange,
  onSubmit,
}) => {
  const { data: patients = [] } = usePatients(1, 100);
  const { data: invoiceResp } = useInvoices(1, 100);
  const invoices = useMemo<Invoice[]>(
    () =>
      Array.isArray(invoiceResp)
        ? invoiceResp
        : (invoiceResp as { data?: Invoice[] } | undefined)?.data || [],
    [invoiceResp],
  );

  const [formData, setFormData] = useState<NewClaimFormData>(EMPTY_FORM);

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      patientId: prev.patientId || patients[0]?.id || "",
      relatedInvoice: prev.relatedInvoice || invoices[0]?.id || "",
    }));
  }, [patients, invoices]);

  const filteredInvoices = useMemo(
    () =>
      formData.patientId
        ? invoices.filter((inv) => inv.patientId === formData.patientId)
        : invoices,
    [invoices, formData.patientId],
  );
  const invoiceChoices = filteredInvoices.length > 0 ? filteredInvoices : invoices;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(formData);
    onOpenChange(false);
    setFormData({
      ...EMPTY_FORM,
      patientId: patients[0]?.id || "",
      relatedInvoice: invoices[0]?.id || "",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full sm:max-w-xl max-h-[90vh] p-0 flex flex-col overflow-hidden rounded-xs border border-slate-200 dark:border-slate-800 shadow-xs">
        <DialogHeader className="p-5 border-b border-slate-100 dark:border-slate-800">
          <DialogTitle className="text-base font-bold text-slate-900 dark:text-white">
            New Insurance Claim
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Submit a new insurance reimbursement claim for patient care.
          </DialogDescription>
        </DialogHeader>

        <form
          id="new-claim-form"
          onSubmit={handleSubmit}
          className="p-5 space-y-4 overflow-y-auto max-h-[calc(90vh-140px)]"
        >
          {/* Patient */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Patient <span className="text-rose-500">*</span>
            </Label>
            <Select
              value={formData.patientId}
              onValueChange={(val) => setFormData((prev) => ({ ...prev, patientId: val }))}
            >
              <SelectTrigger className="w-full text-xs h-9 rounded-xs">
                <SelectValue placeholder="Select Patient" />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                {patients.map((pat) => (
                  <SelectItem key={pat.id} value={pat.id}>
                    {`${pat.firstName} ${pat.lastName}`.trim() || pat.mrn}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Related Invoice */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Related Invoice
            </Label>
            <Select
              value={formData.relatedInvoice}
              onValueChange={(val) => setFormData((prev) => ({ ...prev, relatedInvoice: val }))}
            >
              <SelectTrigger className="w-full text-xs h-9 rounded-xs">
                <SelectValue placeholder="Select Invoice" />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                {invoiceChoices.map((inv) => (
                  <SelectItem key={inv.id} value={inv.id}>
                    {inv.invoiceNumber} - ${Number(inv.totalAmount || 0).toLocaleString()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Insurance Provider */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Insurance Provider <span className="text-rose-500">*</span>
            </Label>
            <Select
              value={formData.insurer}
              onValueChange={(val) =>
                setFormData((prev) => ({ ...prev, insurer: val as InsuranceProvider }))
              }
            >
              <SelectTrigger className="w-full text-xs h-9 rounded-xs">
                <SelectValue placeholder="Select Provider" />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                {INSURER_OPTIONS.map((provider) => (
                  <SelectItem key={provider} value={provider}>
                    {provider}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Policy Number and Claim Amount */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Policy Number <span className="text-rose-500">*</span>
              </Label>
              <Input
                className="text-xs h-9 rounded-xs shadow-xs"
                placeholder="POL-000000"
                value={formData.policyNumber}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, policyNumber: e.target.value }))
                }
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Claim Amount <span className="text-rose-500">*</span>
              </Label>
              <Input
                className="text-xs h-9 rounded-xs shadow-xs"
                placeholder="0.00"
                type="number"
                value={formData.amount}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, amount: e.target.value }))
                }
                required
              />
            </div>
          </div>

          {/* Diagnosis / Treatment */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Diagnosis / Treatment
            </Label>
            <Textarea
              className="text-xs min-h-[75px] rounded-xs shadow-xs"
              placeholder="Enter diagnostic notes and treatment justification..."
              value={formData.diagnosis}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, diagnosis: e.target.value }))
              }
            />
          </div>

          {/* Supporting Documents dropzone */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Supporting Documents
            </Label>
            <div className="border border-dashed border-slate-300 dark:border-slate-700 rounded-xs p-4 text-center bg-slate-50/50 dark:bg-slate-900/50">
              <div className="w-9 h-9 rounded-xs bg-primary/10 text-primary mx-auto flex items-center justify-center mb-2">
                <UploadCloud className="w-5 h-5" />
              </div>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-0.5">
                Drag & drop files here
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2">
                Invoice, medical report, prescription (PDF/JPG)
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="text-xs h-7 bg-white dark:bg-slate-800 rounded-xs shadow-xs"
              >
                Browse Files
              </Button>
            </div>
          </div>
        </form>

        <DialogFooter className="p-4 border-t border-slate-100 dark:border-slate-800 flex flex-row justify-end gap-2 bg-slate-50/50 dark:bg-slate-900/30">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="text-xs h-8 rounded-xs shadow-xs"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="new-claim-form"
            size="sm"
            className="text-xs h-8 gap-1.5 bg-primary text-white rounded-xs shadow-xs"
          >
            <Send className="w-3.5 h-3.5" />
            Submit Claim
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
