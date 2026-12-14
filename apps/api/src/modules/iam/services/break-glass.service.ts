/**
 * @fileoverview CMS Healthcare Break-Glass Emergency Access Service
 * @module modules/iam/services/break-glass.service
 */

import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import { AuthenticatedUser } from '../../../common/types/auth.types';
import { AccessGovernanceService } from './access-governance.service';
import { BreakGlassSessionRecord } from '../types/authorization.types';

export const ALLOWED_EMERGENCY_CATEGORIES = [
  'ACUTE_TRAUMA',
  'CARDIAC_EMERGENCY',
  'ANAPHYLAXIS',
  'CRITICAL_LAB_FOLLOWUP',
  'COVERAGE_HANDOVER',
] as const;

@Injectable()
export class BreakGlassService {
  constructor(
    private readonly dbService: DatabaseService,
    @Optional() private readonly governance?: AccessGovernanceService,
  ) {}

  /** Activates time-limited (max 120 min) single-patient Break-Glass access with mandatory audit logging. */
  async activateEmergencyAccess(
    tenantId: string,
    actor: AuthenticatedUser,
    dto: {
      patientId: string;
      branchId?: string;
      emergencyCategory: string;
      reason: string;
      durationMinutes?: number;
    },
  ): Promise<BreakGlassSessionRecord> {
    if (!dto.reason || dto.reason.trim().length < 15) {
      throw new BadRequestException('Emergency break-glass activation requires a clinical justification (min 15 characters)');
    }

    const duration = Math.min(120, Math.max(5, dto.durationMinutes || 30));
    const patientCheck = await this.dbService.query<{ id: string }>(
      `SELECT id FROM cln_patients WHERE tenant_id = $1 AND id = $2 LIMIT 1`,
      [tenantId, dto.patientId],
      tenantId,
    );
    if (patientCheck.rows.length === 0) {
      throw new NotFoundException(`Patient '${dto.patientId}' not found`);
    }

    const id = `bg_${uuidv4().replace(/-/g, '').slice(0, 14)}`;
    const now = new Date();
    const expires = new Date(now.getTime() + duration * 60_000);

    await this.dbService.query(
      `INSERT INTO cln_break_glass_sessions
         (id, tenant_id, user_id, patient_id, branch_id, emergency_category, reason, activated_at, expires_at, status, review_status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'ACTIVE', 'PENDING_REVIEW')`,
      [
        id,
        tenantId,
        actor.id,
        dto.patientId,
        dto.branchId || null,
        dto.emergencyCategory || 'ACUTE_TRAUMA',
        dto.reason.trim(),
        now,
        expires,
      ],
      tenantId,
    );

    await this.governance?.logAuthzEvent(tenantId, actor.id, 'BREAK_GLASS_ACTIVATED', {
      targetType: 'PATIENT',
      targetId: dto.patientId,
      permission: 'clinical.break_glass.activate',
      decision: 'ALLOWED_BREAK_GLASS',
      reason: dto.reason.trim(),
      branchId: dto.branchId,
      context: { emergencyCategory: dto.emergencyCategory, expiresAt: expires.toISOString() },
    });

    return {
      id,
      tenantId,
      userId: actor.id,
      patientId: dto.patientId,
      branchId: dto.branchId || null,
      emergencyCategory: dto.emergencyCategory,
      reason: dto.reason.trim(),
      activatedAt: now.toISOString(),
      expiresAt: expires.toISOString(),
      status: 'ACTIVE',
      reviewStatus: 'PENDING_REVIEW',
    };
  }

  async listSessions(tenantId: string, onlyActive = false): Promise<BreakGlassSessionRecord[]> {
    const activeSql = onlyActive ? ` AND s.status = 'ACTIVE' AND s.revoked_at IS NULL AND s.expires_at > NOW()` : '';
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT s.*, TRIM(u.first_name || ' ' || u.last_name) AS user_name,
              TRIM(p.first_name || ' ' || p.last_name) AS patient_name
       FROM cln_break_glass_sessions s
       LEFT JOIN users u ON u.id = s.user_id
       LEFT JOIN cln_patients p ON p.id = s.patient_id
       WHERE s.tenant_id = $1${activeSql}
       ORDER BY s.activated_at DESC LIMIT 100`,
      [tenantId],
      tenantId,
    );
    return res.rows.map((r) => ({
      id: String(r.id),
      tenantId: String(r.tenant_id),
      userId: String(r.user_id),
      userName: r.user_name ? String(r.user_name) : undefined,
      patientId: String(r.patient_id),
      patientName: r.patient_name ? String(r.patient_name) : undefined,
      branchId: r.branch_id ? String(r.branch_id) : null,
      emergencyCategory: String(r.emergency_category),
      reason: String(r.reason),
      activatedAt: new Date(String(r.activated_at)).toISOString(),
      expiresAt: new Date(String(r.expires_at)).toISOString(),
      revokedAt: r.revoked_at ? new Date(String(r.revoked_at)).toISOString() : null,
      status: String(r.status) as BreakGlassSessionRecord['status'],
      reviewStatus: String(r.review_status) as BreakGlassSessionRecord['reviewStatus'],
      reviewedBy: r.reviewed_by ? String(r.reviewed_by) : null,
      reviewNotes: r.review_notes ? String(r.review_notes) : null,
      reviewedAt: r.reviewed_at ? new Date(String(r.reviewed_at)).toISOString() : null,
    }));
  }

  async revokeSession(tenantId: string, id: string, actor: AuthenticatedUser) {
    await this.dbService.query(
      `UPDATE cln_break_glass_sessions SET status = 'REVOKED', revoked_at = NOW(), revoked_by = $1 WHERE tenant_id = $2 AND id = $3`,
      [actor.id, tenantId, id],
      tenantId,
    );
    await this.governance?.logAuthzEvent(tenantId, actor.id, 'BREAK_GLASS_REVOKED', {
      targetType: 'BREAK_GLASS',
      targetId: id,
    });
    return { revoked: true, id };
  }

  async reviewSession(
    tenantId: string,
    id: string,
    status: 'APPROVED' | 'FLAGGED',
    notes: string,
    actor: AuthenticatedUser,
  ) {
    await this.dbService.query(
      `UPDATE cln_break_glass_sessions SET review_status = $1, review_notes = $2, reviewed_by = $3, reviewed_at = NOW() WHERE tenant_id = $4 AND id = $5`,
      [status, notes || '', actor.id, tenantId, id],
      tenantId,
    );
    await this.governance?.logAuthzEvent(tenantId, actor.id, 'BREAK_GLASS_REVIEWED', {
      targetType: 'BREAK_GLASS',
      targetId: id,
      decision: status,
      reason: notes,
    });
    return { reviewed: true, id, reviewStatus: status };
  }
}
