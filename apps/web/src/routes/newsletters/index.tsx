/**
 * @file index.tsx
 * @description Support - Newsletters route wired cleanly to `/clinic/support/newsletters`.
 * @module routes/newsletters/index
 */

import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@elovira/ui";
import { NewslettersTableView } from "@/features/support/newsletters/components/NewslettersTableView";
import { NewsletterModal } from "@/features/support/newsletters/components/NewsletterModal";
import { DeleteNewsletterModal } from "@/features/support/newsletters/components/DeleteNewsletterModal";
import type { NewsletterFormData, NewsletterItem } from "@/features/support/newsletters/types/newsletter";
import { useSupportNewsletters } from "@/lib/hooks/use-cms-support";

export default function NewslettersPage() {
  const { query, create, update, remove } = useSupportNewsletters();
  const newsletters = query.data ?? [];

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNewsletter, setEditingNewsletter] = useState<NewsletterItem | null>(null);
  const [deletingNewsletter, setDeletingNewsletter] = useState<NewsletterItem | null>(null);

  const handleSaveNewsletter = async (data: NewsletterFormData, id?: string) => {
    try {
      if (id) {
        await update.mutateAsync({ id, email: data.email });
        toast.success("Subscriber updated");
      } else {
        await create.mutateAsync({ email: data.email });
        toast.success("Subscriber added");
      }
    } catch {
      toast.error("Failed to save subscriber");
    }
  };

  const handleConfirmDelete = async (id: string) => {
    try {
      await remove.mutateAsync(id);
      toast.success("Subscriber removed");
      setDeletingNewsletter(null);
    } catch {
      toast.error("Failed to delete subscriber");
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Newsletters"
        breadcrumb={[{ title: "Support" }, { title: "Newsletters" }]}
        actions={
          <Button
            size="sm"
            onClick={() => {
              setEditingNewsletter(null);
              setIsModalOpen(true);
            }}
            className="text-xs h-8 px-3 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New Subscriber
          </Button>
        }
      />

      <NewslettersTableView
        data={newsletters}
        onEdit={(n) => {
          setEditingNewsletter(n);
          setIsModalOpen(true);
        }}
        onDelete={setDeletingNewsletter}
      />

      <NewsletterModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        newsletter={editingNewsletter}
        onSave={handleSaveNewsletter}
      />

      <DeleteNewsletterModal
        open={Boolean(deletingNewsletter)}
        onOpenChange={(open) => !open && setDeletingNewsletter(null)}
        newsletter={deletingNewsletter}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
