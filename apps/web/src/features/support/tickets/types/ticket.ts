/**
 * @file ticket.ts
 * @description Enterprise TypeScript models for Support Tickets matching tickets.html.
 *
 * Implements:
 * - TicketItem domain interface for tabular listing
 * - TicketFormData interface for Add/Edit forms
 * - Status and Priority types and constants
 *
 * @module features/support/tickets/types/ticket
 */

export type TicketPriority = "High" | "Medium" | "Low";

export type TicketStatus = "Open" | "Inprogress" | "Resolved" | "Closed";

export interface TicketItem {
  id: string;
  ticketId: string;
  createdBy: string;
  avatar: string;
  subject: string;
  createdDate: string;
  priority: TicketPriority;
  assignee: string;
  status: TicketStatus;
  category?: string;
  phone?: string;
  email?: string;
  description?: string;
}

export interface TicketFormData {
  ticketId?: string;
  createdBy: string;
  avatar?: string;
  subject: string;
  createdDate?: string;
  priority: TicketPriority;
  assignee: string;
  status: TicketStatus;
  category?: string;
  phone?: string;
  email?: string;
  description?: string;
}

export const TICKET_CATEGORIES = [
  "Technical Issues",
  "Missing Invoices",
  "Payment Gateway Errors",
  "User Role Issues",
  "Client Queries",
] as const;

export const TICKET_PRIORITIES: TicketPriority[] = ["High", "Medium", "Low"];

export const TICKET_STATUSES: TicketStatus[] = [
  "Open",
  "Inprogress",
  "Resolved",
  "Closed",
];
