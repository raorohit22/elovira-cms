/**
 * @file AddExpenseModal.tsx
 * @description Dialog modal for creating a new hospital expense item matching #add_new_expense in expenses.html.
 *
 * Implements:
 * - Expense Name input
 * - Category selection dropdown
 * - Numeric Amount and Date pickers
 * - Staff selector with avatar preview for Purchased By
 * - Payment Method and Expense Status selectors
 *
 * @module features/finance/expenses/components/AddExpenseModal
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
  ExpenseFormData,
  ExpenseStatus,
  PaymentMethod,
} from "../types/expense";
import {
  INITIAL_CATEGORIES,
  MOCK_PURCHASERS,
} from "../data/mock-expenses";

export interface AddExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (data: ExpenseFormData) => void;
}

export const AddExpenseModal: React.FC<AddExpenseModalProps> = ({
  isOpen,
  onClose,
  onAdd,
}) => {
  const [expenseName, setExpenseName] = useState("");
  const [category, setCategory] = useState(INITIAL_CATEGORIES[0]?.name || "Medical Supplies");
  const [amount, setAmount] = useState<number | "">("");
  const [date, setDate] = useState("2025-05-01");
  const [purchasedById, setPurchasedById] = useState(MOCK_PURCHASERS[0]?.id || "staff-01");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("PayPal");
  const [status, setStatus] = useState<ExpenseStatus>("Approved");

  const resetForm = () => {
    setExpenseName("");
    setCategory(INITIAL_CATEGORIES[0]?.name || "Medical Supplies");
    setAmount("");
    setDate("2025-05-01");
    setPurchasedById(MOCK_PURCHASERS[0]?.id || "staff-01");
    setPaymentMethod("PayPal");
    setStatus("Approved");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expenseName.trim() || amount === "") return;

    onAdd({
      expenseName: expenseName.trim(),
      category,
      amount: Number(amount) || 0,
      date,
      purchasedById,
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
      title="New Expense"
      className="sm:max-w-lg"
      bodyClassName="p-5 max-h-[85vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Expense Name */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Expense Name <span className="text-rose-500">*</span>
          </label>
          <Input
            type="text"
            placeholder="e.g. Gloves & Masks"
            value={expenseName}
            onChange={(e) => setExpenseName(e.target.value)}
            className="h-9 text-xs"
            required
          />
        </div>

        {/* Category & Amount */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Category <span className="text-rose-500">*</span>
            </label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="h-9 text-xs">
                <SelectValue placeholder="Select Category" />
              </SelectTrigger>
              <SelectContent>
                {INITIAL_CATEGORIES.map((cat) => (
                  <SelectItem key={cat.id} value={cat.name} className="text-xs">
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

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
        </div>

        {/* Date & Payment Method */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Payment Method <span className="text-rose-500">*</span>
            </label>
            <Select
              value={paymentMethod}
              onValueChange={(val) => setPaymentMethod(val as PaymentMethod)}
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
        </div>

        {/* Purchased By Staff */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Purchased By <span className="text-rose-500">*</span>
          </label>
          <Select value={purchasedById} onValueChange={setPurchasedById}>
            <SelectTrigger className="h-9 text-xs">
              <SelectValue placeholder="Select Staff Member" />
            </SelectTrigger>
            <SelectContent>
              {MOCK_PURCHASERS.map((staff) => (
                <SelectItem key={staff.id} value={staff.id} className="text-xs">
                  <div className="flex items-center gap-2">
                    <img
                      src={staff.avatar}
                      alt={staff.name}
                      className="w-5 h-5 rounded-full object-cover"
                    />
                    <span>{staff.name}</span>
                    <span className="text-slate-400 text-[11px]">
                      ({staff.role})
                    </span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Status */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Status <span className="text-rose-500">*</span>
          </label>
          <Select
            value={status}
            onValueChange={(val) => setStatus(val as ExpenseStatus)}
          >
            <SelectTrigger className="h-9 text-xs">
              <SelectValue placeholder="Select Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Approved" className="text-xs">
                Approved
              </SelectItem>
              <SelectItem value="Pending" className="text-xs">
                Pending
              </SelectItem>
              <SelectItem value="Rejected" className="text-xs">
                Rejected
              </SelectItem>
              <SelectItem value="New" className="text-xs">
                New
              </SelectItem>
            </SelectContent>
          </Select>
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
            Add New Expense
          </Button>
        </div>
      </form>
    </Modal>
  );
};
