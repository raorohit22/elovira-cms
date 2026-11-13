/**
 * @file index.tsx
 * @description Support - Tickets route orchestrator matching tickets.html.
 *
 * Implements:
 * - Clean PageHeader with breadcrumb navigation: "Support / Tickets"
 * - Clean title with action button "+ Add New Ticket" aligned at the far right end via `actions` prop
 * - Enterprise TanStack DataTable view with sorting, global search, and pagination
 * - Add, Edit, and Delete ticket interactive modal flows
 * - Standardized design tokens: rounded-xs tables/modals, rounded-sm buttons, shadow-xs
 * - Downward dropdown menus with position="popper" side="bottom" sideOffset={4}
 *
 * @module routes/tickets/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { TicketsTableView } from "@/features/support/tickets/components/TicketsTableView";
import { TicketModal } from "@/features/support/tickets/components/TicketModal";
import { DeleteTicketModal } from "@/features/support/tickets/components/DeleteTicketModal";
import { INITIAL_TICKETS } from "@/features/support/tickets/data/mock-tickets";
import type {
  TicketItem,
  TicketFormData,
} from "@/features/support/tickets/types/ticket";

export const Route = createFileRoute("/tickets/")({
  component: TicketsPage,
});

function TicketsPage() {
  const [tickets, setTickets] = useState<TicketItem[]>(INITIAL_TICKETS);

  // Modal visibility states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTicket, setEditingTicket] = useState<TicketItem | null>(null);
  const [deletingTicket, setDeletingTicket] = useState<TicketItem | null>(null);

  // Open modal for adding a new ticket
  const handleAddNewTicket = () => {
    setEditingTicket(null);
    setIsModalOpen(true);
  };

  // Open modal for editing an existing ticket
  const handleEditTicket = (ticket: TicketItem) => {
    setEditingTicket(ticket);
    setIsModalOpen(true);
  };

  // Open modal for confirming deletion
  const handleDeleteTicket = (ticket: TicketItem) => {
    setDeletingTicket(ticket);
  };

  // Save new or updated ticket record
  const handleSaveTicket = (data: TicketFormData, id?: string) => {
    if (id) {
      setTickets((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                createdBy: data.createdBy,
                avatar: data.avatar || item.avatar,
                subject: data.subject,
                priority: data.priority,
                assignee: data.assignee,
                status: data.status,
                category: data.category || item.category,
                phone: data.phone || item.phone,
                email: data.email || item.email,
                description: data.description || item.description,
              }
            : item
        )
      );
    } else {
      const nextNum = tickets.length + 21;
      const newTicket: TicketItem = {
        id: `tkt-${Date.now()}`,
        ticketId: `#TKT${String(nextNum).padStart(3, "0")}`,
        createdBy: data.createdBy,
        avatar: data.avatar || INITIAL_TICKETS[0].avatar,
        subject: data.subject,
        createdDate: new Intl.DateTimeFormat("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }).format(new Date()),
        priority: data.priority,
        assignee: data.assignee || "IT Team",
        status: data.status || "Open",
        category: data.category || "Technical Issues",
        phone: data.phone,
        email: data.email,
        description: data.description,
      };
      setTickets((prev) => [newTicket, ...prev]);
    }
  };

  // Confirm delete handler
  const handleConfirmDelete = (id: string) => {
    setTickets((prev) => prev.filter((item) => item.id !== id));
    setDeletingTicket(null);
  };

  return (
    <div className="space-y-4">
      {/* Page Header with Breadcrumbs and Add New Ticket button aligned at far right end */}
      <PageHeader
        title="Tickets"
        breadcrumb={[{ title: "Support" }, { title: "Tickets" }]}
        actions={
          <Button
            size="sm"
            onClick={handleAddNewTicket}
            className="text-xs h-8 px-3 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New Ticket
          </Button>
        }
      />

      {/* Tickets TanStack Data Table */}
      <TicketsTableView
        data={tickets}
        onEdit={handleEditTicket}
        onDelete={handleDeleteTicket}
      />

      {/* Add / Edit Ticket Dialog Modal */}
      <TicketModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        ticket={editingTicket}
        onSave={handleSaveTicket}
      />

      {/* Delete Confirmation Modal */}
      <DeleteTicketModal
        open={Boolean(deletingTicket)}
        onOpenChange={(open) => !open && setDeletingTicket(null)}
        ticket={deletingTicket}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
