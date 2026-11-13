/**
 * @fileoverview Background Job Queue Type Definitions
 * @module modules/jobs/job-queue.types
 * @description
 * Contracts, options, and status models for distributed background processing,
 * queue prioritization, exponential backoff retries, and dead-letter queues (DLQ).
 *
 * @enterprise-standard MNC Enterprise Distributed Worker Standard
 */

/**
 * Standard configuration options for job retries and backoff schedules.
 */
export interface JobOptions {
  /** Maximum retry attempts before routing to Dead Letter Queue (DLQ). Default: 3 */
  attempts?: number;
  /** Initial delay in milliseconds before executing the job */
  delay?: number;
  /** Backoff strategy configuration: exponential or fixed */
  backoff?: {
    type: 'fixed' | 'exponential';
    delay: number;
  };
  /** Priority level (1 = highest, 10 = lowest). Default: 5 */
  priority?: number;
}

/**
 * Valid execution states for queued background jobs.
 */
export type JobStatus = 'pending' | 'processing' | 'completed' | 'failed';

/**
 * Standard enterprise queue buckets.
 */
export type StandardQueueName = 'webhooks' | 'notifications' | 'reports' | 'maintenance' | 'default';

/**
 * Complete structure of a queued job record with contextual traceability.
 */
export interface QueuedJob<T = Record<string, unknown>> {
  id: string;
  name: string;
  queueName: string;
  data: T;
  tenantId: string;
  actorId: string;
  correlationId?: string;
  options: Required<JobOptions>;
  attemptsMade: number;
  status: JobStatus;
  createdAt: Date;
  processedAt?: Date;
  failedReason?: string;
  runAt?: Date;
  lockedAt?: Date;
  lockedBy?: string;
}

/**
 * Aggregated telemetry metrics across queues and execution states.
 */
export interface QueueMetrics {
  total: number;
  pending: number;
  processing: number;
  completed: number;
  failed: number;
  byQueue: Record<
    string,
    {
      pending: number;
      processing: number;
      completed: number;
      failed: number;
    }
  >;
}
