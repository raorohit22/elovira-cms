/**
 * @fileoverview Webhook Dispatch & Management Service (Module 10)
 * @module modules/webhooks/webhook.service
 * @description
 * High-reliability outbound webhook delivery engine designed to dispatch cryptographically
 * signed payloads to external HTTP/HTTPS endpoints with resilience, tenant isolation, and auditability.
 *
 * Implements cryptographic HMAC-SHA256 signatures with timestamp anti-replay headers
 * adhering to industry security standards (Stripe / GitHub / Fleetbase webhook signature pattern).
 *
 * Security & Reliability Controls Enforced (Gate 4):
 * 1. SSRF Mitigation (SEC-001): Proactively validates destination URLs against RFC 1918,
 *    RFC 3927, link-local, loopback, and cloud metadata IP ranges at registration and dispatch.
 * 2. Connect-Time IP Pinning: Socket level IP verification during TCP handshake preventing TOCTOU DNS rebinding.
 * 3. Strict HTTP Redirect Re-validation: Inspects and validates destination IP of every 3xx redirect hop.
 * 4. Exponential Backoff with Jitter: Retries failed network/5xx dispatches up to 3 times with jittered exponential delay.
 * 5. PostgreSQL Multi-Tenant Persistence: Dual-mode persistence with tenant RLS isolation to webhook_delivery_logs.
 *
 * @enterprise-standard MNC Core Architecture Pattern - Cryptographically Signed Webhooks
 */

import { Injectable, Logger, NotFoundException, Optional, BadRequestException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import * as crypto from 'crypto';
import { RegisterWebhookDto } from './dtos/register-webhook.dto';
import { validateSsrfSafeUrl, safeSsrfRequest } from '../../common/security/ssrf-validator';
import { RequestContext } from '../../common/context/request-context';
import { DatabaseService } from '../../infrastructure/database/database.service';

export interface WebhookEndpointRecord {
  id: string;
  url: string;
  events: string[];
  secret: string;
  description: string;
  tenantId: string;
  isActive: boolean;
  createdAt: Date;
}

export interface WebhookDeliveryLog {
  id: string;
  webhookId: string;
  eventName: string;
  payload: Record<string, any>;
  statusCode?: number;
  responseBody?: string;
  isSuccessful: boolean;
  attempts: number;
  errorMessage?: string;
  durationMs?: number;
  deliveredAt: Date;
}

export interface DispatchWebhookOptions {
  maxRetries?: number;
  baseDelayMs?: number;
  timeoutMs?: number;
  simulate?: boolean;
}

@Injectable()
export class WebhookService {
  private readonly logger = new Logger(WebhookService.name);
  private readonly endpoints = new Map<string, WebhookEndpointRecord>();
  private readonly deliveryLogs: WebhookDeliveryLog[] = [];

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  /**
   * Registers a new outbound webhook endpoint for a tenant.
   * Performs proactive SSRF validation on the destination URL.
   * Automatically generates a cryptographically secure 32-byte shared secret.
   *
   * @param dto Endpoint URL and event subscription filters
   * @param tenantId The owning tenant identifier
   * @returns The registered WebhookEndpointRecord including the generated secret
   */
  async registerEndpoint(
    dto: RegisterWebhookDto,
    tenantId: string,
  ): Promise<WebhookEndpointRecord> {
    // 1. SSRF Security Check: Verify URL is safe and does not target internal subnets or cloud metadata
    await validateSsrfSafeUrl(dto.url);

    const webhookId = `wh_${uuidv4().replace(/-/g, '').slice(0, 16)}`;
    const secret = `whsec_${crypto.randomBytes(24).toString('hex')}`;

    const endpoint: WebhookEndpointRecord = {
      id: webhookId,
      url: dto.url,
      events: dto.events,
      secret,
      description: dto.description || '',
      tenantId,
      isActive: true,
      createdAt: new Date(),
    };

    // Store in-memory
    this.endpoints.set(webhookId, endpoint);

    // Dual-mode PostgreSQL persistence
    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO webhook_subscriptions (
            id, target_url, secret, events, is_active, description, retry_limit, timeout_ms, headers, tenant_id, created_at, updated_at
          ) VALUES ($1, $2, $3, $4, $5, $6, 5, 10000, '{}'::jsonb, $7, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
          [
            webhookId,
            endpoint.url,
            endpoint.secret,
            endpoint.events,
            endpoint.isActive,
            endpoint.description,
            tenantId,
          ],
          tenantId,
        );
      } catch (err: any) {
        this.logger.warn(`Failed to persist webhook to database, falling back to memory: ${err.message}`);
      }
    }

    this.logger.log(`Registered outbound webhook ${webhookId} for tenant ${tenantId} -> ${dto.url}`);
    return endpoint;
  }

  /**
   * Computes an HMAC-SHA256 cryptographic signature header for an outbound webhook payload.
   * Includes timestamp to protect external receivers against replay attacks.
   *
   * @param secret The webhook shared secret
   * @param payload Stringified JSON payload
   * @param timestamp Unix epoch timestamp in seconds
   * @returns Formatted signature header: 't={timestamp},v1={signature}'
   */
  generateSignatureHeader(
    secret: string,
    payload: string,
    timestamp = Math.floor(Date.now() / 1000),
  ): string {
    const signaturePayload = `${timestamp}.${payload}`;
    const signature = crypto
      .createHmac('sha256', secret)
      .update(signaturePayload)
      .digest('hex');

    return `t=${timestamp},v1=${signature}`;
  }

  /**
   * Lists all webhooks configured for a tenant.
   *
   * @param tenantId Tenant identifier
   * @returns Array of endpoints
   */
  async listEndpoints(tenantId: string): Promise<WebhookEndpointRecord[]> {
    const isSuperAdmin = Boolean(RequestContext.getUser()?.isSuperAdmin);
    if (this.dbService?.getPool?.()) {
      try {
        const result = await this.dbService.query(
          `SELECT id, target_url as url, events, secret, description, tenant_id as "tenantId", is_active as "isActive", created_at as "createdAt"
           FROM webhook_subscriptions
           WHERE tenant_id = $1 OR $2::boolean = true
           ORDER BY created_at DESC`,
          [tenantId, isSuperAdmin],
          tenantId,
        );
        if (result.rows && result.rows.length > 0) {
          return result.rows.map((row: any) => ({
            id: row.id,
            url: row.url,
            events: row.events,
            secret: row.secret,
            description: row.description,
            tenantId: row.tenantId,
            isActive: row.isActive,
            createdAt: new Date(row.createdAt),
          }));
        }
      } catch (err: any) {
        this.logger.warn(`Failed to query webhooks from database: ${err.message}`);
      }
    }

    return Array.from(this.endpoints.values()).filter(
      (ep) => ep.tenantId === tenantId || isSuperAdmin,
    );
  }

  /**
   * Dispatches an outbound webhook payload with connect-time IP pinning,
   * safe redirect re-validation, exponential backoff retries with jitter,
   * and durable audit logging to PostgreSQL webhook_delivery_logs.
   *
   * @param webhookId Target webhook ID
   * @param eventName Name of the triggered event
   * @param payload Payload data
   * @param options Execution flags (retry counts, simulation flag, timeout)
   * @returns WebhookDeliveryLog record
   */
  async dispatchWebhook(
    webhookId: string,
    eventName: string,
    payload: Record<string, any>,
    options?: DispatchWebhookOptions,
  ): Promise<WebhookDeliveryLog> {
    let endpoint = this.endpoints.get(webhookId);

    // If not found in memory, attempt database lookup
    if (!endpoint && this.dbService?.getPool?.()) {
      try {
        const result = await this.dbService.query(
          `SELECT id, target_url as url, events, secret, description, tenant_id as "tenantId", is_active as "isActive", created_at as "createdAt"
           FROM webhook_subscriptions WHERE id = $1`,
          [webhookId],
        );
        if (result.rows && result.rows.length > 0) {
          const row = result.rows[0];
          endpoint = {
            id: row.id,
            url: row.url,
            events: row.events,
            secret: row.secret,
            description: row.description,
            tenantId: row.tenantId,
            isActive: row.isActive,
            createdAt: new Date(row.createdAt),
          };
          this.endpoints.set(webhookId, endpoint);
        }
      } catch (err: any) {
        this.logger.warn(`Failed to fetch webhook ${webhookId} from DB: ${err.message}`);
      }
    }

    if (!endpoint) {
      throw new NotFoundException(`Webhook endpoint '${webhookId}' not found`);
    }

    // SSRF Check at dispatch time
    await validateSsrfSafeUrl(endpoint.url);

    const payloadString = JSON.stringify(payload);
    const timestamp = Math.floor(Date.now() / 1000);
    const signatureHeader = this.generateSignatureHeader(endpoint.secret, payloadString, timestamp);
    const deliveryLogId = `whlog_${uuidv4().replace(/-/g, '').slice(0, 16)}`;

    const maxRetries = options?.maxRetries ?? 3;
    const baseDelayMs = options?.baseDelayMs ?? 100;
    let attempt = 0;
    let success = false;
    let lastStatusCode: number | undefined;
    let lastResponseBody: string | undefined;
    let lastErrorMessage: string | undefined;
    let totalDurationMs = 0;

    // Retry loop with exponential backoff & jitter
    while (attempt < maxRetries && !success) {
      attempt++;
      const startTime = Date.now();

      try {
        if (options?.simulate) {
          // Simulation mode for tests / dry-runs
          lastStatusCode = 200;
          lastResponseBody = '{"received": true}';
          success = true;
          totalDurationMs = Date.now() - startTime;
          break;
        }

        const res = await safeSsrfRequest(endpoint.url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'User-Agent': 'EnterpriseCore-WebhookDispatcher/1.0',
            'X-Webhook-Event': eventName,
            'X-Webhook-Id': webhookId,
            'X-Webhook-Delivery': deliveryLogId,
            'X-Webhook-Signature': signatureHeader,
            'X-Webhook-Timestamp': String(timestamp),
          },
          body: payloadString,
          timeoutMs: options?.timeoutMs ?? 10000,
          maxRedirects: 3,
        });

        totalDurationMs = res.durationMs;
        lastStatusCode = res.statusCode;
        lastResponseBody = res.body.slice(0, 2048);

        if (res.statusCode >= 200 && res.statusCode < 300) {
          success = true;
          break;
        } else if (res.statusCode >= 400 && res.statusCode < 500) {
          // Client error: remote server rejected payload, non-retryable
          lastErrorMessage = `Remote returned HTTP ${res.statusCode} (Client Error)`;
          break;
        } else {
          // 5xx Server error: retryable
          lastErrorMessage = `Remote returned HTTP ${res.statusCode} (Server Error)`;
        }
      } catch (err: any) {
        totalDurationMs = Date.now() - startTime;
        lastErrorMessage = err.message || 'Dispatch network error';
        if (err instanceof BadRequestException) {
          // SSRF or redirect blocked: immediate abort, non-retryable
          break;
        }
      }

      // If failed and more retries remaining, execute jittered exponential backoff
      if (!success && attempt < maxRetries) {
        const jitter = Math.floor(Math.random() * 40);
        const delay = Math.min(baseDelayMs * Math.pow(2, attempt - 1) + jitter, 5000);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }

    const deliveryLog: WebhookDeliveryLog = {
      id: deliveryLogId,
      webhookId,
      eventName,
      payload,
      statusCode: lastStatusCode,
      responseBody: lastResponseBody,
      isSuccessful: success,
      attempts: attempt,
      errorMessage: lastErrorMessage,
      durationMs: totalDurationMs,
      deliveredAt: new Date(),
    };

    // Store in-memory
    this.deliveryLogs.unshift(deliveryLog);

    // Persist to PostgreSQL under tenant RLS
    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO webhook_delivery_logs (
            id, webhook_id, event_type, payload, response_status, response_body, duration_ms, attempt, success, error_message, tenant_id, created_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, CURRENT_TIMESTAMP)`,
          [
            deliveryLogId,
            webhookId,
            eventName,
            JSON.stringify(payload),
            lastStatusCode || null,
            lastResponseBody || null,
            totalDurationMs,
            attempt,
            success,
            lastErrorMessage || null,
            endpoint.tenantId,
          ],
          endpoint.tenantId,
        );
      } catch (err: any) {
        this.logger.warn(`Failed to persist delivery log to database: ${err.message}`);
      }
    }

    this.logger.log(
      `[Webhook Delivery] Dispatched ${eventName} to ${endpoint.url} (Success: ${success}, Attempts: ${attempt}, Code: ${lastStatusCode || 'N/A'})`,
    );
    return deliveryLog;
  }

  /**
   * Simulates webhook delivery for testing and developer tooling.
   * Delegates to dispatchWebhook with simulation flag for 100% backwards compatibility.
   *
   * @param webhookId Target webhook ID
   * @param eventName Name of the triggered event
   * @param payload Payload data
   * @returns WebhookDeliveryLog record
   */
  async simulateDelivery(
    webhookId: string,
    eventName: string,
    payload: Record<string, any>,
  ): Promise<WebhookDeliveryLog> {
    return this.dispatchWebhook(webhookId, eventName, payload, { simulate: true });
  }

  /**
   * Retrieves past delivery history logs for a specific webhook.
   *
   * @param webhookId Webhook identifier
   * @param tenantId Tenant identifier
   * @returns List of delivery logs ordered by most recent first
   */
  async getDeliveryLogs(webhookId: string, tenantId: string): Promise<WebhookDeliveryLog[]> {
    const isSuperAdmin = Boolean(RequestContext.getUser()?.isSuperAdmin);
    if (this.dbService?.getPool?.()) {
      try {
        const result = await this.dbService.query(
          `SELECT id, webhook_id as "webhookId", event_type as "eventName", payload, response_status as "statusCode", response_body as "responseBody", success as "isSuccessful", attempt as "attempts", error_message as "errorMessage", duration_ms as "durationMs", created_at as "deliveredAt"
           FROM webhook_delivery_logs
           WHERE webhook_id = $1 AND (tenant_id = $2 OR $3::boolean = true)
           ORDER BY created_at DESC`,
          [webhookId, tenantId, isSuperAdmin],
          tenantId,
        );
        if (result.rows && result.rows.length > 0) {
          return result.rows.map((row: any) => ({
            id: row.id,
            webhookId: row.webhookId,
            eventName: row.eventName,
            payload: typeof row.payload === 'string' ? JSON.parse(row.payload) : row.payload,
            statusCode: row.statusCode,
            responseBody: row.responseBody,
            isSuccessful: row.isSuccessful,
            attempts: row.attempts,
            errorMessage: row.errorMessage,
            durationMs: row.durationMs,
            deliveredAt: new Date(row.deliveredAt),
          }));
        }
      } catch (err: any) {
        this.logger.warn(`Failed to query delivery logs: ${err.message}`);
      }
    }

    return this.deliveryLogs.filter(
      (log) => log.webhookId === webhookId,
    );
  }
}
