/**
 * @fileoverview Fast Lock Dual-Mode PostgreSQL & In-Memory Persistence Repository
 * @module modules/iam/repositories/fast-lock.repository
 * @description
 * Persists salted Argon2id PIN credentials (`user_fast_lock_credentials`),
 * tenant Fast Lock security policies (`fast_lock_policies`), authoritative
 * session lock state (`sessions`), and redacted audit trails (`audit_logs`).
 */

import { Injectable, Logger, Optional } from '@nestjs/common';
import { PoolClient } from 'pg';
import { v4 as uuidv4 } from 'uuid';
import { DatabaseService } from '../../../infrastructure/database/database.service';

export interface FastLockCredentialRecord {
  userId: string;
  tenantId: string;
  pinHash: string | null;
  previousPinHashes: string[];
  isEnabled: boolean;
  inactivityTimeoutMinutes: number | null;
  lockOnTabHidden: boolean;
  failedAttempts: number;
  cooldownUntil: Date | null;
  lockedUntil: Date | null;
  pinUpdatedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface FastLockPolicyRecord {
  tenantId: string;
  enforceFastLock: boolean;
  defaultInactivityMinutes: number;
  maxInactivityMinutes: number;
  allowUserOverride: boolean;
  allowDisableAutoLock: boolean;
  requireLockOnTabHidden: boolean;
  maxPinAttempts: number;
  pinLockoutMinutes: number;
  updatedBy?: string | null;
  updatedAt: Date;
}

export interface DbSessionLockRecord {
  sid: string;
  userId: string;
  tenantId: string;
  isLocked: boolean;
  lockedAt: Date | null;
  lockReason: string | null;
  lastActivityAt: Date;
  expiresAt: Date;
  isRevoked: boolean;
}

export interface FastLockUserSummary {
  id: string;
  email: string;
  fullName: string;
  passwordHash: string;
  isActive: boolean;
  tenantId: string;
  tenantName: string;
  roleLabel: string;
  avatarUrl: string;
}

export interface FastLockAuditItem {
  id: string;
  action: string;
  actorId: string;
  resourceId: string | null;
  tenantId: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

const DEFAULT_POLICY_VALUES = {
  enforceFastLock: false,
  defaultInactivityMinutes: 5,
  maxInactivityMinutes: 30,
  allowUserOverride: true,
  allowDisableAutoLock: true,
  requireLockOnTabHidden: false,
  maxPinAttempts: 5,
  pinLockoutMinutes: 15,
};

const REDACTED_KEYS = new Set(['pin', 'confirmpin', 'newpin', 'currentpin', 'pinhash', 'password']);

function redactAuditMetadata(raw?: Record<string, unknown>): Record<string, unknown> {
  if (!raw || typeof raw !== 'object') return {};
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(raw)) {
    clean[k] = REDACTED_KEYS.has(k.toLowerCase()) ? '[REDACTED]' : v;
  }
  return clean;
}

@Injectable()
export class FastLockRepository {
  private readonly logger = new Logger(FastLockRepository.name);
  private readonly credMemory = new Map<string, FastLockCredentialRecord>();
  private readonly policyMemory = new Map<string, FastLockPolicyRecord>();
  private readonly sessionMemory = new Map<string, DbSessionLockRecord>();
  private readonly auditMemory: FastLockAuditItem[] = [];

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  isAvailable(): boolean {
    return Boolean(this.dbService?.getPool?.());
  }

  private async withBypass<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
    return this.dbService!.transaction(async (client) => {
      await client.query("SET LOCAL app.bypass_rls = 'on';");
      return work(client);
    });
  }

  async getCredential(userId: string): Promise<FastLockCredentialRecord | null> {
    if (!this.isAvailable()) {
      return this.credMemory.get(userId) || null;
    }
    return this.withBypass(async (client) => {
      const res = await client.query<Record<string, unknown>>(
        `SELECT * FROM user_fast_lock_credentials WHERE user_id = $1 LIMIT 1`,
        [userId],
      );
      if (res.rows.length === 0) return null;
      return this.mapCredentialRow(res.rows[0]);
    });
  }

  async upsertCredential(record: FastLockCredentialRecord): Promise<FastLockCredentialRecord> {
    const next = { ...record, updatedAt: new Date() };
    this.credMemory.set(record.userId, next);
    if (!this.isAvailable()) return next;

    await this.withBypass(async (client) => {
      await client.query(
        `INSERT INTO user_fast_lock_credentials (
           user_id, tenant_id, pin_hash, previous_pin_hashes, is_enabled,
           inactivity_timeout_minutes, lock_on_tab_hidden, failed_attempts,
           cooldown_until, locked_until, pin_updated_at, created_at, updated_at
         ) VALUES ($1, $2, $3, $4::jsonb, $5, $6, $7, $8, $9, $10, $11, $12, NOW())
         ON CONFLICT (user_id) DO UPDATE SET
           pin_hash = EXCLUDED.pin_hash,
           previous_pin_hashes = EXCLUDED.previous_pin_hashes,
           is_enabled = EXCLUDED.is_enabled,
           inactivity_timeout_minutes = EXCLUDED.inactivity_timeout_minutes,
           lock_on_tab_hidden = EXCLUDED.lock_on_tab_hidden,
           failed_attempts = EXCLUDED.failed_attempts,
           cooldown_until = EXCLUDED.cooldown_until,
           locked_until = EXCLUDED.locked_until,
           pin_updated_at = EXCLUDED.pin_updated_at,
           updated_at = NOW()`,
        [
          next.userId,
          next.tenantId,
          next.pinHash,
          JSON.stringify(next.previousPinHashes || []),
          next.isEnabled,
          next.inactivityTimeoutMinutes,
          next.lockOnTabHidden,
          next.failedAttempts,
          next.cooldownUntil,
          next.lockedUntil,
          next.pinUpdatedAt,
          next.createdAt,
        ],
      );
    });
    return next;
  }

  async getPolicy(tenantId: string): Promise<FastLockPolicyRecord> {
    const tid = tenantId || 'system';
    const fallback: FastLockPolicyRecord = {
      tenantId: tid,
      ...DEFAULT_POLICY_VALUES,
      updatedBy: null,
      updatedAt: new Date(),
    };
    if (!this.isAvailable()) {
      return this.policyMemory.get(tid) || fallback;
    }
    try {
      const res = await this.dbService!.query<Record<string, unknown>>(
        `SELECT * FROM fast_lock_policies WHERE tenant_id = $1 LIMIT 1`,
        [tid],
        tid,
      );
      if (res.rows.length === 0) return fallback;
      const r = res.rows[0];
      return {
        tenantId: String(r.tenant_id),
        enforceFastLock: Boolean(r.enforce_fast_lock),
        defaultInactivityMinutes: Number(r.default_inactivity_minutes),
        maxInactivityMinutes: Number(r.max_inactivity_minutes),
        allowUserOverride: Boolean(r.allow_user_override),
        allowDisableAutoLock: Boolean(r.allow_disable_auto_lock),
        requireLockOnTabHidden: Boolean(r.require_lock_on_tab_hidden),
        maxPinAttempts: Number(r.max_pin_attempts),
        pinLockoutMinutes: Number(r.pin_lockout_minutes),
        updatedBy: r.updated_by ? String(r.updated_by) : null,
        updatedAt: r.updated_at ? new Date(String(r.updated_at)) : new Date(),
      };
    } catch {
      return this.policyMemory.get(tid) || fallback;
    }
  }

  async upsertPolicy(policy: FastLockPolicyRecord): Promise<FastLockPolicyRecord> {
    const next = { ...policy, updatedAt: new Date() };
    this.policyMemory.set(next.tenantId, next);
    if (!this.isAvailable()) return next;

    await this.dbService!.query(
      `INSERT INTO fast_lock_policies (
         tenant_id, enforce_fast_lock, default_inactivity_minutes, max_inactivity_minutes,
         allow_user_override, allow_disable_auto_lock, require_lock_on_tab_hidden,
         max_pin_attempts, pin_lockout_minutes, updated_by, updated_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW())
       ON CONFLICT (tenant_id) DO UPDATE SET
         enforce_fast_lock = EXCLUDED.enforce_fast_lock,
         default_inactivity_minutes = EXCLUDED.default_inactivity_minutes,
         max_inactivity_minutes = EXCLUDED.max_inactivity_minutes,
         allow_user_override = EXCLUDED.allow_user_override,
         allow_disable_auto_lock = EXCLUDED.allow_disable_auto_lock,
         require_lock_on_tab_hidden = EXCLUDED.require_lock_on_tab_hidden,
         max_pin_attempts = EXCLUDED.max_pin_attempts,
         pin_lockout_minutes = EXCLUDED.pin_lockout_minutes,
         updated_by = EXCLUDED.updated_by,
         updated_at = NOW()`,
      [
        next.tenantId,
        next.enforceFastLock,
        next.defaultInactivityMinutes,
        next.maxInactivityMinutes,
        next.allowUserOverride,
        next.allowDisableAutoLock,
        next.requireLockOnTabHidden,
        next.maxPinAttempts,
        next.pinLockoutMinutes,
        next.updatedBy || null,
      ],
      next.tenantId,
    );
    return next;
  }

  async upsertSessionRecord(params: {
    sid: string;
    userId: string;
    tenantId: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<void> {
    const rec: DbSessionLockRecord = {
      sid: params.sid,
      userId: params.userId,
      tenantId: params.tenantId,
      isLocked: false,
      lockedAt: null,
      lockReason: null,
      lastActivityAt: new Date(),
      expiresAt: params.expiresAt,
      isRevoked: false,
    };
    this.sessionMemory.set(params.sid, rec);
    if (!this.isAvailable()) return;

    try {
      await this.withBypass(async (client) => {
        await client.query(
          `INSERT INTO sessions (id, user_id, token_hash, expires_at, is_revoked, is_locked, last_activity_at, tenant_id)
           VALUES ($1, $2, $3, $4, false, false, NOW(), $5)
           ON CONFLICT (id) DO UPDATE SET
             token_hash = EXCLUDED.token_hash,
             expires_at = EXCLUDED.expires_at,
             tenant_id = EXCLUDED.tenant_id,
             updated_at = NOW()`,
          [params.sid, params.userId, params.tokenHash, params.expiresAt, params.tenantId],
        );
      });
    } catch (err) {
      this.logger.warn(`[FastLockRepo] Failed to upsert session row '${params.sid}': ${(err as Error).message}`);
    }
  }

  async getSessionRecord(sid: string): Promise<DbSessionLockRecord | null> {
    if (!this.isAvailable()) return this.sessionMemory.get(sid) || null;
    try {
      return await this.withBypass(async (client) => {
        const res = await client.query<Record<string, unknown>>(
          `SELECT id, user_id, tenant_id, is_locked, locked_at, lock_reason, last_activity_at, expires_at, is_revoked
           FROM sessions WHERE id = $1 LIMIT 1`,
          [sid],
        );
        if (res.rows.length === 0) return null;
        const r = res.rows[0];
        return {
          sid: String(r.id),
          userId: String(r.user_id),
          tenantId: String(r.tenant_id),
          isLocked: Boolean(r.is_locked),
          lockedAt: r.locked_at ? new Date(String(r.locked_at)) : null,
          lockReason: r.lock_reason ? String(r.lock_reason) : null,
          lastActivityAt: r.last_activity_at ? new Date(String(r.last_activity_at)) : new Date(),
          expiresAt: new Date(String(r.expires_at)),
          isRevoked: Boolean(r.is_revoked),
        };
      });
    } catch {
      return this.sessionMemory.get(sid) || null;
    }
  }

  async updateSessionLock(
    sid: string,
    userId: string,
    params: { isLocked: boolean; lockReason?: string | null },
  ): Promise<void> {
    const existing = this.sessionMemory.get(sid);
    if (existing) {
      existing.isLocked = params.isLocked;
      existing.lockedAt = params.isLocked ? new Date() : null;
      existing.lockReason = params.isLocked ? params.lockReason || 'MANUAL' : null;
      if (!params.isLocked) existing.lastActivityAt = new Date();
    }
    if (!this.isAvailable()) return;

    await this.withBypass(async (client) => {
      await client.query(
        `UPDATE sessions
         SET is_locked = $3,
             locked_at = CASE WHEN $3 THEN NOW() ELSE NULL END,
             lock_reason = CASE WHEN $3 THEN $4 ELSE NULL END,
             last_activity_at = CASE WHEN $3 THEN last_activity_at ELSE NOW() END,
             updated_at = NOW()
         WHERE id = $1 AND user_id = $2`,
        [sid, userId, params.isLocked, params.lockReason || 'MANUAL'],
      );
    });
  }

  async touchSessionActivityDb(sid: string): Promise<void> {
    const existing = this.sessionMemory.get(sid);
    if (existing && !existing.isLocked && !existing.isRevoked) {
      existing.lastActivityAt = new Date();
    }
    if (!this.isAvailable()) return;
    await this.withBypass(async (client) => {
      await client.query(
        `UPDATE sessions SET last_activity_at = NOW(), updated_at = NOW()
         WHERE id = $1 AND is_revoked = false AND is_locked = false`,
        [sid],
      );
    }).catch(() => undefined);
  }

  async revokeSessionDb(sid: string): Promise<void> {
    const existing = this.sessionMemory.get(sid);
    if (existing) {
      existing.isRevoked = true;
      existing.isLocked = false;
    }
    if (!this.isAvailable()) return;
    await this.withBypass(async (client) => {
      await client.query(`UPDATE sessions SET is_revoked = true, updated_at = NOW() WHERE id = $1`, [sid]);
    }).catch(() => undefined);
  }

  async loadUserAuthSummary(userId: string, activeTenantId: string): Promise<FastLockUserSummary | null> {
    if (!this.isAvailable()) return null;
    return this.withBypass(async (client) => {
      const res = await client.query<Record<string, unknown>>(
        `SELECT u.id, u.email, u.password_hash, u.first_name, u.last_name, u.status, u.metadata,
                COALESCE(t.name, $2) AS tenant_name,
                COALESCE(
                  NULLIF(
                    (
                      SELECT string_agg(sub.name, ', ' ORDER BY sub.priority ASC, sub.name ASC)
                      FROM (
                        SELECT DISTINCT r.name, COALESCE(r.priority, 100) AS priority
                        FROM iam_user_role_assignments a
                        JOIN roles r ON r.id = a.role_id
                        WHERE a.user_id = u.id AND a.tenant_id = $2
                          AND a.is_active = true AND r.is_active = true AND r.deleted_at IS NULL
                          AND a.valid_from <= NOW() AND (a.valid_until IS NULL OR a.valid_until > NOW())
                      ) sub
                    ),
                    ''
                  ),
                  (
                    SELECT string_agg(sub2.name, ', ' ORDER BY sub2.is_default DESC, sub2.priority ASC, sub2.name ASC)
                    FROM (
                      SELECT DISTINCT r.name, m.is_default, COALESCE(r.priority, 100) AS priority
                      FROM user_tenant_memberships m
                      JOIN roles r ON r.id = m.role_id
                      WHERE m.user_id = u.id AND m.tenant_id = $2 AND m.is_active = true
                        AND r.is_active = true AND r.deleted_at IS NULL
                    ) sub2
                  ),
                  (
                    SELECT string_agg(DISTINCT r.name, ', ')
                    FROM user_roles ur
                    JOIN roles r ON r.id = ur.role_id
                    WHERE ur.user_id = u.id AND r.deleted_at IS NULL
                  )
                ) AS role_name
         FROM users u
         LEFT JOIN tenants t ON t.id = $2
         WHERE u.id = $1
         LIMIT 1`,
        [userId, activeTenantId],
      );
      if (res.rows.length === 0) return null;
      const r = res.rows[0];
      const meta = (r.metadata as Record<string, unknown>) || {};
      const fullName = `${r.first_name || ''} ${r.last_name || ''}`.trim() || String(r.email);
      return {
        id: String(r.id),
        email: String(r.email),
        fullName,
        passwordHash: String(r.password_hash),
        isActive: r.status === 'active',
        tenantId: activeTenantId,
        tenantName: String(r.tenant_name || activeTenantId),
        roleLabel: r.role_name ? String(r.role_name) : String(meta.specialty || 'Staff'),
        avatarUrl: typeof meta.avatar === 'string' ? meta.avatar : '',
      };
    });
  }

  async recordAudit(entry: {
    tenantId: string;
    userId: string;
    sid?: string;
    action: string;
    resourceId?: string;
    metadata?: Record<string, unknown>;
  }): Promise<void> {
    const id = `audit_${uuidv4().replace(/-/g, '').slice(0, 16)}`;
    const cleanMeta = redactAuditMetadata({ ...entry.metadata, sid: entry.sid });
    const item: FastLockAuditItem = {
      id,
      action: entry.action,
      actorId: entry.userId,
      resourceId: entry.resourceId || entry.sid || entry.userId,
      tenantId: entry.tenantId,
      metadata: cleanMeta,
      createdAt: new Date().toISOString(),
    };
    this.auditMemory.unshift(item);
    if (this.auditMemory.length > 500) this.auditMemory.pop();

    if (!this.isAvailable()) return;
    try {
      await this.dbService!.query(
        `INSERT INTO audit_logs (id, action, actor_id, actor_type, resource_type, resource_id, changes, tenant_id)
         VALUES ($1, $2, $3, 'user', 'fast_lock', $4, $5::jsonb, $6)`,
        [id, entry.action, entry.userId, item.resourceId, JSON.stringify({ metadata: cleanMeta }), entry.tenantId],
        entry.tenantId,
      );
    } catch (err) {
      this.logger.warn(`[FastLockRepo] Failed to persist audit_logs row: ${(err as Error).message}`);
    }
  }

  async listAudit(tenantId: string, userId?: string, limit = 25): Promise<FastLockAuditItem[]> {
    if (!this.isAvailable()) {
      return this.auditMemory
        .filter((a) => a.tenantId === tenantId && (!userId || a.actorId === userId))
        .slice(0, limit);
    }
    try {
      const params: unknown[] = [tenantId];
      let userFilter = '';
      if (userId) {
        params.push(userId);
        userFilter = `AND actor_id = $2`;
      }
      params.push(limit);
      const res = await this.dbService!.query<Record<string, unknown>>(
        `SELECT id, action, actor_id, resource_id, tenant_id, changes, created_at
         FROM audit_logs
         WHERE tenant_id = $1 AND resource_type = 'fast_lock' ${userFilter}
         ORDER BY created_at DESC
         LIMIT $${params.length}`,
        params,
        tenantId,
      );
      return res.rows.map((r) => ({
        id: String(r.id),
        action: String(r.action),
        actorId: String(r.actor_id),
        resourceId: r.resource_id ? String(r.resource_id) : null,
        tenantId: String(r.tenant_id),
        metadata: (((r.changes as Record<string, unknown>) || {}).metadata as Record<string, unknown>) || {},
        createdAt: new Date(String(r.created_at)).toISOString(),
      }));
    } catch {
      return this.auditMemory
        .filter((a) => a.tenantId === tenantId && (!userId || a.actorId === userId))
        .slice(0, limit);
    }
  }

  private mapCredentialRow(r: Record<string, unknown>): FastLockCredentialRecord {
    return {
      userId: String(r.user_id),
      tenantId: String(r.tenant_id),
      pinHash: r.pin_hash ? String(r.pin_hash) : null,
      previousPinHashes: Array.isArray(r.previous_pin_hashes)
        ? (r.previous_pin_hashes as string[])
        : [],
      isEnabled: Boolean(r.is_enabled),
      inactivityTimeoutMinutes:
        r.inactivity_timeout_minutes === null || r.inactivity_timeout_minutes === undefined
          ? null
          : Number(r.inactivity_timeout_minutes),
      lockOnTabHidden: Boolean(r.lock_on_tab_hidden),
      failedAttempts: Number(r.failed_attempts || 0),
      cooldownUntil: r.cooldown_until ? new Date(String(r.cooldown_until)) : null,
      lockedUntil: r.locked_until ? new Date(String(r.locked_until)) : null,
      pinUpdatedAt: r.pin_updated_at ? new Date(String(r.pin_updated_at)) : null,
      createdAt: r.created_at ? new Date(String(r.created_at)) : new Date(),
      updatedAt: r.updated_at ? new Date(String(r.updated_at)) : new Date(),
    };
  }
}
