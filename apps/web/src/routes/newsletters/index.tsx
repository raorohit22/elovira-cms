/**
 * @file index.tsx
 * @description Support - Newsletters route orchestrator matching newsletters.html.
 *
 * Implements:
 * - Clean PageHeader with breadcrumb navigation: "Support / Newsletters"
 * - Clean title with action button "+ Add New Subscriber" aligned at the far right end via `actions` prop
 * - Enterprise TanStack DataTable view with sorting, global search, and pagination
 * - Add, Edit, and Delete newsletter subscriber interactive modal flows
 * - Standardized design tokens: rounded-xs tables/modals, rounded-sm buttons, shadow-xs
 * - Downward dropdown menus with position="popper" side="bottom" sideOffset={4}
 *
 * @module routes/newsletters/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { NewslettersTableView } from "@/features/support/newsletters/components/NewslettersTableView";
import { NewsletterModal } from "@/features/support/newsletters/components/NewsletterModal";
import { DeleteNewsletterModal } from "@/features/support/newsletters/components/DeleteNewsletterModal";
import { INITIAL_NEWSLETTERS } from "@/features/support/newsletters/data/mock-newsletters";
import type {
  NewsletterItem,
  NewsletterFormData,
} from "@/features/support/newsletters/types/newsletter";

export const Route = createFileRoute("/newsletters/")({
  component: NewslettersPage,
});

function NewslettersPage() {
  const [newsletters, setNewsletters] =
    useState<NewsletterItem[]>(INITIAL_NEWSLETTERS);

  // Modal visibility states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNewsletter, setEditingNewsletter] =
    useState<NewsletterItem | null>(null);
  const [deletingNewsletter, setDeletingNewsletter] =
    useState<NewsletterItem | null>(null);

  // Open modal for adding a new subscriber
  const handleAddNewNewsletter = () => {
    setEditingNewsletter(null);
    setIsModalOpen(true);
  };

  // Open modal for editing an existing subscriber
  const handleEditNewsletter = (newsletter: NewsletterItem) => {
    setEditingNewsletter(newsletter);
    setIsModalOpen(true);
  };

  // Open modal for confirming deletion
  const handleDeleteNewsletter = (newsletter: NewsletterItem) => {
    setDeletingNewsletter(newsletter);
  };

  // Save new or updated newsletter record
  const handleSaveNewsletter = (data: NewsletterFormData, id?: string) => {
    if (id) {
      setNewsletters((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                email: data.email,
              }
            : item
        )
      );
    } else {
      const newSubscriber: NewsletterItem = {
        id: `nl-${Date.now()}`,
        email: data.email,
        createdOn: new Intl.DateTimeFormat("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }).format(new Date()),
      };
      setNewsletters((prev) => [newSubscriber, ...prev]);
    }
  };

  // Confirm delete handler
  const handleConfirmDelete = (id: string) => {
    setNewsletters((prev) => prev.filter((item) => item.id !== id));
    setDeletingNewsletter(null);
  };

  return (
    <div className="space-y-4">
      {/* Page Header with Breadcrumbs and Add New Subscriber button aligned at far right end */}
      <PageHeader
        title="Newsletters"
        breadcrumb={[{ title: "Support" }, { title: "Newsletters" }]}
        actions={
          <Button
            size="sm"
            onClick={handleAddNewNewsletter}
            className="text-xs h-8 px-3 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New Subscriber
          </Button>
        }
      />

      {/* Newsletters TanStack Data Table */}
      <NewslettersTableView
        data={newsletters}
        onEdit={handleEditNewsletter}
        onDelete={handleDeleteNewsletter}
      />

      {/* Add / Edit Newsletter Dialog Modal */}
      <NewsletterModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        newsletter={editingNewsletter}
        onSave={handleSaveNewsletter}
      />

      {/* Delete Confirmation Modal */}
      <DeleteNewsletterModal
        open={Boolean(deletingNewsletter)}
        onOpenChange={(open) => !open && setDeletingNewsletter(null)}
        newsletter={deletingNewsletter}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
