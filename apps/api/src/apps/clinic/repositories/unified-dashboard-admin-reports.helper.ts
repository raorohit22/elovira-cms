/**
 * @fileoverview Parameterized PostgreSQL Queries for Administration & Reports Sections
 * @module apps/clinic/repositories/unified-dashboard-admin-reports.helper
 */

import type { UnifiedAdministrationSection, UnifiedReportsSection } from '@elovira/contracts';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import type { DashboardQueryScope } from './unified-dashboard-clinical.helper';

export async function fetchAdministrationSection(
  db: DatabaseService,
  tenantId: string,
  userId: string,
  canReadAudit: boolean,
): Promise<UnifiedAdministrationSection> {
  const countsRes = await db.query<{
    total_users: number;
    active_users: number;
    configured_roles: number;
    active_branches: number;
    unread_notif: number;
    failed_deliv: number;
    audit_cnt: number;
  }>(
    `SELECT
       (SELECT COUNT(*)::int FROM users WHERE tenant_id = $1) AS total_users,
       (SELECT COUNT(*)::int FROM users WHERE tenant_id = $1 AND status = 'active') AS active_users,
       (SELECT COUNT(*)::int FROM roles WHERE tenant_id = $1 AND deleted_at IS NULL AND COALESCE(is_active, true) = true) AS configured_roles,
       (SELECT COUNT(*)::int FROM cln_branches WHERE tenant_id = $1 AND is_active = true) AS active_branches,
       (SELECT COUNT(*)::int FROM user_notifications WHERE tenant_id = $1 AND recipient_id = $2 AND is_read = false) AS unread_notif,
       (SELECT COUNT(*)::int FROM notification_delivery_logs WHERE tenant_id = $1 AND status = 'FAILED') AS failed_deliv,
       (SELECT COUNT(*)::int FROM iam_authorization_audit_logs WHERE tenant_id = $1 AND created_at >= NOW() - INTERVAL '7 days') AS audit_cnt`,
    [tenantId, userId],
    tenantId,
  );
  const audits = canReadAudit
    ? (
        await db.query<{ id: string; event_type: string; actor_user_id: string | null; target_type: string | null; created_at: string }>(
          `SELECT id, event_type, actor_user_id, target_type, created_at
           FROM iam_authorization_audit_logs WHERE tenant_id = $1 ORDER BY created_at DESC LIMIT 6`,
          [tenantId],
          tenantId,
        )
      ).rows.map((r) => ({
        id: r.id,
        action: r.event_type,
        actorId: r.actor_user_id || 'system',
        resourceType: r.target_type || 'iam',
        createdAt: new Date(r.created_at).toISOString(),
      }))
    : [];
  const c = countsRes.rows[0];
  return {
    totalUsers: c?.total_users ?? 0,
    activeUsers: c?.active_users ?? 0,
    configuredRoles: c?.configured_roles ?? 0,
    activeBranches: c?.active_branches ?? 0,
    unreadNotifications: c?.unread_notif ?? 0,
    failedNotificationDeliveries: c?.failed_deliv ?? 0,
    recentAuditCount: c?.audit_cnt ?? 0,
    recentAudits: audits,
  };
}

export async function fetchReportsSection(
  db: DatabaseService,
  scope: DashboardQueryScope,
): Promise<UnifiedReportsSection> {
  const { tenantId, fromIso, toIso, branchId } = scope;
  const [diagRes, utilRes, revRes] = await Promise.all([
    db.query<{ icd10_code: string; diagnosis_name: string; count: number }>(
      `SELECT d.icd10_code, d.diagnosis_name, COUNT(*)::int AS count
       FROM cln_diagnoses d
       LEFT JOIN cln_encounters e ON d.encounter_id = e.id
       WHERE d.tenant_id = $1 AND d.created_at BETWEEN $2::timestamptz AND $3::timestamptz
         AND ($4::text IS NULL OR e.branch_id = $4)
       GROUP BY d.icd10_code, d.diagnosis_name ORDER BY count DESC LIMIT 6`,
      [tenantId, fromIso, toIso, branchId],
      tenantId,
    ),
    db.query<{ first_name: string; last_name: string; specialty: string; bookings: number; completed: number }>(
      `SELECT p.first_name, p.last_name, p.specialty,
              COUNT(a.id)::int AS bookings,
              COUNT(a.id) FILTER (WHERE a.status = 'COMPLETED')::int AS completed
       FROM cln_practitioners p
       LEFT JOIN cln_appointments a ON a.practitioner_id = p.id AND a.tenant_id = p.tenant_id
         AND a.start_time BETWEEN $2::timestamptz AND $3::timestamptz
         AND ($4::text IS NULL OR a.branch_id = $4)
       WHERE p.tenant_id = $1 AND p.is_active = true
       GROUP BY p.id, p.first_name, p.last_name, p.specialty
       ORDER BY bookings DESC, p.first_name ASC LIMIT 6`,
      [tenantId, fromIso, toIso, branchId],
      tenantId,
    ),
    db.query<{ category: string; sum_amount: string }>(
      `SELECT ii.item_type AS category, COALESCE(SUM(ii.amount), 0) AS sum_amount
       FROM cln_invoice_items ii
       JOIN cln_invoices inv ON ii.invoice_id = inv.id
       LEFT JOIN cln_encounters enc ON inv.encounter_id = enc.id
       WHERE ii.tenant_id = $1 AND ii.created_at BETWEEN $2::timestamptz AND $3::timestamptz
         AND ($4::text IS NULL OR enc.branch_id = $4)
       GROUP BY ii.item_type ORDER BY sum_amount DESC`,
      [tenantId, fromIso, toIso, branchId],
      tenantId,
    ),
  ]);
  return {
    topDiagnoses: diagRes.rows.map((r) => ({ icdCode: r.icd10_code, diagnosisName: r.diagnosis_name, cases: r.count })),
    doctorUtilization: utilRes.rows.map((r) => ({
      doctorName: `Dr. ${r.first_name} ${r.last_name}`.trim(),
      specialty: r.specialty,
      bookings: r.bookings,
      completed: r.completed,
    })),
    revenueByCategory: revRes.rows.map((r) => ({ category: r.category, revenue: Math.round(parseFloat(r.sum_amount || '0') * 100) / 100 })),
  };
}
