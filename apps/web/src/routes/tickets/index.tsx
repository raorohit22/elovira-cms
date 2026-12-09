/**
 * @file index.tsx
 * @description Support - Tickets route wired cleanly to `/clinic/support/tickets`.
 * @module routes/tickets/index
 */

import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@elovira/ui";
import { TicketsTableView } from "@/features/support/tickets/components/TicketsTableView";
import { TicketModal } from "@/features/support/tickets/components/TicketModal";
import { DeleteTicketModal } from "@/features/support/tickets/components/DeleteTicketModal";
import type { TicketFormData, TicketItem } from "@/features/support/tickets/types/ticket";
import { useSupportTickets } from "@/lib/hooks/use-cms-support";

export default function TicketsPage() {
  const { query, create, update, remove } = useSupportTickets();
  const tickets = query.data ?? [];

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTicket, setEditingTicket] = useState<TicketItem | null>(null);
  const [deletingTicket, setDeletingTicket] = useState<TicketItem | null>(null);

  const handleSaveTicket = async (data: TicketFormData, id?: string) => {
    try {
      if (id) {
        await update.mutateAsync({ id, ...data });
        toast.success("Support ticket updated");
      } else {
        await create.mutateAsync({ ...data });
        toast.success("Support ticket created");
      }
    } catch {
      toast.error("Failed to save support ticket");
    }
  };

  const handleConfirmDelete = async (id: string) => {
    try {
      await remove.mutateAsync(id);
      toast.success("Support ticket removed");
      setDeletingTicket(null);
    } catch {
      toast.error("Failed to delete support ticket");
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Tickets"
        breadcrumb={[{ title: "Support" }, { title: "Tickets" }]}
        actions={
          <Button
            size="sm"
            onClick={() => {
              setEditingTicket(null);
              setIsModalOpen(true);
            }}
            className="text-xs h-8 px-3 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New Ticket
          </Button>
        }
      />

      <TicketsTableView
        data={tickets}
        onEdit={(t) => {
          setEditingTicket(t);
          setIsModalOpen(true);
        }}
        onDelete={setDeletingTicket}
      />

      <TicketModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        ticket={editingTicket}
        onSave={handleSaveTicket}
      />

      <DeleteTicketModal
        open={Boolean(deletingTicket)}
        onOpenChange={(open) => !open && setDeletingTicket(null)}
        ticket={deletingTicket}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
