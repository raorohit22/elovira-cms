/**
 * @file InvoiceForm.tsx
 * @description Live billing invoice authoring form with patient lookup, tariff autofill,
 * regional GST/VAT tax calculation, and automatic General Ledger posting.
 * @module features/invoices/components/InvoiceForm
 */

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiClient } from "@/lib/api-client";
import { useCreateInvoice } from "@/lib/hooks/use-billing";
import { usePatients } from "@/lib/hooks/use-patients";
import {
  InvoiceLineItemsTable,
  type LineItemDraft,
} from "./InvoiceLineItemsTable";

export interface InvoiceFormProps {
  mode: "add" | "edit";
  initialData?: {
    patientId?: string;
    notes?: string;
  };
  onSave?: () => void;
  onCancel?: () => void;
}

export const InvoiceForm: React.FC<InvoiceFormProps> = ({
  mode,
  initialData,
  onSave,
  onCancel,
}) => {
  const { data: patients = [] } = usePatients();
  const createInvoice = useCreateInvoice();

  const [patientId, setPatientId] = useState(initialData?.patientId || "");
  const [countryCode, setCountryCode] = useState("IN");
  const [fromState, setFromState] = useState("KA");
  const [toState, setToState] = useState("KA");
  const [hsnSacCode, setHsnSacCode] = useState("999311");
  const [dueDate, setDueDate] = useState(() =>
    new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
  );
  const [discountPercent, setDiscountPercent] = useState(0);
  const [notes, setNotes] = useState(initialData?.notes || "");
  const [taxAmount, setTaxAmount] = useState(0);
  const [taxSummary, setTaxSummary] = useState("0%");
  const [items, setItems] = useState<LineItemDraft[]>([
    {
      id: "line-1",
      itemType: "CONSULTATION",
      itemCode: "CONS-STD",
      description: "Clinical Consultation",
      unitPrice: 150,
      quantity: 1,
    },
  ]);

  useEffect(() => {
    if (!patientId && patients[0]?.id) {
      setPatientId(patients[0].id);
    }
  }, [patients, patientId]);

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.unitPrice || 0) * Number(item.quantity || 1),
    0,
  );
  const discountAmount = Math.round(subtotal * (discountPercent / 100) * 100) / 100;
  const taxableSubtotal = Math.max(0, Math.round((subtotal - discountAmount) * 100) / 100);
  const totalAmount = Math.round((taxableSubtotal + taxAmount) * 100) / 100;

  useEffect(() => {
    let active = true;
    if (taxableSubtotal <= 0 || countryCode === "EXEMPT") {
      setTaxAmount(0);
      setTaxSummary("0% (Exempt)");
      return;
    }

    apiClient
      .post<{ totalTax: number; taxLines: Array<{ ruleName: string; rate: number }> }>(
        "/regional/calculate-tax",
        { countryCode, subtotal: taxableSubtotal, fromState, toState, hsnSacCode },
      )
      .then((res) => {
        if (!active) return;
        setTaxAmount(res.totalTax || 0);
        setTaxSummary(res.taxLines.map((l) => l.ruleName).join(" + ") || "Calculated");
      })
      .catch(() => {
        if (!active) return;
        setTaxAmount(0);
      });

    return () => {
      active = false;
    };
  }, [taxableSubtotal, countryCode, fromState, toState, hsnSacCode]);

  const updateItem = (id: string, patch: Partial<LineItemDraft>) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId) {
      toast.error("Please select a patient");
      return;
    }
    try {
      await createInvoice.mutateAsync({
        patientId,
        items: items.map((it) => ({
          itemType: it.itemType,
          itemCode: it.itemCode,
          description: it.description,
          quantity: Number(it.quantity) || 1,
          unitPrice: Number(it.unitPrice) || 0,
        })),
        discountAmount,
        taxAmount,
        countryCode: countryCode === "EXEMPT" ? undefined : countryCode,
        fromState,
        toState,
        hsnSacCode,
        dueDate,
      });
      toast.success("Invoice created and posted to General Ledger");
      onSave?.();
    } catch {
      toast.error("Failed to create invoice");
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm shadow-xs">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800">
        <h5 className="font-bold m-0 text-slate-900 dark:text-white text-lg">
          {mode === "add" ? "Create Clinical Invoice" : "Edit Clinical Invoice"}
        </h5>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-slate-800 dark:text-slate-200 text-xs font-medium mb-1.5">
              Patient <span className="text-red-500">*</span>
            </label>
            <Select value={patientId} onValueChange={setPatientId}>
              <SelectTrigger className="w-full h-9 text-xs">
                <SelectValue placeholder="Select Patient" />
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
            <label className="block text-slate-800 dark:text-slate-200 text-xs font-medium mb-1.5">
              Tax Jurisdiction (GST/VAT)
            </label>
            <Select value={countryCode} onValueChange={setCountryCode}>
              <SelectTrigger className="w-full h-9 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="IN">India GST (IN)</SelectItem>
                <SelectItem value="AE">UAE VAT 5% (AE)</SelectItem>
                <SelectItem value="SA">KSA VAT 15% (SA)</SelectItem>
                <SelectItem value="US">US Sales Tax 10%</SelectItem>
                <SelectItem value="EXEMPT">Tax Exempt Healthcare (0%)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-slate-800 dark:text-slate-200 text-xs font-medium mb-1.5">
              Due Date
            </label>
            <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="h-9 text-xs" />
          </div>

          {countryCode === "IN" && (
            <>
              <div>
                <label className="block text-slate-800 dark:text-slate-200 text-xs font-medium mb-1.5">
                  Clinic State (Origin)
                </label>
                <Input value={fromState} onChange={(e) => setFromState(e.target.value.toUpperCase())} className="h-9 text-xs font-mono" />
              </div>
              <div>
                <label className="block text-slate-800 dark:text-slate-200 text-xs font-medium mb-1.5">
                  Patient State (Place of Supply)
                </label>
                <Input value={toState} onChange={(e) => setToState(e.target.value.toUpperCase())} className="h-9 text-xs font-mono" />
              </div>
              <div>
                <label className="block text-slate-800 dark:text-slate-200 text-xs font-medium mb-1.5">
                  HSN / SAC Code
                </label>
                <Input value={hsnSacCode} onChange={(e) => setHsnSacCode(e.target.value)} className="h-9 text-xs font-mono" />
              </div>
            </>
          )}
        </div>

        <InvoiceLineItemsTable
          items={items}
          onUpdate={updateItem}
          onAdd={() =>
            setItems((prev) => [
              ...prev,
              {
                id: `line-${Date.now()}`,
                itemType: "LAB",
                itemCode: "LAB-GEN",
                description: "Diagnostic Panel",
                unitPrice: 80,
                quantity: 1,
              },
            ])
          }
          onRemove={(id) =>
            setItems((prev) => prev.filter((item) => item.id !== id))
          }
        />

        <div className="flex flex-col md:flex-row justify-between gap-6">
          <div className="flex-1">
            <label className="block text-slate-800 dark:text-slate-200 text-xs font-medium mb-1.5">
              Billing Notes
            </label>
            <Textarea rows={3} placeholder="Clinical or billing notes..." value={notes} onChange={(e) => setNotes(e.target.value)} className="text-xs" />
          </div>

          <div className="w-full md:w-[320px] space-y-2 text-xs border border-slate-200 dark:border-slate-800 rounded-sm p-4 bg-slate-50/50 dark:bg-slate-900/50">
            <div className="flex justify-between">
              <span className="text-slate-500">Subtotal</span>
              <span className="font-semibold">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Discount (%)</span>
              <Input type="number" min="0" max="100" value={discountPercent} onChange={(e) => setDiscountPercent(Number(e.target.value) || 0)} className="w-20 h-7 text-xs text-right" />
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Tax ({taxSummary})</span>
              <span className="font-semibold">${taxAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-800 text-sm font-bold">
              <span>Total Payable</span>
              <span>${totalAmount.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
          <Button type="button" variant="outline" size="sm" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={createInvoice.isPending} className="bg-primary text-white">
            {createInvoice.isPending ? "Saving..." : "Save & Post Invoice"}
          </Button>
        </div>
      </form>
    </div>
  );
};
