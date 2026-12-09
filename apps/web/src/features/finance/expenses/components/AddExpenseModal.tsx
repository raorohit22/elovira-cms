/**
 * @file AddExpenseModal.tsx
 * @description Modal dialog for creating a new clinic expense claim using live categories & staff options.
 * @module features/finance/expenses/components/AddExpenseModal
 */

import React, { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { ExpenseCategory, ExpenseFormData, ExpenseStatus, PaymentMethod } from "../types/expense";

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
  const [expenseName, setExpenseName] = useState("");
  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState<number | "">("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [purchasedById, setPurchasedById] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Bank Transfer");
  const [status, setStatus] = useState<ExpenseStatus>("Approved");

  useEffect(() => {
    if (!category && categories[0]?.name) setCategory(categories[0].name);
    if (!purchasedById && staffOptions[0]?.id) setPurchasedById(staffOptions[0].id);
  }, [categories, staffOptions, category, purchasedById]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expenseName.trim() || amount === "") return;

    await onAdd({
      expenseName: expenseName.trim(),
      category: category || "CONSUMABLES",
      amount: Number(amount) || 0,
      date,
      purchasedById: purchasedById || staffOptions[0]?.id || "staff_system",
      paymentMethod,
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
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">Expense Name *</label>
          <Input placeholder="e.g. Surgical Consumables" value={expenseName} onChange={(e) => setExpenseName(e.target.value)} className="h-9 text-xs" required />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">Category *</label>
            <Select value={category} onValueChange={setCategory}>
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
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">Amount ($) *</label>
            <Input type="number" min="0" step="any" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value === "" ? "" : Number(e.target.value))} className="h-9 text-xs" required />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">Date *</label>
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="h-9 text-xs" required />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">Payment Method *</label>
            <Select value={paymentMethod} onValueChange={(v) => setPaymentMethod(v as PaymentMethod)}>
              <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                <SelectItem value="Debit Card">Debit Card</SelectItem>
                <SelectItem value="Cash">Cash</SelectItem>
                <SelectItem value="Cheque">Cheque</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">Purchased By *</label>
            <Select value={purchasedById} onValueChange={setPurchasedById}>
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
          <Button type="submit" size="sm" className="bg-primary hover:bg-primary-hover text-white text-xs rounded-sm">Add New Expense</Button>
        </div>
      </form>
    </Modal>
  );
};
