import { Injectable, Logger } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { RequestContext } from '../../common/context/request-context';

/**
 * Standard structure for all domain and platform events emitted in the system.
 * Follows CloudEvents specification conventions for distributed traceability.
 */
export interface PlatformEvent<T = Record<string, unknown>> {
  /** Unique identifier for this specific event occurrence (UUIDv4) */
  readonly id: string;
  /** Name of the event following domain.verb convention (e.g., 'user.created', 'tenant.suspended') */
  readonly name: string;
  /** ISO timestamp when the event occurred */
  readonly timestamp: string;
  /** Tenant scope where the event originated */
  readonly tenantId: string;
  /** Actor who triggered the action, or 'system' for automated processes */
  readonly actorId: string;
  /** Correlation ID for distributed tracing across services and async workers */
  readonly correlationId?: string;
  /** Strongly-typed domain payload containing event-specific attributes */
  readonly payload: T;
}

/**
 * Callback function signature for event subscribers.
 */
export type EventHandler<T = any> = (event: PlatformEvent<T>) => Promise<void> | void;

/**
 * Enterprise Event Bus Service.
 *
 * Provides a decoupled in-process publish/subscribe mechanism for domain events.
 * Supports exact name matching ('user.created') as well as wildcard subscriptions ('user.*').
 * Handlers are executed asynchronously with error isolation so a failure in an individual
 * listener does not abort the main business transaction.
 *
 * @enterprise-standard MNC Core Architecture Pattern - Event-Driven Architecture
 */
@Injectable()
export class EventBusService {
  private readonly logger = new Logger(EventBusService.name);
  private readonly listeners = new Map<string, Set<EventHandler>>();

  /**
   * Subscribes a handler to a specific event or wildcard pattern.
   *
   * @param eventPattern The event name (e.g., 'order.placed') or wildcard pattern (e.g., 'order.*')
   * @param handler The asynchronous or synchronous callback to invoke when matching events occur
   * @returns An unsubscription function that removes the registered handler
   */
  subscribe<T = any>(eventPattern: string, handler: EventHandler<T>): () => void {
    if (!this.listeners.has(eventPattern)) {
      this.listeners.set(eventPattern, new Set());
    }

    const handlerSet = this.listeners.get(eventPattern)!;
    handlerSet.add(handler as EventHandler);
    this.logger.debug(`Registered event subscriber for pattern: '${eventPattern}'`);

    return () => {
      handlerSet.delete(handler as EventHandler);
      if (handlerSet.size === 0) {
        this.listeners.delete(eventPattern);
      }
    };
  }

  /**
   * Publishes an event to all matching registered subscribers.
   * Automatically enriches the event with current RequestContext (tenantId, actorId, correlationId).
   *
   * @param eventName Name of the event (e.g., 'user.registered')
   * @param payload Event payload attributes
   * @param explicitTenantId Optional override if emitting on behalf of a specific tenant
   * @returns The fully constructed PlatformEvent object
   */
  async publish<T = Record<string, unknown>>(
    eventName: string,
    payload: T,
    explicitTenantId?: string,
  ): Promise<PlatformEvent<T>> {
    const tenantId = explicitTenantId || RequestContext.getTenantId() || 'system';
    const actor = RequestContext.getUser();
    const correlationId = RequestContext.getRequestId();

    const event: PlatformEvent<T> = {
      id: `evt_${uuidv4().replace(/-/g, '').slice(0, 16)}`,
      name: eventName,
      timestamp: new Date().toISOString(),
      tenantId,
      actorId: actor?.id || 'system',
      correlationId,
      payload,
    };

    this.logger.log(`[EventBus] Emitting '${eventName}' (ID: ${event.id}, Tenant: ${tenantId})`);

    // Collect all handlers matching exact name or wildcards
    const matchingHandlers: EventHandler[] = [];

    // 1. Exact match
    if (this.listeners.has(eventName)) {
      matchingHandlers.push(...this.listeners.get(eventName)!);
    }

    // 2. Wildcard match (e.g., 'user.*' matches 'user.registered')
    const domainPrefix = eventName.split('.')[0];
    const wildcardPattern = `${domainPrefix}.*`;
    if (domainPrefix && this.listeners.has(wildcardPattern)) {
      matchingHandlers.push(...this.listeners.get(wildcardPattern)!);
    }

    // 3. Global wildcard match ('*')
    if (this.listeners.has('*')) {
      matchingHandlers.push(...this.listeners.get('*')!);
    }

    // Execute handlers with error isolation so one subscriber failure doesn't crash others
    for (const handler of matchingHandlers) {
      try {
        await Promise.resolve(handler(event));
      } catch (error) {
        this.logger.error(
          `[EventBus] Error executing subscriber for '${eventName}' (Event ID: ${event.id}): ${error.message}`,
          error.stack,
        );
      }
    }

    return event;
  }
}
