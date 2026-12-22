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

import { Injectable, Logger, Optional } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { RequestContext } from '../../common/context/request-context';
import { DatabaseService } from '../../infrastructure/database/database.service';

/**
 * Standard audit trail entry structure.
 */
export interface AuditLogEntry {
  id: string;
  tenantId: string;
  actorId: string;
  actorName?: string;
  actorEmail?: string;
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

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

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
    'refreshtoken',
    'pin',
    'pinhash',
    'currentpin',
    'newpin',
    'confirmpin',
    'cookie',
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
    const ipAddress = RequestContext.getClientIp();
    const userAgent = RequestContext.getUserAgent();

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
      ipAddress,
      userAgent,
      requestId,
      createdAt: new Date(),
    };

    this.logs.unshift(logRecord);

    // Keep in-memory buffer bounded to prevent memory leaks
    if (this.logs.length > 5000) {
      this.logs.pop();
    }

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO audit_logs
             (id, action, actor_id, actor_type, resource_type, resource_id, ip_address, user_agent, changes, tenant_id, created_at)
           VALUES ($1, $2, $3, 'user', $4, $5, $6, $7, $8::jsonb, $9, $10)`,
          [
            logRecord.id,
            logRecord.action,
            logRecord.actorId,
            logRecord.resource,
            logRecord.resourceId || null,
            ipAddress || null,
            userAgent || null,
            JSON.stringify({
              details: logRecord.details,
              diff: logRecord.diff,
              requestId,
            }),
            tenantId,
            logRecord.createdAt,
          ],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[AuditService] Persistent audit write failed: ${(err as Error).message}`);
      }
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
    if (this.dbService?.getPool?.()) {
      try {
        const res = await this.dbService.query<Record<string, unknown>>(
          `SELECT a.id, a.tenant_id, a.actor_id, a.action, a.resource_type, a.resource_id, a.ip_address, a.user_agent, a.changes, a.created_at,
                  TRIM(u.first_name || ' ' || u.last_name) AS actor_name, u.email AS actor_email
           FROM audit_logs a
           LEFT JOIN users u ON u.id = a.actor_id
           WHERE ($2::boolean OR a.tenant_id = $1)
           ORDER BY a.created_at DESC
           LIMIT 250`,
          [tenantId, isSuperAdmin],
          tenantId,
        );
        return res.rows.map((r) => {
          const changes = (r.changes as Record<string, unknown>) || {};
          const actorNameRaw = r.actor_name ? String(r.actor_name).trim() : '';
          const actorEmail = r.actor_email ? String(r.actor_email).trim() : undefined;
          return {
            id: String(r.id),
            tenantId: String(r.tenant_id),
            actorId: String(r.actor_id),
            actorName: actorNameRaw || actorEmail,
            actorEmail,
            action: String(r.action),
            resource: String(r.resource_type),
            resourceId: r.resource_id ? String(r.resource_id) : undefined,
            details: changes.details as Record<string, any> | undefined,
            diff: changes.diff as Record<string, { old: any; new: any }> | undefined,
            ipAddress: r.ip_address ? String(r.ip_address) : undefined,
            userAgent: r.user_agent ? String(r.user_agent) : undefined,
            requestId: typeof changes.requestId === 'string' ? changes.requestId : undefined,
            createdAt: new Date(String(r.created_at)),
          };
        });
      } catch (err) {
        this.logger.warn(`[AuditService] Persistent audit query fallback: ${(err as Error).message}`);
      }
    }
    return this.logs.filter((log) => log.tenantId === tenantId || isSuperAdmin);
  }
}
