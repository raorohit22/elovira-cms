/**
 * @file EditExpenseModal.tsx
 * @description Modal dialog for editing an existing expense claim using live categories & staff options.
 * @module features/finance/expenses/components/EditExpenseModal
 */

import React, { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { ExpenseCategory, ExpenseItem, ExpenseStatus, PaymentMethod } from "../types/expense";
import type { StaffOption } from "./AddExpenseModal";

export interface EditExpenseModalProps {
  isOpen: boolean;
  expense: ExpenseItem | null;
  categories: ExpenseCategory[];
  staffOptions: StaffOption[];
  onClose: () => void;
  onSave: (updated: ExpenseItem) => Promise<void> | void;
}

export const EditExpenseModal: React.FC<EditExpenseModalProps> = ({
  isOpen,
  expense,
  categories,
  staffOptions,
  onClose,
  onSave,
}) => {
  const [expenseName, setExpenseName] = useState("");
  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState<number | "">("");
  const [purchasedById, setPurchasedById] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Bank Transfer");
  const [status, setStatus] = useState<ExpenseStatus>("Approved");

  useEffect(() => {
    if (!expense) return;
    setExpenseName(expense.expenseName);
    setCategory(expense.category);
    setAmount(expense.amount);
    setPurchasedById(expense.purchasedBy.id);
    setPaymentMethod(expense.paymentMethod);
    setStatus(expense.status);
  }, [expense]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expense || !expenseName.trim() || amount === "") return;
    const matched = staffOptions.find((s) => s.id === purchasedById);

    await onSave({
      ...expense,
      expenseName: expenseName.trim(),
      category,
      amount: Number(amount) || 0,
      purchasedBy: matched ? { id: matched.id, name: matched.name, avatar: "" } : expense.purchasedBy,
      paymentMethod,
      status,
    });
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Expense" className="sm:max-w-lg" bodyClassName="p-5 max-h-[85vh] overflow-y-auto">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">Expense Name *</label>
          <Input value={expenseName} onChange={(e) => setExpenseName(e.target.value)} className="h-9 text-xs" required />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">Category *</label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.name} className="text-xs">{cat.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">Amount ($) *</label>
            <Input type="number" min="0" step="any" value={amount} onChange={(e) => setAmount(e.target.value === "" ? "" : Number(e.target.value))} className="h-9 text-xs" required />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">Purchased By *</label>
            <Select value={purchasedById} onValueChange={setPurchasedById}>
              <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                {staffOptions.map((s) => (
                  <SelectItem key={s.id} value={s.id} className="text-xs">{s.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">Status *</label>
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
          <Button type="submit" size="sm" className="bg-primary hover:bg-primary-hover text-white text-xs rounded-sm">Save Changes</Button>
        </div>
      </form>
    </Modal>
  );
};
