/**
 * @file index.tsx
 * @description Support - Announcements route orchestrator matching announcements.html.
 *
 * Implements:
 * - Clean PageHeader with breadcrumb navigation: "Support / Announcements"
 * - Clean title with action button "+ Add New Announcement" aligned at the far right end via `actions` prop
 * - Enterprise TanStack DataTable view with sorting, global search, and pagination
 * - Add, Edit, and Delete announcement interactive modal flows
 * - Standardized design tokens: rounded-xs tables/modals, rounded-sm buttons, shadow-xs
 * - Downward dropdown menus with position="popper" side="bottom" sideOffset={4}
 *
 * @module routes/announcements/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { AnnouncementsTableView } from "@/features/support/announcements/components/AnnouncementsTableView";
import { AnnouncementModal } from "@/features/support/announcements/components/AnnouncementModal";
import { DeleteAnnouncementModal } from "@/features/support/announcements/components/DeleteAnnouncementModal";
import { INITIAL_ANNOUNCEMENTS } from "@/features/support/announcements/data/mock-announcements";
import type {
  AnnouncementItem,
  AnnouncementFormData,
} from "@/features/support/announcements/types/announcement";

export const Route = createFileRoute("/announcements/")({
  component: AnnouncementsPage,
});

function AnnouncementsPage() {
  const [announcements, setAnnouncements] =
    useState<AnnouncementItem[]>(INITIAL_ANNOUNCEMENTS);

  // Modal visibility states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] =
    useState<AnnouncementItem | null>(null);
  const [deletingAnnouncement, setDeletingAnnouncement] =
    useState<AnnouncementItem | null>(null);

  // Open modal for adding a new announcement
  const handleAddNewAnnouncement = () => {
    setEditingAnnouncement(null);
    setIsModalOpen(true);
  };

  // Open modal for editing an existing announcement
  const handleEditAnnouncement = (announcement: AnnouncementItem) => {
    setEditingAnnouncement(announcement);
    setIsModalOpen(true);
  };

  // Open modal for confirming deletion
  const handleDeleteAnnouncement = (announcement: AnnouncementItem) => {
    setDeletingAnnouncement(announcement);
  };

  // Save new or updated announcement record
  const handleSaveAnnouncement = (
    data: AnnouncementFormData,
    id?: string
  ) => {
    if (id) {
      setAnnouncements((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                title: data.title,
                type: data.type,
                content: data.content,
                status: data.status,
              }
            : item
        )
      );
    } else {
      const newAnnouncement: AnnouncementItem = {
        id: `ann-${Date.now()}`,
        title: data.title,
        type: data.type,
        content: data.content,
        status: data.status,
        createdOn: new Intl.DateTimeFormat("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }).format(new Date()),
      };
      setAnnouncements((prev) => [newAnnouncement, ...prev]);
    }
  };

  // Confirm delete handler
  const handleConfirmDelete = (id: string) => {
    setAnnouncements((prev) => prev.filter((item) => item.id !== id));
    setDeletingAnnouncement(null);
  };

  return (
    <div className="space-y-4">
      {/* Page Header with Breadcrumbs and Add New Announcement button aligned at far right end */}
      <PageHeader
        title="Announcements"
        breadcrumb={[{ title: "Support" }, { title: "Announcements" }]}
        actions={
          <Button
            size="sm"
            onClick={handleAddNewAnnouncement}
            className="text-xs h-8 px-3 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New Announcement
          </Button>
        }
      />

      {/* Announcements TanStack Data Table */}
      <AnnouncementsTableView
        data={announcements}
        onEdit={handleEditAnnouncement}
        onDelete={handleDeleteAnnouncement}
      />

      {/* Add / Edit Announcement Dialog Modal */}
      <AnnouncementModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        announcement={editingAnnouncement}
        onSave={handleSaveAnnouncement}
      />

      {/* Delete Confirmation Modal */}
      <DeleteAnnouncementModal
        open={Boolean(deletingAnnouncement)}
        onOpenChange={(open) => !open && setDeletingAnnouncement(null)}
        announcement={deletingAnnouncement}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
