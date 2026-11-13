/**
 * @file GalleryGrid.tsx
 * @description Gallery grid presentation component matching gallery.html layout.
 *
 * Implements:
 * - Category filter pills for switching between Facilities, Diagnostics, Surgery, Patient Care, or All
 * - 5-column responsive grid matching original gallery.html layout
 * - Hover zoom effect with expand/eye icon overlay
 * - Interactive click-to-lightbox trigger
 * - Standardized design tokens: rounded-xs, shadow-xs, border-slate-200
 *
 * @module features/gallery/components/GalleryGrid
 */

import React, { useState } from "react";
import { ZoomIn } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  GALLERY_CATEGORIES,
  type GalleryCategory,
  type GalleryItem,
} from "../types/gallery";

export interface GalleryGridProps {
  items: GalleryItem[];
  onOpenLightbox: (index: number) => void;
}

export const GalleryGrid: React.FC<GalleryGridProps> = ({
  items,
  onOpenLightbox,
}) => {
  const [selectedCategory, setSelectedCategory] =
    useState<GalleryCategory>("All");

  const filteredItems =
    selectedCategory === "All"
      ? items
      : items.filter((item) => item.category === selectedCategory);

  return (
    <div className="space-y-4">
      {/* Category Filter Pills */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {GALLERY_CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat;
          return (
            <Button
              key={cat}
              type="button"
              variant={isActive ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(cat)}
              className={`text-xs h-8 px-3 rounded-sm shadow-xs transition-colors ${
                isActive
                  ? "bg-primary text-white hover:bg-primary-hover font-medium"
                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
            >
              {cat}
            </Button>
          );
        })}
      </div>

      {/* Main Grid Card */}
      <Card className="rounded-xs border border-slate-200 dark:border-slate-800 shadow-xs bg-white dark:bg-slate-900">
        <CardContent className="p-4 sm:p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filteredItems.map((item, index) => {
              // Find the index in the unfiltered items array for lightbox sync
              const fullIndex = items.findIndex((i) => i.id === item.id);
              return (
                <div
                  key={item.id}
                  onClick={() => onOpenLightbox(fullIndex >= 0 ? fullIndex : index)}
                  className="group relative cursor-pointer overflow-hidden rounded-xs border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/50 shadow-xs transition-all hover:shadow-md"
                >
                  {/* Thumbnail Image */}
                  <div className="aspect-[4/3] w-full overflow-hidden">
                    <img
                      src={item.src}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>

                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-3 text-white">
                    <div className="flex justify-end">
                      <span className="w-7 h-7 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white">
                        <ZoomIn className="w-3.5 h-3.5" />
                      </span>
                    </div>

                    <div>
                      <p className="text-xs font-semibold leading-tight line-clamp-1">
                        {item.title}
                      </p>
                      <span className="text-2xs text-slate-300">
                        {item.category}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredItems.length === 0 && (
            <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
              No gallery images found in this category.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
