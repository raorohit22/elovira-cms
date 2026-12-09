/**
 * @file index.tsx
 * @description Support - Contact Messages route wired cleanly to `/clinic/support/contact-messages`.
 * @module routes/contact-messages/index
 */

import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@elovira/ui";
import { ContactMessagesTableView } from "@/features/support/contact-messages/components/ContactMessagesTableView";
import { ContactMessageModal } from "@/features/support/contact-messages/components/ContactMessageModal";
import { DeleteContactMessageModal } from "@/features/support/contact-messages/components/DeleteContactMessageModal";
import type { ContactMessageFormData, ContactMessageItem } from "@/features/support/contact-messages/types/contact-message";
import { useSupportContactMessages } from "@/lib/hooks/use-cms-support";

export default function ContactMessagesPage() {
  const { query, create, update, remove } = useSupportContactMessages();
  const messages = query.data ?? [];

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMessage, setEditingMessage] = useState<ContactMessageItem | null>(null);
  const [deletingMessage, setDeletingMessage] = useState<ContactMessageItem | null>(null);

  const handleSaveMessage = async (data: ContactMessageFormData, id?: string) => {
    try {
      if (id) {
        await update.mutateAsync({ id, ...data });
        toast.success("Message updated");
      } else {
        await create.mutateAsync({ ...data });
        toast.success("Contact message recorded");
      }
    } catch {
      toast.error("Failed to save contact message");
    }
  };

  const handleConfirmDelete = async (id: string) => {
    try {
      await remove.mutateAsync(id);
      toast.success("Contact message deleted");
      setDeletingMessage(null);
    } catch {
      toast.error("Failed to delete contact message");
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Contact Messages"
        breadcrumb={[{ title: "Support" }, { title: "Contact Messages" }]}
        actions={
          <Button
            size="sm"
            onClick={() => {
              setEditingMessage(null);
              setIsModalOpen(true);
            }}
            className="text-xs h-8 px-3 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New Message
          </Button>
        }
      />

      <ContactMessagesTableView
        data={messages}
        onEdit={(m) => {
          setEditingMessage(m);
          setIsModalOpen(true);
        }}
        onDelete={setDeletingMessage}
      />

      <ContactMessageModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        message={editingMessage}
        onSave={handleSaveMessage}
      />

      <DeleteContactMessageModal
        open={Boolean(deletingMessage)}
        onOpenChange={(open) => !open && setDeletingMessage(null)}
        message={deletingMessage}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
