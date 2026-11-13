/**
 * @file index.tsx
 * @description Content - FAQ route orchestrator matching faq.html.
 *
 * Implements:
 * - Clean PageHeader with breadcrumb navigation: "Content / FAQ"
 * - Clean title with action button "+ Add New FAQ" aligned at the far right end via `actions` prop
 * - Enterprise TanStack DataTable view with sorting, global search, and pagination
 * - Add, Edit, and Delete FAQ interactive modal flows
 * - Standardized design tokens: rounded-xs tables/modals, rounded-sm buttons, shadow-xs
 * - Downward dropdown menus with position="popper" side="bottom" sideOffset={4}
 *
 * @module routes/faq/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { FaqTableView } from "@/features/content/faq/components/FaqTableView";
import { FaqModal } from "@/features/content/faq/components/FaqModal";
import { DeleteFaqModal } from "@/features/content/faq/components/DeleteFaqModal";
import { INITIAL_FAQS } from "@/features/content/faq/data/mock-faq";
import type { FaqItem, FaqFormData } from "@/features/content/faq/types/faq";

export const Route = createFileRoute("/faq/")({
  component: FaqPage,
});

function FaqPage() {
  const [faqs, setFaqs] = useState<FaqItem[]>(INITIAL_FAQS);

  // Modal visibility states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<FaqItem | null>(null);
  const [deletingFaq, setDeletingFaq] = useState<FaqItem | null>(null);

  // Open modal for adding a new FAQ
  const handleAddNewFaq = () => {
    setEditingFaq(null);
    setIsModalOpen(true);
  };

  // Open modal for editing an existing FAQ
  const handleEditFaq = (faq: FaqItem) => {
    setEditingFaq(faq);
    setIsModalOpen(true);
  };

  // Open modal for confirming deletion
  const handleDeleteFaq = (faq: FaqItem) => {
    setDeletingFaq(faq);
  };

  // Save new or updated FAQ record
  const handleSaveFaq = (data: FaqFormData, id?: string) => {
    if (id) {
      setFaqs((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                category: data.category,
                question: data.question,
                answer: data.answer,
              }
            : item
        )
      );
    } else {
      const newFaq: FaqItem = {
        id: `faq-${Date.now()}`,
        category: data.category,
        question: data.question,
        answer: data.answer,
      };
      setFaqs((prev) => [newFaq, ...prev]);
    }
  };

  // Confirm delete handler
  const handleConfirmDelete = (id: string) => {
    setFaqs((prev) => prev.filter((item) => item.id !== id));
    setDeletingFaq(null);
  };

  return (
    <div className="space-y-4">
      {/* Page Header with Breadcrumbs and Add New FAQ button on the far right end */}
      <PageHeader
        title="FAQ"
        breadcrumb={[{ title: "Content" }, { title: "FAQ" }]}
        actions={
          <Button
            size="sm"
            onClick={handleAddNewFaq}
            className="text-xs h-8 px-3 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New FAQ
          </Button>
        }
      />

      {/* FAQ TanStack Data Table */}
      <FaqTableView
        data={faqs}
        onEdit={handleEditFaq}
        onDelete={handleDeleteFaq}
      />

      {/* Add / Edit FAQ Dialog Modal */}
      <FaqModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        faq={editingFaq}
        onSave={handleSaveFaq}
      />

      {/* Delete Confirmation Modal */}
      <DeleteFaqModal
        open={Boolean(deletingFaq)}
        onOpenChange={(open) => !open && setDeletingFaq(null)}
        faq={deletingFaq}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
