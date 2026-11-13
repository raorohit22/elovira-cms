/**
 * @fileoverview Domain Types & Interfaces for Transactional Outbox (ADR-BM-04)
 * @module modules/outbox/outbox.types
 * @description
 * Defines outbox events, states, consumer idempotency records, and metrics.
 */

export type OutboxStatus = 'PENDING' | 'PUBLISHED' | 'FAILED' | 'DEAD_LETTER';

export interface OutboxEventRecord {
  id: string;
  tenantId: string;
  eventName: string;
  aggregateType: string;
  aggregateId: string;
  payload: Record<string, any>;
  headers: Record<string, any>;
  status: OutboxStatus;
  retryCount: number;
  maxRetries: number;
  lastError?: string | null;
  createdAt: Date;
  publishedAt?: Date | null;
  nextRetryAt?: Date | null;
}

export interface ProcessedEventRecord {
  consumerName: string;
  eventId: string;
  processedAt: Date;
}

export interface OutboxMetrics {
  pendingCount: number;
  publishedCount: number;
  failedCount: number;
  deadLetterCount: number;
}
