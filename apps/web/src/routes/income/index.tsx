/**
 * @file index.tsx
 * @description Finance & Accounts - Income directory route orchestrator matching income.html.
 *
 * Implements:
 * - Enterprise PageHeader with breadcrumb navigation and "+ New Income" action button
 * - TanStack DataTable view with multi-select checkboxes, search, sorting, and row action menus
 * - AddIncomeModal dialog (replaces #add_new_income)
 * - EditIncomeModal dialog (replaces #edit_new_income)
 * - DeleteConfirmModal dialog (replaces #delete_modal)
 *
 * @module routes/income/index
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

import { IncomeTableView } from "@/features/finance/income/components/IncomeTableView";
import { AddIncomeModal } from "@/features/finance/income/components/AddIncomeModal";
import { EditIncomeModal } from "@/features/finance/income/components/EditIncomeModal";
import {
  INITIAL_INCOME,
  MOCK_INCOME_PAYERS,
} from "@/features/finance/income/data/mock-income";
import type {
  IncomeItem,
  IncomeFormData,
} from "@/features/finance/income/types/income";

export const Route = createFileRoute("/income/")({
  component: IncomePage,
});

function adaptApiInvoiceToIncome(inv: any): IncomeItem {
  return {
    id: inv.id,
    incomeName: "Clinical Consultation & Diagnostic Services",
    receivedFrom: {
      id: inv.patientId || "pat_01",
      name: inv.patientName || "Eleanor Vance",
      avatar: "",
    },
    date: inv.dueDate ? format(new Date(inv.dueDate), "dd MMM yyyy") : "14 Feb 2026",
    amount: Number(inv.totalAmount || inv.total_amount || 0),
    paymentMethod: "Bank Transfer",
    status: inv.status === "PAID" ? "Received" : "Pending",
  };
}

function IncomePage() {
  const { data: apiInvoices } = useQuery<any[]>({
    queryKey: ["clinic-invoices"],
    queryFn: () => apiClient.get<any[]>("/clinic/invoices"),
  });

  const [incomeRecords, setIncomeRecords] =
    useState<IncomeItem[]>(INITIAL_INCOME);

  useEffect(() => {
    if (apiInvoices && apiInvoices.length > 0) {
      setIncomeRecords(apiInvoices.map(adaptApiInvoiceToIncome));
    }
  }, [apiInvoices]);

  // Modal visibility states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const [selectedIncome, setSelectedIncome] = useState<IncomeItem | null>(null);

  // Handle Add Income
  const handleAddIncome = (data: IncomeFormData) => {
    const matchedPayer =
      MOCK_INCOME_PAYERS.find((p) => p.id === data.receivedFromId) ||
      MOCK_INCOME_PAYERS[0];

    const newIncome: IncomeItem = {
      id: `inc-${Date.now()}`,
      incomeName: data.incomeName,
      amount: data.amount,
      date: data.date,
      receivedFrom: matchedPayer,
      paymentMethod: data.paymentMethod,
      status: data.status,
    };

    setIncomeRecords((prev) => [newIncome, ...prev]);
  };

  // Handle Edit Income
  const handleSaveIncome = (updated: IncomeItem) => {
    setIncomeRecords((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
  };

  // Handle Delete Income
  const handleDeleteIncome = () => {
    if (!selectedIncome) return;
    setIncomeRecords((prev) =>
      prev.filter((item) => item.id !== selectedIncome.id)
    );
    setIsDeleteOpen(false);
    setSelectedIncome(null);
  };

  const handleTriggerEdit = (income: IncomeItem) => {
    setSelectedIncome(income);
    setIsEditOpen(true);
  };

  const handleTriggerDelete = (income: IncomeItem) => {
    setSelectedIncome(income);
    setIsDeleteOpen(true);
  };

  return (
    <div className="w-full space-y-4">
      {/* Page Header */}
      <PageHeader
        title=""
        breadcrumb={[
          { title: "Finance & Accounts", path: "#" },
          { title: "Income" },
        ]}
        actions={
          <Button
            size="sm"
            onClick={() => setIsAddOpen(true)}
            className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            New Income
          </Button>
        }
      />

      {/* TanStack Data Table */}
      <IncomeTableView
        incomeRecords={incomeRecords}
        onEdit={handleTriggerEdit}
        onDelete={handleTriggerDelete}
      />

      {/* Add Income Modal */}
      <AddIncomeModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdd={handleAddIncome}
      />

      {/* Edit Income Modal */}
      <EditIncomeModal
        isOpen={isEditOpen}
        income={selectedIncome}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedIncome(null);
        }}
        onSave={handleSaveIncome}
      />

      {/* Delete Income Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        title="Delete Income"
        description={
          selectedIncome
            ? `Are you sure you want to delete the income record "${selectedIncome.incomeName}"?`
            : "Are you sure you want to delete this income record?"
        }
        onClose={() => {
          setIsDeleteOpen(false);
          setSelectedIncome(null);
        }}
        onConfirm={handleDeleteIncome}
      />
    </div>
  );
}

export default IncomePage;
