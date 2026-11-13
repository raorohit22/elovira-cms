/**
 * @file index.tsx
 * @description Content - Testimonials route orchestrator matching testimonials.html.
 *
 * Implements:
 * - Clean PageHeader with breadcrumb navigation: "Content / Testimonials"
 * - Clean title with action button "+ Add New Testimonial" aligned at the far right end via `actions` prop
 * - Enterprise TanStack DataTable view with sorting, global search, and pagination
 * - Add, Edit, and Delete testimonial interactive modal flows
 * - Standardized design tokens: rounded-xs tables/modals, rounded-sm buttons, shadow-xs
 * - Downward dropdown menus with position="popper" side="bottom" sideOffset={4}
 *
 * @module routes/testimonials/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { TestimonialsTableView } from "@/features/content/testimonials/components/TestimonialsTableView";
import { TestimonialModal } from "@/features/content/testimonials/components/TestimonialModal";
import { DeleteTestimonialModal } from "@/features/content/testimonials/components/DeleteTestimonialModal";
import { INITIAL_TESTIMONIALS } from "@/features/content/testimonials/data/mock-testimonials";
import type {
  TestimonialItem,
  TestimonialFormData,
} from "@/features/content/testimonials/types/testimonial";

export const Route = createFileRoute("/testimonials/")({
  component: TestimonialsPage,
});

function TestimonialsPage() {
  const [testimonials, setTestimonials] =
    useState<TestimonialItem[]>(INITIAL_TESTIMONIALS);

  // Modal visibility states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTestimonial, setEditingTestimonial] =
    useState<TestimonialItem | null>(null);
  const [deletingTestimonial, setDeletingTestimonial] =
    useState<TestimonialItem | null>(null);

  // Open modal for adding a new testimonial
  const handleAddNewTestimonial = () => {
    setEditingTestimonial(null);
    setIsModalOpen(true);
  };

  // Open modal for editing an existing testimonial
  const handleEditTestimonial = (testimonial: TestimonialItem) => {
    setEditingTestimonial(testimonial);
    setIsModalOpen(true);
  };

  // Open modal for confirming deletion
  const handleDeleteTestimonial = (testimonial: TestimonialItem) => {
    setDeletingTestimonial(testimonial);
  };

  // Save new or updated testimonial record
  const handleSaveTestimonial = (data: TestimonialFormData, id?: string) => {
    if (id) {
      setTestimonials((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                customerName: data.customerName,
                customerAvatar: data.customerAvatar || item.customerAvatar,
                countryCode: data.countryCode,
                email: data.email,
                comment: data.comment,
              }
            : item
        )
      );
    } else {
      const newTestimonial: TestimonialItem = {
        id: `test-${Date.now()}`,
        customerName: data.customerName,
        customerAvatar:
          data.customerAvatar || INITIAL_TESTIMONIALS[0].customerAvatar,
        countryCode: data.countryCode,
        email: data.email,
        comment: data.comment,
        createdOn: new Intl.DateTimeFormat("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }).format(new Date()),
      };
      setTestimonials((prev) => [newTestimonial, ...prev]);
    }
  };

  // Confirm delete handler
  const handleConfirmDelete = (id: string) => {
    setTestimonials((prev) => prev.filter((item) => item.id !== id));
    setDeletingTestimonial(null);
  };

  return (
    <div className="space-y-4">
      {/* Page Header with Breadcrumbs and Add New Testimonial button on the far right end */}
      <PageHeader
        title="Testimonials"
        breadcrumb={[{ title: "Content" }, { title: "Testimonials" }]}
        actions={
          <Button
            size="sm"
            onClick={handleAddNewTestimonial}
            className="text-xs h-8 px-3 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New Testimonial
          </Button>
        }
      />

      {/* Testimonials TanStack Data Table */}
      <TestimonialsTableView
        data={testimonials}
        onEdit={handleEditTestimonial}
        onDelete={handleDeleteTestimonial}
      />

      {/* Add / Edit Testimonial Dialog Modal */}
      <TestimonialModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        testimonial={editingTestimonial}
        onSave={handleSaveTestimonial}
      />

      {/* Delete Confirmation Modal */}
      <DeleteTestimonialModal
        open={Boolean(deletingTestimonial)}
        onOpenChange={(open) => !open && setDeletingTestimonial(null)}
        testimonial={deletingTestimonial}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
