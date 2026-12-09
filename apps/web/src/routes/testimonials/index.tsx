/**
 * @file index.tsx
 * @description Content - Testimonials route wired cleanly to `/clinic/cms/testimonials`.
 * @module routes/testimonials/index
 */

import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@elovira/ui";
import { TestimonialsTableView } from "@/features/content/testimonials/components/TestimonialsTableView";
import { TestimonialModal } from "@/features/content/testimonials/components/TestimonialModal";
import { DeleteTestimonialModal } from "@/features/content/testimonials/components/DeleteTestimonialModal";
import type { TestimonialFormData, TestimonialItem } from "@/features/content/testimonials/types/testimonial";
import { useCmsTestimonials } from "@/lib/hooks/use-cms-support";

export default function TestimonialsPage() {
  const { query, create, update, remove } = useCmsTestimonials();
  const testimonials = query.data ?? [];

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState<TestimonialItem | null>(null);
  const [deletingTestimonial, setDeletingTestimonial] = useState<TestimonialItem | null>(null);

  const handleSaveTestimonial = async (data: TestimonialFormData, id?: string) => {
    try {
      if (id) {
        await update.mutateAsync({ id, ...data });
        toast.success("Testimonial updated");
      } else {
        await create.mutateAsync({ ...data });
        toast.success("Testimonial added");
      }
    } catch {
      toast.error("Failed to save testimonial");
    }
  };

  const handleConfirmDelete = async (id: string) => {
    try {
      await remove.mutateAsync(id);
      toast.success("Testimonial deleted");
      setDeletingTestimonial(null);
    } catch {
      toast.error("Failed to delete testimonial");
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Testimonials"
        breadcrumb={[{ title: "Content" }, { title: "Testimonials" }]}
        actions={
          <Button
            size="sm"
            onClick={() => {
              setEditingTestimonial(null);
              setIsModalOpen(true);
            }}
            className="text-xs h-8 px-3 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New Testimonial
          </Button>
        }
      />

      <TestimonialsTableView
        data={testimonials}
        onEdit={(t) => {
          setEditingTestimonial(t);
          setIsModalOpen(true);
        }}
        onDelete={setDeletingTestimonial}
      />

      <TestimonialModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        testimonial={editingTestimonial}
        onSave={handleSaveTestimonial}
      />

      <DeleteTestimonialModal
        open={Boolean(deletingTestimonial)}
        onOpenChange={(open) => !open && setDeletingTestimonial(null)}
        testimonial={deletingTestimonial}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
