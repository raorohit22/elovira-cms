/**
 * @file index.tsx
 * @description Finance & Accounts - Expenses directory route orchestrator matching expenses.html.
 *
 * Implements:
 * - Enterprise PageHeader with breadcrumb navigation and "+ New Expense" action button
 * - TanStack DataTable view with multi-select checkboxes, search, sorting, and row action menus
 * - AddExpenseModal dialog (replaces #add_new_expense)
 * - EditExpenseModal dialog (replaces #edit_new_expense)
 * - DeleteConfirmModal dialog (replaces #delete_modal)
 *
 * @module routes/expenses/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { format } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { Plus } from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";

import { ExpensesTableView } from "@/features/finance/expenses/components/ExpensesTableView";
import { AddExpenseModal } from "@/features/finance/expenses/components/AddExpenseModal";
import { EditExpenseModal } from "@/features/finance/expenses/components/EditExpenseModal";
import {
  INITIAL_EXPENSES,
  MOCK_PURCHASERS,
} from "@/features/finance/expenses/data/mock-expenses";
import type {
  ExpenseItem,
  ExpenseFormData,
} from "@/features/finance/expenses/types/expense";

export const Route = createFileRoute("/expenses/")({
  component: ExpensesPage,
});

function adaptApiExpense(e: any): ExpenseItem {
  return {
    id: e.id,
    expenseName: e.purpose || "Medical supplies replenishment",
    category: e.category || "Medical Consumables",
    purchasedBy: {
      id: e.claimant_staff_id,
      name: e.claimant_name,
      avatar: "",
    },
    date: e.created_at ? format(new Date(e.created_at), "dd MMM yyyy") : "10 Feb 2026",
    amount: Number(e.total_amount || 0),
    paymentMethod: "Bank Transfer",
    status: e.status === "APPROVED" || e.status === "DISBURSED" ? "Approved" : "Pending",
  };
}

function ExpensesPage() {
  const { data: apiExpenses } = useQuery<any[]>({
    queryKey: ["clinic-expenses"],
    queryFn: () => apiClient.get<any[]>("/clinic/expenses"),
  });

  const [expenses, setExpenses] = useState<ExpenseItem[]>(INITIAL_EXPENSES);

  useEffect(() => {
    if (apiExpenses && apiExpenses.length > 0) {
      setExpenses(apiExpenses.map(adaptApiExpense));
    }
  }, [apiExpenses]);

  // Modal visibility states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const [selectedExpense, setSelectedExpense] = useState<ExpenseItem | null>(
    null
  );

  // Handle Add Expense
  const handleAddExpense = (data: ExpenseFormData) => {
    const matchedStaff =
      MOCK_PURCHASERS.find((p) => p.id === data.purchasedById) ||
      MOCK_PURCHASERS[0];

    const newExpense: ExpenseItem = {
      id: `exp-${Date.now()}`,
      expenseName: data.expenseName,
      category: data.category,
      amount: data.amount,
      date: data.date,
      purchasedBy: matchedStaff,
      paymentMethod: data.paymentMethod,
      status: data.status,
    };

    setExpenses((prev) => [newExpense, ...prev]);
  };

  // Handle Edit Expense
  const handleSaveExpense = (updated: ExpenseItem) => {
    setExpenses((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
  };

  // Handle Delete Expense
  const handleDeleteExpense = () => {
    if (!selectedExpense) return;
    setExpenses((prev) =>
      prev.filter((item) => item.id !== selectedExpense.id)
    );
    setIsDeleteOpen(false);
    setSelectedExpense(null);
  };

  const handleTriggerEdit = (expense: ExpenseItem) => {
    setSelectedExpense(expense);
    setIsEditOpen(true);
  };

  const handleTriggerDelete = (expense: ExpenseItem) => {
    setSelectedExpense(expense);
    setIsDeleteOpen(true);
  };

  return (
    <div className="w-full space-y-4">
      {/* Page Header */}
      <PageHeader
        title=""
        breadcrumb={[
          { title: "Finance & Accounts", path: "#" },
          { title: "Expenses" },
        ]}
        actions={
          <Button
            size="sm"
            onClick={() => setIsAddOpen(true)}
            className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            New Expense
          </Button>
        }
      />

      {/* TanStack Data Table */}
      <ExpensesTableView
        expenses={expenses}
        onEdit={handleTriggerEdit}
        onDelete={handleTriggerDelete}
      />

      {/* Add Expense Modal */}
      <AddExpenseModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdd={handleAddExpense}
      />

      {/* Edit Expense Modal */}
      <EditExpenseModal
        isOpen={isEditOpen}
        expense={selectedExpense}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedExpense(null);
        }}
        onSave={handleSaveExpense}
      />

      {/* Delete Expense Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        title="Delete Expense"
        description={
          selectedExpense
            ? `Are you sure you want to delete the expense "${selectedExpense.expenseName}"?`
            : "Are you sure you want to delete this expense item?"
        }
        onClose={() => {
          setIsDeleteOpen(false);
          setSelectedExpense(null);
        }}
        onConfirm={handleDeleteExpense}
      />
    </div>
  );
}

export default ExpensesPage;
