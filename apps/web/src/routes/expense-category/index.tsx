/**
 * @file index.tsx
 * @description Expense Categories directory wired to `/clinic/expenses/categories`.
 * @module routes/expense-category/index
 */

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { PageHeader } from "@/components/common/PageHeader";
import { Button, toast } from "@elovira/ui";
import { AddExpenseCategoryModal } from "@/features/finance/expenses/components/AddExpenseCategoryModal";
import { EditExpenseCategoryModal } from "@/features/finance/expenses/components/EditExpenseCategoryModal";
import { ExpenseCategoriesTableView } from "@/features/finance/expenses/components/ExpenseCategoriesTableView";
import type { ExpenseCategory, ExpenseCategoryFormData } from "@/features/finance/expenses/types/expense";
import { apiClient } from "@/lib/api-client";

function ExpenseCategoryPage() {
  const qc = useQueryClient();
  const { data: categories = [] } = useQuery<ExpenseCategory[]>({
    queryKey: ["clinic-expense-categories"],
    queryFn: () => apiClient.get<ExpenseCategory[]>("/clinic/expenses/categories"),
  });

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory | null>(null);

  const saveMutation = useMutation({
    mutationFn: (payload: { id?: string; name: string; status: "Active" | "Inactive" }) =>
      apiClient.post("/clinic/expenses/categories", payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["clinic-expense-categories"] });
      toast.success("Expense category saved");
    },
    onError: (err) => toast.error((err as { message?: string })?.message || "Failed to save expense category"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/clinic/expenses/categories/${id}`),
    onSuccess: () => {
      setIsDeleteOpen(false);
      setSelectedCategory(null);
      qc.invalidateQueries({ queryKey: ["clinic-expense-categories"] });
      toast.success("Expense category removed");
    },
    onError: (err) => toast.error((err as { message?: string })?.message || "Cannot delete expense category"),
  });

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title=""
        breadcrumb={[
          { title: "Finance & Accounts", path: "#" },
          { title: "Expenses", path: "/expenses" },
          { title: "Expense Category" },
        ]}
        actions={
          <Button
            size="sm"
            onClick={() => setIsAddOpen(true)}
            className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add Category
          </Button>
        }
      />

      <ExpenseCategoriesTableView
        categories={categories}
        onEdit={(cat) => {
          setSelectedCategory(cat);
          setIsEditOpen(true);
        }}
        onDelete={(cat) => {
          setSelectedCategory(cat);
          setIsDeleteOpen(true);
        }}
      />

      <AddExpenseCategoryModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdd={(data: ExpenseCategoryFormData) =>
          saveMutation.mutate({ name: data.name, status: data.status })
        }
      />

      <EditExpenseCategoryModal
        isOpen={isEditOpen}
        category={selectedCategory}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedCategory(null);
        }}
        onSave={(updated) =>
          saveMutation.mutate({ id: updated.id, name: updated.name, status: updated.status })
        }
      />

      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        title="Delete Category"
        description={
          selectedCategory
            ? `Are you sure you want to delete the expense category "${selectedCategory.name}"?`
            : "Are you sure you want to delete this expense category?"
        }
        onClose={() => {
          setIsDeleteOpen(false);
          setSelectedCategory(null);
        }}
        onConfirm={() => selectedCategory && deleteMutation.mutate(selectedCategory.id)}
      />
    </div>
  );
}

export default ExpenseCategoryPage;
