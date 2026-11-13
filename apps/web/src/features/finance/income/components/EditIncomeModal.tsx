/**
 * @file EditIncomeModal.tsx
 * @description Dialog modal for editing an existing hospital income record matching #edit_new_income in income.html.
 *
 * Implements:
 * - Pre-filled fields from selected Income item
 * - Interactive validation and state updates
 *
 * @module features/finance/income/components/EditIncomeModal
 */

import React, { useEffect, useState } from "react";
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
import type {
  IncomeItem,
  IncomePaymentMethod,
  IncomeStatus,
} from "../types/income";
import { MOCK_INCOME_PAYERS } from "../data/mock-income";

export interface EditIncomeModalProps {
  isOpen: boolean;
  income: IncomeItem | null;
  onClose: () => void;
  onSave: (updated: IncomeItem) => void;
}

export const EditIncomeModal: React.FC<EditIncomeModalProps> = ({
  isOpen,
  income,
  onClose,
  onSave,
}) => {
  const [incomeName, setIncomeName] = useState("");
  const [amount, setAmount] = useState<number | "">("");
  const [date, setDate] = useState("");
  const [receivedFromId, setReceivedFromId] = useState("");
  const [paymentMethod, setPaymentMethod] =
    useState<IncomePaymentMethod>("PayPal");
  const [status, setStatus] = useState<IncomeStatus>("Received");

  useEffect(() => {
    if (income) {
      setIncomeName(income.incomeName);
      setAmount(income.amount);
      setDate(income.date);
      setReceivedFromId(income.receivedFrom.id);
      setPaymentMethod(income.paymentMethod);
      setStatus(income.status);
    }
  }, [income]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!income || !incomeName.trim() || amount === "") return;

    const matchedPayer =
      MOCK_INCOME_PAYERS.find((p) => p.id === receivedFromId) ||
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
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Income Name <span className="text-rose-500">*</span>
          </label>
          <Input
            type="text"
            value={incomeName}
            onChange={(e) => setIncomeName(e.target.value)}
            className="h-9 text-xs"
            required
          />
        </div>

        {/* Amount & Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Amount ($) <span className="text-rose-500">*</span>
            </label>
            <Input
              type="number"
              min="0"
              step="any"
              value={amount}
              onChange={(e) =>
                setAmount(e.target.value === "" ? "" : Number(e.target.value))
              }
              className="h-9 text-xs"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Date <span className="text-rose-500">*</span>
            </label>
            <Input
              type="text"
              placeholder="e.g. 30 Apr 2025"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-9 text-xs"
              required
            />
          </div>
        </div>

        {/* Received From */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Received From <span className="text-rose-500">*</span>
          </label>
          <Select value={receivedFromId} onValueChange={setReceivedFromId}>
            <SelectTrigger className="h-9 text-xs">
              <SelectValue placeholder="Select Patient / Client" />
            </SelectTrigger>
            <SelectContent>
              {MOCK_INCOME_PAYERS.map((payer) => (
                <SelectItem key={payer.id} value={payer.id} className="text-xs">
                  <div className="flex items-center gap-2">
                    <img
                      src={payer.avatar}
                      alt={payer.name}
                      className="w-5 h-5 rounded-full object-cover"
                    />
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
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Payment Method <span className="text-rose-500">*</span>
            </label>
            <Select
              value={paymentMethod}
              onValueChange={(val) =>
                setPaymentMethod(val as IncomePaymentMethod)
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
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Status <span className="text-rose-500">*</span>
            </label>
            <Select
              value={status}
              onValueChange={(val) => setStatus(val as IncomeStatus)}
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
