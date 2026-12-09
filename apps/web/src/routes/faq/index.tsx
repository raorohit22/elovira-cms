/**
 * @file index.tsx
 * @description Content - FAQ route wired cleanly to `/clinic/cms/faqs`.
 * @module routes/faq/index
 */

import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@elovira/ui";
import { FaqTableView } from "@/features/content/faq/components/FaqTableView";
import { FaqModal } from "@/features/content/faq/components/FaqModal";
import { DeleteFaqModal } from "@/features/content/faq/components/DeleteFaqModal";
import type { FaqFormData, FaqItem } from "@/features/content/faq/types/faq";
import { useCmsFaqs } from "@/lib/hooks/use-cms-support";

export default function FaqPage() {
  const { query, create, update, remove } = useCmsFaqs();
  const faqs = query.data ?? [];

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<FaqItem | null>(null);
  const [deletingFaq, setDeletingFaq] = useState<FaqItem | null>(null);

  const handleSaveFaq = async (data: FaqFormData, id?: string) => {
    try {
      if (id) {
        await update.mutateAsync({ id, ...data });
        toast.success("FAQ updated");
      } else {
        await create.mutateAsync({ ...data });
        toast.success("FAQ created");
      }
    } catch {
      toast.error("Failed to save FAQ");
    }
  };

  const handleConfirmDelete = async (id: string) => {
    try {
      await remove.mutateAsync(id);
      toast.success("FAQ removed");
      setDeletingFaq(null);
    } catch {
      toast.error("Failed to delete FAQ");
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="FAQ"
        breadcrumb={[{ title: "Content" }, { title: "FAQ" }]}
        actions={
          <Button
            size="sm"
            onClick={() => {
              setEditingFaq(null);
              setIsModalOpen(true);
            }}
            className="text-xs h-8 px-3 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New FAQ
          </Button>
        }
      />

      <FaqTableView
        data={faqs}
        onEdit={(faq) => {
          setEditingFaq(faq);
          setIsModalOpen(true);
        }}
        onDelete={setDeletingFaq}
      />

      <FaqModal open={isModalOpen} onOpenChange={setIsModalOpen} faq={editingFaq} onSave={handleSaveFaq} />

      <DeleteFaqModal
        open={Boolean(deletingFaq)}
        onOpenChange={(open) => !open && setDeletingFaq(null)}
        faq={deletingFaq}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
