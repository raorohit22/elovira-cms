/**
 * @file testimonial.ts
 * @description Enterprise TypeScript models for Testimonials matching testimonials.html.
 *
 * Implements:
 * - TestimonialItem interface
 * - TestimonialFormData interface for Add/Edit forms
 *
 * @module features/content/testimonials/types/testimonial
 */

export interface TestimonialItem {
  id: string;
  customerName: string;
  customerAvatar: string;
  countryCode: string;
  countryName?: string;
  email: string;
  comment: string;
  createdOn: string;
}

export interface TestimonialFormData {
  customerName: string;
  customerAvatar?: string;
  countryCode: string;
  email: string;
  comment: string;
  createdOn?: string;
}
