/**
 * @file GalleryLightboxModal.tsx
 * @description Lightbox modal dialog providing high-resolution image viewing and carousel navigation matching GLightbox in gallery.html.
 *
 * Implements:
 * - Full-screen responsive image viewing
 * - Previous & Next image navigation controls
 * - Keyboard navigation (Left, Right, Escape)
 * - Image title, category metadata, and counter index
 * - Standardized design tokens: rounded-xs, shadow-xs
 *
 * @module features/gallery/components/GalleryLightboxModal
 */

import React, { useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { GalleryItem } from "../types/gallery";

export interface GalleryLightboxModalProps {
  items: GalleryItem[];
  currentIndex: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectIndex: (index: number) => void;
}

export const GalleryLightboxModal: React.FC<GalleryLightboxModalProps> = ({
  items,
  currentIndex,
  open,
  onOpenChange,
  onSelectIndex,
}) => {
  const currentItem = currentIndex !== null ? items[currentIndex] : null;

  const handlePrev = useCallback(() => {
    if (currentIndex === null || items.length === 0) return;
    const nextIdx = (currentIndex - 1 + items.length) % items.length;
    onSelectIndex(nextIdx);
  }, [currentIndex, items.length, onSelectIndex]);

  const handleNext = useCallback(() => {
    if (currentIndex === null || items.length === 0) return;
    const nextIdx = (currentIndex + 1) % items.length;
    onSelectIndex(nextIdx);
  }, [currentIndex, items.length, onSelectIndex]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        handlePrev();
      } else if (e.key === "ArrowRight") {
        handleNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, handlePrev, handleNext]);

  if (!currentItem) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="w-full sm:max-w-4xl p-0 overflow-hidden bg-slate-950/95 border border-slate-800 text-white rounded-xs shadow-2xl backdrop-blur-md"
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/80 bg-slate-900/60">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-white">
              {currentItem.title}
            </span>
            <span className="text-2xs px-2 py-0.5 rounded-xs bg-primary/20 text-primary border border-primary/30">
              {currentItem.category}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400">
              {currentIndex !== null ? currentIndex + 1 : 1} of {items.length}
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onOpenChange(false)}
              className="w-7 h-7 rounded-xs text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Main Image Frame with Navigation */}
        <div className="relative flex items-center justify-center p-4 min-h-[420px] max-h-[75vh]">
          {/* Previous Button */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handlePrev}
            className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-slate-900/70 hover:bg-slate-800 text-white shadow-md border border-slate-700/60"
            title="Previous (Left Arrow)"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>

          {/* Image */}
          <img
            src={currentItem.src}
            alt={currentItem.title}
            className="max-h-[70vh] w-auto max-w-full rounded-xs object-contain select-none shadow-lg transition-all"
          />

          {/* Next Button */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleNext}
            className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-slate-900/70 hover:bg-slate-800 text-white shadow-md border border-slate-700/60"
            title="Next (Right Arrow)"
          >
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
