/**
 * @file index.tsx
 * @description Support - Contact Messages route orchestrator matching contact-messages.html.
 *
 * Implements:
 * - Clean PageHeader with breadcrumb navigation: "Support / Contact Messages"
 * - Clean title with action button "+ Add New Message" aligned at the far right end via `actions` prop
 * - Enterprise TanStack DataTable view with sorting, global search, and pagination
 * - Add, Edit, and Delete contact message interactive modal flows
 * - Standardized design tokens: rounded-xs tables/modals, rounded-sm buttons, shadow-xs
 * - Downward dropdown menus with position="popper" side="bottom" sideOffset={4}
 *
 * @module routes/contact-messages/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { ContactMessagesTableView } from "@/features/support/contact-messages/components/ContactMessagesTableView";
import { ContactMessageModal } from "@/features/support/contact-messages/components/ContactMessageModal";
import { DeleteContactMessageModal } from "@/features/support/contact-messages/components/DeleteContactMessageModal";
import { INITIAL_CONTACT_MESSAGES } from "@/features/support/contact-messages/data/mock-contact-messages";
import type {
  ContactMessageItem,
  ContactMessageFormData,
} from "@/features/support/contact-messages/types/contact-message";

export const Route = createFileRoute("/contact-messages/")({
  component: ContactMessagesPage,
});

function ContactMessagesPage() {
  const [messages, setMessages] = useState<ContactMessageItem[]>(
    INITIAL_CONTACT_MESSAGES
  );

  // Modal visibility states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMessage, setEditingMessage] =
    useState<ContactMessageItem | null>(null);
  const [deletingMessage, setDeletingMessage] =
    useState<ContactMessageItem | null>(null);

  // Open modal for adding a new contact message
  const handleAddNewMessage = () => {
    setEditingMessage(null);
    setIsModalOpen(true);
  };

  // Open modal for editing an existing contact message
  const handleEditMessage = (message: ContactMessageItem) => {
    setEditingMessage(message);
    setIsModalOpen(true);
  };

  // Open modal for confirming deletion
  const handleDeleteMessage = (message: ContactMessageItem) => {
    setDeletingMessage(message);
  };

  // Save new or updated contact message record
  const handleSaveMessage = (data: ContactMessageFormData, id?: string) => {
    if (id) {
      setMessages((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                name: data.name,
                avatar: data.avatar || item.avatar,
                email: data.email,
                phone: data.phone,
                message: data.message,
              }
            : item
        )
      );
    } else {
      const newMessage: ContactMessageItem = {
        id: `msg-${Date.now()}`,
        name: data.name,
        avatar: data.avatar || INITIAL_CONTACT_MESSAGES[0].avatar,
        email: data.email,
        phone: data.phone,
        message: data.message,
        createdOn: new Intl.DateTimeFormat("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }).format(new Date()),
      };
      setMessages((prev) => [newMessage, ...prev]);
    }
  };

  // Confirm delete handler
  const handleConfirmDelete = (id: string) => {
    setMessages((prev) => prev.filter((item) => item.id !== id));
    setDeletingMessage(null);
  };

  return (
    <div className="space-y-4">
      {/* Page Header with Breadcrumbs and Add New Message button at the far right end */}
      <PageHeader
        title="Contact Messages"
        breadcrumb={[{ title: "Support" }, { title: "Contact Messages" }]}
        actions={
          <Button
            size="sm"
            onClick={handleAddNewMessage}
            className="text-xs h-8 px-3 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New Message
          </Button>
        }
      />

      {/* Contact Messages TanStack Data Table */}
      <ContactMessagesTableView
        data={messages}
        onEdit={handleEditMessage}
        onDelete={handleDeleteMessage}
      />

      {/* Add / Edit Contact Message Dialog Modal */}
      <ContactMessageModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        message={editingMessage}
        onSave={handleSaveMessage}
      />

      {/* Delete Confirmation Modal */}
      <DeleteContactMessageModal
        open={Boolean(deletingMessage)}
        onOpenChange={(open) => !open && setDeletingMessage(null)}
        message={deletingMessage}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
