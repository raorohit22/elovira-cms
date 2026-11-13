/**
 * @file page.ts
 * @description Enterprise TypeScript models for Content Pages matching pages.html and add-page.html.
 *
 * Implements:
 * - PageStatus union type ("Active" | "Inactive")
 * - PageLocation union type ("Top Menu" | "Quick Links")
 * - PageItem interface for page records in table view
 * - PageFormData interface for Add/Edit Page modal forms
 *
 * @module features/content/pages/types/page
 */

export type PageStatus = "Active" | "Inactive";

export type PageLocation = "Top Menu" | "Quick Links";

export interface PageItem {
  id: string;
  title: string;
  slug: string;
  metaDescription?: string;
  metaKeywords?: string;
  location?: PageLocation;
  language?: string;
  content?: string;
  status: PageStatus;
  createdAt?: string;
}

export interface PageFormData {
  title: string;
  slug: string;
  metaDescription: string;
  metaKeywords: string;
  location: PageLocation;
  language: string;
  content: string;
  status: PageStatus;
}
