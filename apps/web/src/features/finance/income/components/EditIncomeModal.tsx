/**
 * @file EditIncomeModal.tsx
 * @description Dialog modal for editing an existing clinic income record matching #edit_new_income in income.html.
 *
 * Implements:
 * - Pre-filled fields from selected Income item
 * - Interactive validation and state updates
 *
 * @module features/finance/income/components/EditIncomeModal
 */

import React, { useMemo } from "react";
import {
  Modal,
  Button,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Label,
} from "@elovira/ui";
import { useServerDraft } from "@/hooks/useServerDraft";
import { usePatients } from "@/lib/hooks/use-patients";
import type {
  IncomeItem,
  IncomePaymentMethod,
  IncomeStatus,
} from "../types/income";

export interface EditIncomeModalProps {
  isOpen: boolean;
  income: IncomeItem | null;
  onClose: () => void;
  onSave: (updated: IncomeItem) => void;
}

const getInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("") || "PT";

export const EditIncomeModal: React.FC<EditIncomeModalProps> = ({
  isOpen,
  income,
  onClose,
  onSave,
}) => {
  const { data: patients = [] } = usePatients(1, 100);
  const payers = useMemo(
    () =>
      patients.map((p) => ({
        id: p.id,
        name: `${p.firstName} ${p.lastName}`.trim() || p.mrn,
        avatar: "",
        role: p.mrn || "Patient",
      })),
    [patients],
  );

  const baseIncome = useMemo(
    () => ({
      incomeName: income?.incomeName ?? "",
      amount: (income?.amount ?? "") as number | "",
      date: income?.date ?? "",
      receivedFromId: income?.receivedFrom.id ?? "",
      paymentMethod: income?.paymentMethod ?? ("PayPal" as IncomePaymentMethod),
      status: income?.status ?? ("Received" as IncomeStatus),
    }),
    [income],
  );
  const [form, setForm] = useServerDraft(baseIncome, `${income?.id ?? ""}-${isOpen}`);
  const { incomeName, amount, date, receivedFromId, paymentMethod, status } = form;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!income || !incomeName.trim() || amount === "") return;

    const matchedPayer =
      payers.find((p) => p.id === receivedFromId) ||
      income.receivedFrom;

    onSave({
      ...income,
      incomeName: incomeName.trim(),
      amount: Number(amount) || 0,
      date,
      receivedFrom: matchedPayer,
      paymentMethod,
      status,
    });

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Income"
      className="sm:max-w-lg"
      bodyClassName="p-5 max-h-[85vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Income Name */}
        <div className="space-y-1.5">
          <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Income Name <span className="text-rose-500">*</span>
          </Label>
          <Input
            type="text"
            value={incomeName}
            onChange={(e) => setForm((p) => ({ ...p, incomeName: e.target.value }))}
            className="h-9 text-xs"
            required
          />
        </div>

        {/* Amount & Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Amount ($) <span className="text-rose-500">*</span>
            </Label>
            <Input
              type="number"
              min="0"
              step="any"
              value={amount}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  amount: e.target.value === "" ? "" : Number(e.target.value),
                }))
              }
              className="h-9 text-xs"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Date <span className="text-rose-500">*</span>
            </Label>
            <Input
              type="text"
              placeholder="e.g. 30 Apr 2025"
              value={date}
              onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
              className="h-9 text-xs"
              required
            />
          </div>
        </div>

        {/* Received From */}
        <div className="space-y-1.5">
          <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Received From <span className="text-rose-500">*</span>
          </Label>
          <Select
            value={receivedFromId}
            onValueChange={(val) => setForm((p) => ({ ...p, receivedFromId: val }))}
          >
            <SelectTrigger className="h-9 text-xs">
              <SelectValue placeholder="Select Patient / Client" />
            </SelectTrigger>
            <SelectContent>
              {payers.map((payer) => (
                <SelectItem key={payer.id} value={payer.id} className="text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-[10px] font-bold flex items-center justify-center shrink-0">
                      {getInitials(payer.name)}
                    </span>
                    <span>{payer.name}</span>
                    <span className="text-slate-400 text-[11px]">
                      ({payer.role})
                    </span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Payment Method & Status */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Payment Method <span className="text-rose-500">*</span>
            </Label>
            <Select
              value={paymentMethod}
              onValueChange={(val) =>
                setForm((p) => ({ ...p, paymentMethod: val as IncomePaymentMethod }))
              }
            >
              <SelectTrigger className="h-9 text-xs">
                <SelectValue placeholder="Select Method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PayPal" className="text-xs">
                  PayPal
                </SelectItem>
                <SelectItem value="Debit Card" className="text-xs">
                  Debit Card
                </SelectItem>
                <SelectItem value="Cheque" className="text-xs">
                  Cheque
                </SelectItem>
                <SelectItem value="Cash" className="text-xs">
                  Cash
                </SelectItem>
                <SelectItem value="Bank Transfer" className="text-xs">
                  Bank Transfer
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Status <span className="text-rose-500">*</span>
            </Label>
            <Select
              value={status}
              onValueChange={(val) => setForm((p) => ({ ...p, status: val as IncomeStatus }))}
            >
              <SelectTrigger className="h-9 text-xs">
                <SelectValue placeholder="Select Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Received" className="text-xs">
                  Received
                </SelectItem>
                <SelectItem value="Pending" className="text-xs">
                  Pending
                </SelectItem>
                <SelectItem value="Failed" className="text-xs">
                  Failed
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="text-xs rounded-sm"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="bg-primary hover:bg-primary-hover text-white text-xs rounded-sm shadow-xs"
          >
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
};
