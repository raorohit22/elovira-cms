/**
 * @fileoverview Domain Types & Interfaces for Helpdesk & Support SLA (Wave 4.3)
 * @module modules/support/support.types
 * @description
 * Defines customer support ticketing, working-hours SLA countdown calculations,
 * first-response tracking, resolution timers, and automated breach escalation.
 */

export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'WAITING_CUSTOMER' | 'RESOLVED' | 'CLOSED';

export interface SlaPolicyRecord {
  id: string;
  tenantId: string;
  policyName: string;
  priority: TicketPriority;
  responseTimeHours: number;
  resolutionTimeHours: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface SupportTicketRecord {
  id: string;
  tenantId: string;
  ticketNumber: string;
  customerId: string;
  subject: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  slaPolicyId?: string | null;
  responseBy: Date;
  resolutionBy: Date;
  firstRespondedAt?: Date | null;
  resolvedAt?: Date | null;
  isSlaBreached: boolean;
  breachReason?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface TicketCommentRecord {
  id: string;
  tenantId: string;
  ticketId: string;
  authorId: string;
  commentText: string;
  isInternal: boolean;
  createdAt: Date;
}
