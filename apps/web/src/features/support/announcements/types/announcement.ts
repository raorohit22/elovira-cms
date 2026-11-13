/**
 * @file announcement.ts
 * @description Enterprise TypeScript models for Support Announcements matching announcements.html.
 *
 * Implements:
 * - AnnouncementItem interface for tabular listing
 * - AnnouncementFormData interface for Add/Edit forms
 * - ANNOUNCEMENT_TYPES and Status constants
 *
 * @module features/support/announcements/types/announcement
 */

export type AnnouncementStatus = "Active" | "Inactive";

export interface AnnouncementItem {
  id: string;
  createdOn: string;
  title: string;
  content: string;
  type: string;
  status: AnnouncementStatus;
}

export interface AnnouncementFormData {
  title: string;
  type: string;
  content: string;
  status: AnnouncementStatus;
  createdOn?: string;
}

export const ANNOUNCEMENT_TYPES = [
  "System Update",
  "Service Update",
  "Internal Notice",
  "Staff Update",
  "Pharmacy Notice",
] as const;
