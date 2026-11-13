/**
 * @file gallery.ts
 * @description Enterprise TypeScript models for Gallery matching gallery.html.
 *
 * Implements:
 * - GalleryItem interface for image assets and categories
 *
 * @module features/gallery/types/gallery
 */

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  src: string;
}

export const GALLERY_CATEGORIES = [
  "All",
  "Facilities",
  "Diagnostics",
  "Surgery",
  "Patient Care",
] as const;

export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number];
