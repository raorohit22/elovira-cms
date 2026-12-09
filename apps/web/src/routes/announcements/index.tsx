/**
 * @file index.tsx
 * @description Support - Announcements route wired cleanly to `/clinic/support/announcements`.
 * @module routes/announcements/index
 */

import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@elovira/ui";
import { AnnouncementsTableView } from "@/features/support/announcements/components/AnnouncementsTableView";
import { AnnouncementModal } from "@/features/support/announcements/components/AnnouncementModal";
import { DeleteAnnouncementModal } from "@/features/support/announcements/components/DeleteAnnouncementModal";
import type { AnnouncementFormData, AnnouncementItem } from "@/features/support/announcements/types/announcement";
import { useSupportAnnouncements } from "@/lib/hooks/use-cms-support";

export default function AnnouncementsPage() {
  const { query, create, update, remove } = useSupportAnnouncements();
  const announcements = query.data ?? [];

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<AnnouncementItem | null>(null);
  const [deletingAnnouncement, setDeletingAnnouncement] = useState<AnnouncementItem | null>(null);

  const handleSaveAnnouncement = async (data: AnnouncementFormData, id?: string) => {
    try {
      if (id) {
        await update.mutateAsync({ id, ...data });
        toast.success("Announcement updated");
      } else {
        await create.mutateAsync({ ...data });
        toast.success("Announcement published");
      }
    } catch {
      toast.error("Failed to save announcement");
    }
  };

  const handleConfirmDelete = async (id: string) => {
    try {
      await remove.mutateAsync(id);
      toast.success("Announcement deleted");
      setDeletingAnnouncement(null);
    } catch {
      toast.error("Failed to delete announcement");
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Announcements"
        breadcrumb={[{ title: "Support" }, { title: "Announcements" }]}
        actions={
          <Button
            size="sm"
            onClick={() => {
              setEditingAnnouncement(null);
              setIsModalOpen(true);
            }}
            className="text-xs h-8 px-3 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New Announcement
          </Button>
        }
      />

      <AnnouncementsTableView
        data={announcements}
        onEdit={(a) => {
          setEditingAnnouncement(a);
          setIsModalOpen(true);
        }}
        onDelete={setDeletingAnnouncement}
      />

      <AnnouncementModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        announcement={editingAnnouncement}
        onSave={handleSaveAnnouncement}
      />

      <DeleteAnnouncementModal
        open={Boolean(deletingAnnouncement)}
        onOpenChange={(open) => !open && setDeletingAnnouncement(null)}
        announcement={deletingAnnouncement}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
