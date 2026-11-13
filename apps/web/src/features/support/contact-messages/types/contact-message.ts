/**
 * @file contact-message.ts
 * @description Enterprise TypeScript models for Support Contact Messages matching contact-messages.html.
 *
 * Implements:
 * - ContactMessageItem interface for tabular listing
 * - ContactMessageFormData interface for Add/Edit modals
 *
 * @module features/support/contact-messages/types/contact-message
 */

export interface ContactMessageItem {
  id: string;
  name: string;
  avatar: string;
  phone: string;
  email: string;
  message: string;
  createdOn: string;
}

export interface ContactMessageFormData {
  name: string;
  avatar?: string;
  phone: string;
  email: string;
  message: string;
}
