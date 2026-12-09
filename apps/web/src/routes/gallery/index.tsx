/**
 * @file index.tsx
 * @description Pages - Gallery route wired cleanly to `/clinic/cms/gallery`.
 * @module routes/gallery/index
 */

import { useState } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { GalleryGrid } from "@/features/gallery/components/GalleryGrid";
import { GalleryLightboxModal } from "@/features/gallery/components/GalleryLightboxModal";
import { useCmsGallery } from "@/lib/hooks/use-cms-support";

export default function GalleryPage() {
  const { query } = useCmsGallery();
  const items = query.data ?? [];
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const handleOpenLightbox = (index: number) => {
    setLightboxIndex(index);
    setIsLightboxOpen(true);
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Gallery" breadcrumb={[{ title: "Pages" }, { title: "Gallery" }]} />

      <GalleryGrid items={items} onOpenLightbox={handleOpenLightbox} />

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
