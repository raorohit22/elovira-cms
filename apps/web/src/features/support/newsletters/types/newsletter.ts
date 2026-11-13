/**
 * @file newsletter.ts
 * @description Enterprise TypeScript models for Support Newsletters matching newsletters.html.
 *
 * Implements:
 * - NewsletterItem interface for tabular listing
 * - NewsletterFormData interface for Add/Edit forms
 *
 * @module features/support/newsletters/types/newsletter
 */

export interface NewsletterItem {
  id: string;
  email: string;
  createdOn: string;
}

export interface NewsletterFormData {
  email: string;
  createdOn?: string;
}
