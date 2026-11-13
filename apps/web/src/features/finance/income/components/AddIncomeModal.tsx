/**
 * @file AddIncomeModal.tsx
 * @description Dialog modal for creating a new hospital income record matching #add_new_income in income.html.
 *
 * Implements:
 * - Income Name text input
 * - Numeric Amount and Date input
 * - Client / Patient selector with avatar for Received From
 * - Payment Method and Income Status selectors
 *
 * @module features/finance/income/components/AddIncomeModal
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
import type {
  IncomeFormData,
  IncomePaymentMethod,
  IncomeStatus,
} from "../types/income";
import { MOCK_INCOME_PAYERS } from "../data/mock-income";

export interface AddIncomeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (data: IncomeFormData) => void;
}

export const AddIncomeModal: React.FC<AddIncomeModalProps> = ({
  isOpen,
  onClose,
  onAdd,
}) => {
  const [incomeName, setIncomeName] = useState("");
  const [amount, setAmount] = useState<number | "">("");
  const [date, setDate] = useState("2025-05-01");
  const [receivedFromId, setReceivedFromId] = useState(
    MOCK_INCOME_PAYERS[0]?.id || "payer-01"
  );
  const [paymentMethod, setPaymentMethod] =
    useState<IncomePaymentMethod>("PayPal");
  const [status, setStatus] = useState<IncomeStatus>("Received");

  const resetForm = () => {
    setIncomeName("");
    setAmount("");
    setDate("2025-05-01");
    setReceivedFromId(MOCK_INCOME_PAYERS[0]?.id || "payer-01");
    setPaymentMethod("PayPal");
    setStatus("Received");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!incomeName.trim() || amount === "") return;

    onAdd({
      incomeName: incomeName.trim(),
      amount: Number(amount) || 0,
      date,
      receivedFromId,
      paymentMethod,
      status,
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
      title="New Income"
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
            placeholder="e.g. General Consultation"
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
              placeholder="e.g. 800"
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
              type="date"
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
            onClick={() => {
              resetForm();
              onClose();
            }}
            className="text-xs rounded-sm"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="bg-primary hover:bg-primary-hover text-white text-xs rounded-sm shadow-xs"
          >
            Add New Income
          </Button>
        </div>
      </form>
    </Modal>
  );
};
