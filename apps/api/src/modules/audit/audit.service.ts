/**
 * @fileoverview Security & Compliance Audit Logging Service
 * @module modules/audit/audit.service
 * @description
 * Enterprise audit trail engine tracking sensitive domain actions, administrative changes,
 * and security events across the platform.
 *
 * Capabilities:
 * 1. Automatic Field-Level Diffing: Compares \`beforeState\` and \`afterState\` to capture exact attribute delta.
 * 2. Mandatory Credential Redaction: Automatically masks sensitive fields (\`password\`, \`token\`, \`secret\`,
 *    \`apiKey\`, \`accessToken\`) with \`[REDACTED]\` in both details payloads and diff logs.
 * 3. Multi-Tenant Scoping: Binds audit events to the originating tenant or system scope.
 * 4. Trace Correlation: Associates every audit event with the caller's \`requestId\` for distributed forensics.
 * 5. Bounded Memory Buffer: Enforces a FIFO cap on in-memory buffers to prevent memory leaks before persistent flush.
 *
 * @enterprise-standard SOC 2 Type II / ISO 27001 Audit Logging & Compliance Standard
 */

import { Injectable, Logger } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { RequestContext } from '../../common/context/request-context';

/**
 * Standard audit trail entry structure.
 */
export interface AuditLogEntry {
  id: string;
  tenantId: string;
  actorId: string;
  action: string;
  resource: string;
  resourceId?: string;
  details?: Record<string, any>;
  diff?: Record<string, { old: any; new: any }>;
  ipAddress?: string;
  userAgent?: string;
  requestId?: string;
  createdAt: Date;
}

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);
  private readonly logs: AuditLogEntry[] = [];

  /**
   * Blocklist of sensitive field names that must never be recorded in audit trails.
   */
  private readonly sensitiveFields = new Set([
    'password',
    'passwordhash',
    'secret',
    'token',
    'apikey',
    'accesstoken',
  ]);

  /**
   * Records a security or domain audit event with optional delta diffing and credential scrubbing.
   *
   * @param entry - Audit specifications (actor, action, resource, states).
   * @returns Persisted AuditLogEntry.
   */
  async log(entry: {
    actorId: string;
    action: string;
    resource: string;
    resourceId?: string;
    details?: Record<string, any>;
    beforeState?: Record<string, any>;
    afterState?: Record<string, any>;
    explicitTenantId?: string;
  }): Promise<AuditLogEntry> {
    const tenantId = entry.explicitTenantId || RequestContext.getTenantId() || 'system';
    const requestId = RequestContext.getRequestId();

    // Compute delta diff between old and new state if both are supplied
    let diff: Record<string, { old: any; new: any }> | undefined;
    if (entry.beforeState && entry.afterState) {
      diff = this.computeDiff(entry.beforeState, entry.afterState);
    }

    const logRecord: AuditLogEntry = {
      id: `audit_${uuidv4().replace(/-/g, '').slice(0, 16)}`,
      tenantId,
      actorId: entry.actorId,
      action: entry.action,
      resource: entry.resource,
      resourceId: entry.resourceId,
      details: this.sanitizePayload(entry.details),
      diff,
      requestId,
      createdAt: new Date(),
    };

    this.logs.unshift(logRecord);

    // Keep in-memory buffer bounded to prevent memory leaks
    if (this.logs.length > 5000) {
      this.logs.pop();
    }

    this.logger.log(
      `[Audit] ${entry.action} on ${entry.resource}:${entry.resourceId || 'all'} by actor ${entry.actorId}`,
    );

    return logRecord;
  }

  /**
   * Computes a granular property-by-property diff between old and new objects.
   * Excludes sensitive fields from diff calculation.
   *
   * @param before - Original object state.
   * @param after - Modified object state.
   * @returns Map of changed properties with { old, new } values.
   */
  computeDiff(
    before: Record<string, any>,
    after: Record<string, any>,
  ): Record<string, { old: any; new: any }> {
    const diff: Record<string, { old: any; new: any }> = {};
    const allKeys = new Set([...Object.keys(before), ...Object.keys(after)]);

    for (const key of allKeys) {
      if (this.sensitiveFields.has(key.toLowerCase())) {
        continue; // Never include sensitive passwords/secrets in diff records
      }

      const valOld = before[key];
      const valNew = after[key];

      if (JSON.stringify(valOld) !== JSON.stringify(valNew)) {
        diff[key] = { old: valOld, new: valNew };
      }
    }

    return diff;
  }

  /**
   * Sanitizes a key-value dictionary by replacing sensitive credentials with [REDACTED].
   */
  private sanitizePayload(payload?: Record<string, any>): Record<string, any> | undefined {
    if (!payload) return undefined;
    const sanitized: Record<string, any> = {};

    for (const [k, v] of Object.entries(payload)) {
      if (this.sensitiveFields.has(k.toLowerCase())) {
        sanitized[k] = '[REDACTED]';
      } else {
        sanitized[k] = v;
      }
    }
    return sanitized;
  }

  /**
   * Lists audit logs visible to the requesting tenant.
   *
   * @param tenantId - Requesting tenant partition.
   * @returns Filtered array of AuditLogEntry.
   */
  async listLogs(tenantId: string): Promise<AuditLogEntry[]> {
    const isSuperAdmin = Boolean(RequestContext.getUser()?.isSuperAdmin);
    return this.logs.filter((log) => log.tenantId === tenantId || isSuperAdmin);
  }
}
