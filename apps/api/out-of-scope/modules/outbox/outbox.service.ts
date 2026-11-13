import { Injectable, Logger, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { EventBusService } from '../events/event-bus.service';
import { OutboxEventRecord, OutboxStatus, OutboxMetrics } from './outbox.types';

@Injectable()
export class OutboxService {
  private readonly logger = new Logger(OutboxService.name);

  // In-memory fallback and test store
  private readonly outboxMap = new Map<string, OutboxEventRecord>();
  private readonly processedMap = new Set<string>(); // key: `${consumerName}:${eventId}`

  constructor(
    private readonly eventBus: EventBusService,
    @Optional() private readonly dbService?: DatabaseService,
  ) {}

  /**
   * Enqueues an event into the transactional outbox table.
   * Can accept an existing PostgreSQL client/transaction to ensure atomicity with domain mutations.
   */
  async enqueueEvent(
    tenantId: string,
    eventName: string,
    aggregateType: string,
    aggregateId: string,
    payload: Record<string, any>,
    headers: Record<string, any> = {},
    dbClient?: any,
  ): Promise<OutboxEventRecord> {
    const id = `ob_${crypto.randomBytes(8).toString('hex')}`;
    const record: OutboxEventRecord = {
      id,
      tenantId,
      eventName,
      aggregateType,
      aggregateId,
      payload,
      headers,
      status: 'PENDING',
      retryCount: 0,
      maxRetries: 5,
      lastError: null,
      createdAt: new Date(),
      publishedAt: null,
      nextRetryAt: null,
    };

    const client = dbClient || this.dbService;
    if (client?.query) {
      try {
        await client.query(
          `INSERT INTO outbox_events (id, tenant_id, event_name, aggregate_type, aggregate_id, payload, headers, status, retry_count, max_retries, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
          [
            id,
            tenantId,
            eventName,
            aggregateType,
            aggregateId,
            JSON.stringify(payload),
            JSON.stringify(headers),
            record.status,
            record.retryCount,
            record.maxRetries,
            record.createdAt,
          ],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[OutboxService] DB insert outbox_events failed: ${(err as Error).message}`);
      }
    }

    this.outboxMap.set(id, record);
    this.logger.log(`[OutboxService] Enqueued Outbox Event '${eventName}' for ${aggregateType}:${aggregateId}`);
    return record;
  }

  /**
   * Processes all pending outbox events, dispatches them through EventBus, and marks them PUBLISHED.
   */
  async processPendingEvents(batchLimit = 50): Promise<{ processed: number; failed: number }> {
    let processed = 0;
    let failed = 0;

    const pendingList: OutboxEventRecord[] = [];
    const now = new Date();

    for (const event of this.outboxMap.values()) {
      if (
        event.status === 'PENDING' &&
        (!event.nextRetryAt || event.nextRetryAt <= now) &&
        pendingList.length < batchLimit
      ) {
        pendingList.push(event);
      }
    }

    for (const event of pendingList) {
      try {
        // Dispatch to event bus
        await this.eventBus.publish(event.eventName, { ...event.payload, _outboxEventId: event.id }, event.tenantId);

        event.status = 'PUBLISHED';
        event.publishedAt = new Date();
        this.outboxMap.set(event.id, event);

        if (this.dbService?.getPool?.()) {
          try {
            await this.dbService.query(
              `UPDATE outbox_events SET status = 'PUBLISHED', published_at = $1 WHERE id = $2 AND tenant_id = $3`,
              [event.publishedAt, event.id, event.tenantId],
              event.tenantId,
            );
          } catch (err) {
            this.logger.warn(`[OutboxService] DB update outbox published failed: ${(err as Error).message}`);
          }
        }

        processed += 1;
      } catch (err) {
        failed += 1;
        event.retryCount += 1;
        event.lastError = (err as Error).message;

        if (event.retryCount >= event.maxRetries) {
          event.status = 'DEAD_LETTER';
          this.logger.error(`[OutboxService] Event ${event.id} moved to DEAD_LETTER after ${event.retryCount} retries`);
        } else {
          // Exponential backoff
          const delaySeconds = Math.pow(2, event.retryCount) * 5;
          event.nextRetryAt = new Date(Date.now() + delaySeconds * 1000);
        }

        this.outboxMap.set(event.id, event);
      }
    }

    return { processed, failed };
  }

  /**
   * Consumer Idempotency: Checks whether a consumer has already processed this event.
   */
  async isEventProcessed(consumerName: string, eventId: string): Promise<boolean> {
    const key = `${consumerName}:${eventId}`;
    return this.processedMap.has(key);
  }

  /**
   * Consumer Idempotency: Marks an event as processed by a specific consumer.
   */
  async markEventProcessed(consumerName: string, eventId: string, tenantId?: string): Promise<void> {
    const key = `${consumerName}:${eventId}`;
    this.processedMap.add(key);

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO outbox_processed_events (consumer_name, event_id, tenant_id, processed_at)
           VALUES ($1, $2, $3, NOW())
           ON CONFLICT (consumer_name, event_id) DO NOTHING`,
          [consumerName, eventId, tenantId || 'system'],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[OutboxService] DB insert outbox_processed_events failed: ${(err as Error).message}`);
      }
    }
  }

  /**
   * Retrieves aggregated health metrics for outbox monitoring.
   */
  async getMetrics(tenantId?: string): Promise<OutboxMetrics> {
    let pendingCount = 0;
    let publishedCount = 0;
    let failedCount = 0;
    let deadLetterCount = 0;

    for (const e of this.outboxMap.values()) {
      if (!tenantId || e.tenantId === tenantId) {
        if (e.status === 'PENDING') pendingCount++;
        else if (e.status === 'PUBLISHED') publishedCount++;
        else if (e.status === 'FAILED') failedCount++;
        else if (e.status === 'DEAD_LETTER') deadLetterCount++;
      }
    }

    return { pendingCount, publishedCount, failedCount, deadLetterCount };
  }

  async listEvents(tenantId?: string): Promise<OutboxEventRecord[]> {
    return Array.from(this.outboxMap.values()).filter((e) => !tenantId || e.tenantId === tenantId);
  }
}
