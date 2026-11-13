/**
 * @file faq.ts
 * @description Enterprise TypeScript models for FAQ matching faq.html.
 *
 * Implements:
 * - FaqItem interface for tabular listing
 * - FaqFormData interface for Add/Edit modals
 * - FAQ_CATEGORIES constants for standardized categorization
 *
 * @module features/content/faq/types/faq
 */

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export interface FaqFormData {
  question: string;
  answer: string;
  category: string;
}

export const FAQ_CATEGORIES = [
  "General",
  "Prescriptions",
  "Treatment",
  "Clinic Policies",
  "Wellness",
] as const;

export type FaqCategory = (typeof FAQ_CATEGORIES)[number];
