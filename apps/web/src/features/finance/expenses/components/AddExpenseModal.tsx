/**
 * @file AddExpenseModal.tsx
 * @description Modal dialog for creating a new clinic expense claim using live categories & staff options.
 * @module features/finance/expenses/components/AddExpenseModal
 */

import React, { useState } from "react";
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
import type { ExpenseCategory, ExpenseFormData, ExpenseStatus, PaymentMethod } from "../types/expense";
import { mergeCurrentOption, usePaymentMethodOptions } from "@/lib/hooks/use-master-options";

export interface StaffOption {
  id: string;
  name: string;
  role?: string;
}

export interface AddExpenseModalProps {
  isOpen: boolean;
  categories: ExpenseCategory[];
  staffOptions: StaffOption[];
  onClose: () => void;
  onAdd: (data: ExpenseFormData) => Promise<void> | void;
}

export const AddExpenseModal: React.FC<AddExpenseModalProps> = ({
  isOpen,
  categories,
  staffOptions,
  onClose,
  onAdd,
}) => {
  const { options: paymentMethodMasterOpts } = usePaymentMethodOptions();
  const [expenseName, setExpenseName] = useState("");
  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState<number | "">("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [purchasedById, setPurchasedById] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("" as PaymentMethod);
  const [status, setStatus] = useState<ExpenseStatus>("Approved");

  const resolvedCategory = category || categories[0]?.name || "";
  const resolvedPurchasedById = purchasedById || staffOptions[0]?.id || "";
  const resolvedPaymentMethod = (paymentMethod || paymentMethodMasterOpts[0]?.label || "") as PaymentMethod;
  const paymentMethodOptions = mergeCurrentOption(
    paymentMethodMasterOpts.map((p) => ({ value: p.label, label: p.label })),
    resolvedPaymentMethod,
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expenseName.trim() || amount === "") return;

    await onAdd({
      expenseName: expenseName.trim(),
      category: resolvedCategory || "CONSUMABLES",
      amount: Number(amount) || 0,
      date,
      purchasedById: resolvedPurchasedById || "staff_system",
      paymentMethod: resolvedPaymentMethod || ("Cash" as PaymentMethod),
      status,
    });
    setExpenseName("");
    setAmount("");
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="New Expense" className="sm:max-w-lg" bodyClassName="p-5 max-h-[85vh] overflow-y-auto">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Expense Name *</Label>
          <Input placeholder="e.g. Surgical Consumables" value={expenseName} onChange={(e) => setExpenseName(e.target.value)} className="h-9 text-xs" required />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Category *</Label>
            <Select value={resolvedCategory} onValueChange={setCategory}>
              <SelectTrigger className="h-9 text-xs">
                <SelectValue placeholder="Select Category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.name} className="text-xs">
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Amount ($) *</Label>
            <Input type="number" min="0" step="any" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value === "" ? "" : Number(e.target.value))} className="h-9 text-xs" required />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Date *</Label>
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="h-9 text-xs" required />
          </div>

          <div className="space-y-1.5">
            <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Payment Method *</Label>
            <Select value={resolvedPaymentMethod} onValueChange={(v) => setPaymentMethod(v as PaymentMethod)}>
              <SelectTrigger className="h-9 text-xs"><SelectValue placeholder="Select Method" /></SelectTrigger>
              <SelectContent>
                {paymentMethodOptions.map((pm) => (
                  <SelectItem key={pm.value} value={pm.value}>{pm.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Purchased By *</Label>
            <Select value={resolvedPurchasedById} onValueChange={setPurchasedById}>
              <SelectTrigger className="h-9 text-xs">
                <SelectValue placeholder="Select Staff" />
              </SelectTrigger>
              <SelectContent>
                {staffOptions.map((staff) => (
                  <SelectItem key={staff.id} value={staff.id} className="text-xs">
                    {staff.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Status *</Label>
            <Select value={status} onValueChange={(v) => setStatus(v as ExpenseStatus)}>
              <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Approved">Approved</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <Button type="button" variant="outline" size="sm" onClick={onClose} className="text-xs rounded-sm">Cancel</Button>
          <Button type="submit" size="sm" className="bg-primary hover:bg-primary-hover text-white text-xs rounded-sm">Add New Expense</Button>
        </div>
      </form>
    </Modal>
  );
};
