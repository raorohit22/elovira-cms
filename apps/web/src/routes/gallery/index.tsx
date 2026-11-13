/**
 * @file index.tsx
 * @description Pages - Gallery route orchestrator matching gallery.html.
 *
 * Implements:
 * - Clean PageHeader with breadcrumb navigation: "Pages / Gallery"
 * - GalleryGrid with category filter tabs and responsive layout
 * - Interactive GalleryLightboxModal with keyboard navigation
 * - Standardized design tokens: rounded-xs cards/modals, rounded-sm buttons, shadow-xs
 *
 * @module routes/gallery/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { GalleryGrid } from "@/features/gallery/components/GalleryGrid";
import { GalleryLightboxModal } from "@/features/gallery/components/GalleryLightboxModal";
import { INITIAL_GALLERY_ITEMS } from "@/features/gallery/data/mock-gallery";
import type { GalleryItem } from "@/features/gallery/types/gallery";

export const Route = createFileRoute("/gallery/")({
  component: GalleryPage,
});

function GalleryPage() {
  const [items] = useState<GalleryItem[]>(INITIAL_GALLERY_ITEMS);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const handleOpenLightbox = (index: number) => {
    setLightboxIndex(index);
    setIsLightboxOpen(true);
  };

  return (
    <div className="space-y-4">
      {/* Clean PageHeader with Breadcrumbs */}
      <PageHeader
        title="Gallery"
        breadcrumb={[{ title: "Pages" }, { title: "Gallery" }]}
      />

      {/* Main Responsive Gallery Grid */}
      <GalleryGrid items={items} onOpenLightbox={handleOpenLightbox} />

      {/* Interactive Lightbox Dialog Modal */}
      <GalleryLightboxModal
        items={items}
        currentIndex={lightboxIndex}
        open={isLightboxOpen}
        onOpenChange={setIsLightboxOpen}
        onSelectIndex={setLightboxIndex}
      />
    </div>
  );
}
