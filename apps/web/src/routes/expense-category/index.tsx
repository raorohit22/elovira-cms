/**
 * @file index.tsx
 * @description Finance & Accounts - Expense Category route orchestrator matching expense-category.html.
 *
 * Implements:
 * - Enterprise PageHeader with breadcrumbs and "+ Add Category" action button
 * - TanStack DataTable view for categories with search and row action menus
 * - AddExpenseCategoryModal dialog (replaces #add_new_category)
 * - EditExpenseCategoryModal dialog (replaces #edit_new_category)
 * - DeleteConfirmModal dialog (replaces #delete_modal)
 *
 * @module routes/expense-category/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { Plus } from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";

import { ExpenseCategoriesTableView } from "@/features/finance/expenses/components/ExpenseCategoriesTableView";
import { AddExpenseCategoryModal } from "@/features/finance/expenses/components/AddExpenseCategoryModal";
import { EditExpenseCategoryModal } from "@/features/finance/expenses/components/EditExpenseCategoryModal";
import { INITIAL_CATEGORIES } from "@/features/finance/expenses/data/mock-expenses";
import type {
  ExpenseCategory,
  ExpenseCategoryFormData,
} from "@/features/finance/expenses/types/expense";

export const Route = createFileRoute("/expense-category/")({
  component: ExpenseCategoryPage,
});

function adaptApiCategory(c: any): ExpenseCategory {
  return {
    id: c.id,
    name: c.name,
    status: c.status || "Active",
  };
}

function ExpenseCategoryPage() {
  const { data: apiCategories } = useQuery<any[]>({
    queryKey: ["clinic-expense-categories"],
    queryFn: () => apiClient.get<any[]>("/clinic/expenses/categories"),
  });

  const [categories, setCategories] =
    useState<ExpenseCategory[]>(INITIAL_CATEGORIES);

  useEffect(() => {
    if (apiCategories && apiCategories.length > 0) {
      setCategories(apiCategories.map(adaptApiCategory));
    }
  }, [apiCategories]);

  // Modal visibility states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const [selectedCategory, setSelectedCategory] =
    useState<ExpenseCategory | null>(null);

  // Handle Add Category
  const handleAddCategory = (data: ExpenseCategoryFormData) => {
    const newCategory: ExpenseCategory = {
      id: `cat-${Date.now()}`,
      name: data.name,
      status: data.status,
    };

    setCategories((prev) => [newCategory, ...prev]);
  };

  // Handle Edit Category
  const handleSaveCategory = (updated: ExpenseCategory) => {
    setCategories((prev) =>
      prev.map((cat) => (cat.id === updated.id ? updated : cat))
    );
  };

  // Handle Delete Category
  const handleDeleteCategory = () => {
    if (!selectedCategory) return;
    setCategories((prev) =>
      prev.filter((cat) => cat.id !== selectedCategory.id)
    );
    setIsDeleteOpen(false);
    setSelectedCategory(null);
  };

  const handleTriggerEdit = (category: ExpenseCategory) => {
    setSelectedCategory(category);
    setIsEditOpen(true);
  };

  const handleTriggerDelete = (category: ExpenseCategory) => {
    setSelectedCategory(category);
    setIsDeleteOpen(true);
  };

  return (
    <div className="w-full space-y-4">
      {/* Page Header */}
      <PageHeader
        title=""
        breadcrumb={[
          { title: "Finance & Accounts", path: "#" },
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

      {/* TanStack Data Table */}
      <ExpenseCategoriesTableView
        categories={categories}
        onEdit={handleTriggerEdit}
        onDelete={handleTriggerDelete}
      />

      {/* Add Expense Category Modal */}
      <AddExpenseCategoryModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdd={handleAddCategory}
      />

      {/* Edit Expense Category Modal */}
      <EditExpenseCategoryModal
        isOpen={isEditOpen}
        category={selectedCategory}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedCategory(null);
        }}
        onSave={handleSaveCategory}
      />

      {/* Delete Category Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        title="Delete Expense Category"
        description={
          selectedCategory
            ? `Are you sure you want to delete the category "${selectedCategory.name}"?`
            : "Are you sure you want to delete this category?"
        }
        onClose={() => {
          setIsDeleteOpen(false);
          setSelectedCategory(null);
        }}
        onConfirm={handleDeleteCategory}
      />
    </div>
  );
}

export default ExpenseCategoryPage;
