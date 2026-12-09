/**
 * @file index.tsx
 * @description Clinic Operational Expenses directory wired to PostgreSQL `/clinic/expenses`.
 * @module routes/expenses/index
 */

import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { AddExpenseModal, type StaffOption } from "@/features/finance/expenses/components/AddExpenseModal";
import { EditExpenseModal } from "@/features/finance/expenses/components/EditExpenseModal";
import { ExpensesTableView } from "@/features/finance/expenses/components/ExpensesTableView";
import type { ExpenseCategory, ExpenseFormData, ExpenseItem } from "@/features/finance/expenses/types/expense";
import { apiClient } from "@/lib/api-client";

export const Route = createFileRoute("/expenses/")({
  component: ExpensesPage,
});

interface ApiExpenseRow {
  id: string;
  claimant_staff_id: string;
  claimant_name: string;
  category: string;
  total_amount: string | number;
  purpose: string;
  status: string;
  created_at: string;
}

function adaptApiExpense(e: ApiExpenseRow): ExpenseItem {
  const statusMap: Record<string, ExpenseItem["status"]> = {
    APPROVED: "Approved",
    DISBURSED: "Approved",
    REJECTED: "Rejected",
  };
  return {
    id: e.id,
    expenseName: e.purpose || "Clinic Expense",
    category: e.category || "CONSUMABLES",
    purchasedBy: {
      id: e.claimant_staff_id,
      name: e.claimant_name,
      avatar: "",
    },
    date: e.created_at ? format(new Date(e.created_at), "dd MMM yyyy") : "",
    amount: Number(e.total_amount || 0),
    paymentMethod: "Bank Transfer",
    status: statusMap[e.status] || "Pending",
  };
}

function ExpensesPage() {
  const qc = useQueryClient();
  const { data: apiExpenses = [] } = useQuery<ApiExpenseRow[]>({
    queryKey: ["clinic-expenses"],
    queryFn: () => apiClient.get<ApiExpenseRow[]>("/clinic/expenses"),
  });
  const { data: apiCategories = [] } = useQuery<ExpenseCategory[]>({
    queryKey: ["clinic-expense-categories"],
    queryFn: () => apiClient.get<ExpenseCategory[]>("/clinic/expenses/categories"),
  });
  const { data: apiStaff = [] } = useQuery<Array<{ id: string; first_name: string; last_name: string; designation?: string }>>({
    queryKey: ["clinic-staff"],
    queryFn: () => apiClient.get("/clinic/staff"),
  });

  const expenses: ExpenseItem[] = apiExpenses.map(adaptApiExpense);
  const staffOptions: StaffOption[] = apiStaff.map((s) => ({
    id: s.id,
    name: `${s.first_name || ""} ${s.last_name || ""}`.trim() || s.id,
    role: s.designation,
  }));

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<ExpenseItem | null>(null);

  const createMutation = useMutation({
    mutationFn: (data: ExpenseFormData) => {
      const staff = staffOptions.find((s) => s.id === data.purchasedById);
      const statusMap: Record<string, string> = { Approved: "APPROVED", Rejected: "REJECTED" };
      return apiClient.post("/clinic/expenses", {
        purpose: data.expenseName,
        category: data.category,
        claimantName: staff?.name || "Clinic Administrator",
        claimantStaffId: staff?.id || "staff_system",
        totalAmount: data.amount,
        status: statusMap[data.status] || "SUBMITTED",
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["clinic-expenses"] });
      toast.success("Expense recorded");
    },
    onError: () => toast.error("Failed to record expense"),
  });

  const updateMutation = useMutation({
    mutationFn: (updated: ExpenseItem) => {
      const statusMap: Record<string, string> = { Approved: "APPROVED", Rejected: "REJECTED" };
      return apiClient.patch(`/clinic/expenses/${updated.id}`, {
        purpose: updated.expenseName,
        category: updated.category,
        claimantName: updated.purchasedBy.name,
        totalAmount: updated.amount,
        status: statusMap[updated.status] || "SUBMITTED",
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["clinic-expenses"] });
      toast.success("Expense updated");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/clinic/expenses/${id}`),
    onSuccess: () => {
      setIsDeleteOpen(false);
      setSelectedExpense(null);
      qc.invalidateQueries({ queryKey: ["clinic-expenses"] });
      toast.success("Expense deleted");
    },
  });

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title=""
        breadcrumb={[{ title: "Finance & Accounts", path: "#" }, { title: "Expenses" }]}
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

      <ExpensesTableView
        expenses={expenses}
        onEdit={(exp) => {
          setSelectedExpense(exp);
          setIsEditOpen(true);
        }}
        onDelete={(exp) => {
          setSelectedExpense(exp);
          setIsDeleteOpen(true);
        }}
      />

      <AddExpenseModal
        isOpen={isAddOpen}
        categories={apiCategories}
        staffOptions={staffOptions}
        onClose={() => setIsAddOpen(false)}
        onAdd={(data) => createMutation.mutate(data)}
      />

      <EditExpenseModal
        isOpen={isEditOpen}
        expense={selectedExpense}
        categories={apiCategories}
        staffOptions={staffOptions}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedExpense(null);
        }}
        onSave={(updated) => updateMutation.mutate(updated)}
      />

      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        title="Delete Expense"
        description={
          selectedExpense
            ? `Are you sure you want to delete "${selectedExpense.expenseName}"?`
            : "Are you sure you want to delete this expense item?"
        }
        onClose={() => {
          setIsDeleteOpen(false);
          setSelectedExpense(null);
        }}
        onConfirm={() => selectedExpense && deleteMutation.mutate(selectedExpense.id)}
      />
    </div>
  );
}

export default ExpensesPage;
