/**
 * @fileoverview Workspace Productivity & Communications Repository (Messages, Emails, Notes, Kanban, Todos, Calendar, Contacts)
 * @module apps/clinic/modules/workspace/workspace.repository
 */

import { Injectable, NotFoundException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../../../infrastructure/database/database.service';
import { EventBusService } from '../../../../modules/events/event-bus.service';

@Injectable()
export class WorkspaceRepository {
  constructor(
    private readonly dbService: DatabaseService,
    @Optional() private readonly eventBus?: EventBusService,
  ) {}

  async listChatContacts(tenantId: string, includeSuperAdmin = false, includeEmail = false) {
    const superAdminGuard = includeSuperAdmin
      ? ''
      : ` AND NOT EXISTS (SELECT 1 FROM user_roles ur_sa WHERE ur_sa.user_id = u.id AND ur_sa.role_id = 'role_superadmin')`;
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT u.id, TRIM(u.first_name || ' ' || u.last_name) AS name, u.email,
              COALESCE(u.metadata->>'avatar', '') AS avatar,
              COALESCE(
                NULLIF(u.metadata->>'specialty', ''),
                NULLIF(u.metadata->>'department', ''),
                NULLIF((
                  SELECT string_agg(sub.name, ', ' ORDER BY sub.priority ASC, sub.name ASC)
                  FROM (
                    SELECT DISTINCT r.name, COALESCE(r.priority, 100) AS priority
                    FROM iam_user_role_assignments a
                    JOIN roles r ON r.id = a.role_id
                    WHERE a.user_id = u.id AND a.tenant_id = $1 AND a.is_active = true
                      AND r.is_active = true AND r.deleted_at IS NULL
                      AND a.valid_from <= NOW() AND (a.valid_until IS NULL OR a.valid_until > NOW())
                  ) sub
                ), ''),
                NULLIF((
                  SELECT string_agg(sub2.name, ', ' ORDER BY sub2.is_default DESC, sub2.priority ASC, sub2.name ASC)
                  FROM (
                    SELECT DISTINCT r.name, m.is_default, COALESCE(r.priority, 100) AS priority
                    FROM user_tenant_memberships m
                    JOIN roles r ON r.id = m.role_id
                    WHERE m.user_id = u.id AND m.tenant_id = $1 AND m.is_active = true
                      AND r.is_active = true AND r.deleted_at IS NULL
                  ) sub2
                ), ''),
                NULLIF((
                  SELECT string_agg(DISTINCT r.name, ', ')
                  FROM user_roles ur
                  JOIN roles r ON r.id = ur.role_id
                  WHERE ur.user_id = u.id AND r.deleted_at IS NULL
                ), ''),
                'Staff'
              ) AS role,
              u.status
       FROM users u
       WHERE u.tenant_id = $1${superAdminGuard}
       ORDER BY u.first_name ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows.map((r) => ({
      id: String(r.id),
      name: String(r.name || r.email),
      email: includeEmail ? String(r.email) : '',
      avatar: String(r.avatar || ''),
      role: String(r.role || 'Staff'),
      status: r.status === 'active' ? 'online' : 'offline',
    }));
  }

  async listMessages(tenantId: string, portalScope?: string, peerId?: string, callerUserId?: string) {
    const params: unknown[] = [tenantId];
    let where = `cln_messages.tenant_id = $1`;
    if (portalScope) {
      params.push(portalScope);
      where += ` AND portal_scope = $${params.length}`;
    }
    if (callerUserId && peerId) {
      params.push(callerUserId, peerId);
      where += ` AND ((sender_id = $${params.length - 1} AND recipient_id = $${params.length}) OR (sender_id = $${params.length} AND recipient_id = $${params.length - 1}) OR thread_id = $${params.length})`;
    } else if (callerUserId) {
      params.push(callerUserId);
      where += ` AND (sender_id = $${params.length} OR recipient_id = $${params.length})`;
    } else if (peerId) {
      params.push(peerId);
      where += ` AND (sender_id = $${params.length} OR recipient_id = $${params.length} OR thread_id = $${params.length})`;
    }
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT cln_messages.id, thread_id AS "threadId", portal_scope AS "portalScope",
              sender_id AS "senderId", sender_name AS "senderName",
              COALESCE(sr.name, NULLIF(sender_role, ''), 'Staff') AS "senderRole",
              sender_avatar AS "senderAvatar", recipient_id AS "recipientId", recipient_name AS "recipientName",
              COALESCE(rr.name, NULLIF(recipient_role, ''), 'Staff') AS "recipientRole",
              body AS content, is_read AS "isRead",
              TO_CHAR(cln_messages.created_at, 'HH12:MI AM') AS time, cln_messages.created_at AS "createdAt"
       FROM cln_messages
       LEFT JOIN roles sr ON (sr.id = sender_role OR sr.code = sender_role) AND sr.deleted_at IS NULL
       LEFT JOIN roles rr ON (rr.id = recipient_role OR rr.code = recipient_role) AND rr.deleted_at IS NULL
       WHERE ${where} ORDER BY cln_messages.created_at ASC`,
      params,
      tenantId,
    );
    return res.rows;
  }

  async sendMessage(tenantId: string, dto: Record<string, unknown>) {
    const id = `msg_${crypto.randomBytes(6).toString('hex')}`;
    const [senderRole, recipientRole] = await Promise.all([
      this.resolveRoleLabel(tenantId, dto.senderRole ? String(dto.senderRole) : 'Staff'),
      this.resolveRoleLabel(tenantId, dto.recipientRole ? String(dto.recipientRole) : 'Staff'),
    ]);
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO cln_messages (
         id, tenant_id, thread_id, portal_scope, sender_id, sender_name, sender_role,
         sender_avatar, recipient_id, recipient_name, recipient_role, body, is_read
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,false)
       RETURNING id, thread_id AS "threadId", portal_scope AS "portalScope",
                 sender_id AS "senderId", sender_name AS "senderName", sender_role AS "senderRole",
                 sender_avatar AS "senderAvatar", recipient_id AS "recipientId", recipient_name AS "recipientName",
                 recipient_role AS "recipientRole", body AS content, is_read AS "isRead",
                 TO_CHAR(created_at, 'HH12:MI AM') AS time, created_at AS "createdAt"`,
      [
        id, tenantId, String(dto.threadId || dto.recipientId || 'general'), String(dto.portalScope || 'general'),
        String(dto.senderId || 'usr_superadmin_system'), String(dto.senderName || 'Clinic Staff'), senderRole,
        String(dto.senderAvatar || ''), String(dto.recipientId || 'usr_doctor_smith'),
        String(dto.recipientName || 'Recipient'), recipientRole, String(dto.content || dto.body || '').trim(),
      ],
      tenantId,
    );
    const created = res.rows[0];
    if (created && String(created.recipientId || '') !== String(created.senderId || '')) {
      this.eventBus?.publish(
        'workspace.message.received',
        {
          messageId: created.id,
          threadId: created.threadId,
          senderId: created.senderId,
          senderName: created.senderName,
          recipientId: created.recipientId,
          preview: String(created.content || '').slice(0, 140),
        },
        tenantId,
      ).catch(() => undefined);
    }
    return created;
  }

  async listEmails(tenantId: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, folder, sender_name AS sender, from_email AS "from", to_email AS "to", cc_email AS cc,
              subject, preview, body, unread, starred, has_attachments AS attachments,
              avatar_url AS avatar, initials, color_class AS color,
              TO_CHAR(created_at, 'HH12:MI AM') AS time, TO_CHAR(created_at, 'DD Mon') AS date
       FROM cln_emails WHERE tenant_id = $1 ORDER BY created_at DESC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async createEmail(tenantId: string, dto: Record<string, unknown>) {
    const id = `eml_${crypto.randomBytes(6).toString('hex')}`;
    const subject = String(dto.subject || '(No Subject)').trim();
    const body = String(dto.body || '');
    const senderName = String(dto.sender || dto.from || 'Clinic Staff');
    const initials = senderName.split(/\s+/).map((p) => p[0] || '').join('').slice(0, 2).toUpperCase() || 'EL';
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO cln_emails (
         id, tenant_id, folder, sender_name, from_email, to_email, cc_email,
         subject, preview, body, unread, starred, has_attachments, avatar_url, initials
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,false,false,false,'',$11)
       RETURNING id, folder, sender_name AS sender, from_email AS "from", to_email AS "to", cc_email AS cc,
                 subject, preview, body, unread, starred, has_attachments AS attachments,
                 avatar_url AS avatar, initials, color_class AS color,
                 TO_CHAR(created_at, 'HH12:MI AM') AS time, TO_CHAR(created_at, 'DD Mon') AS date`,
      [id, tenantId, String(dto.folder || 'sent'), senderName, String(dto.from || 'admin@elovira.dev'), String(dto.to || ''), String(dto.cc || ''), subject, body.slice(0, 90), body, initials],
      tenantId,
    );
    return res.rows[0];
  }

  async updateEmail(tenantId: string, id: string, dto: { unread?: boolean; starred?: boolean; folder?: string }) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE cln_emails SET unread = COALESCE($1, unread), starred = COALESCE($2, starred),
       folder = COALESCE($3, folder) WHERE tenant_id = $4 AND id = $5 RETURNING *`,
      [dto.unread ?? null, dto.starred ?? null, dto.folder ?? null, tenantId, id],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Email '${id}' not found`);
    return res.rows[0];
  }

  async deleteEmail(tenantId: string, id: string) {
    await this.dbService.query(`DELETE FROM cln_emails WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }

  async listNotes(tenantId: string, ownerUserId?: string) {
    const params: unknown[] = [tenantId];
    let ownerFilter = '';
    if (ownerUserId) {
      params.push(ownerUserId);
      ownerFilter = ` AND (user_id = $${params.length} OR user_id IS NULL)`;
    }
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, title, TO_CHAR(note_date, 'DD Mon YYYY') AS date, description, priority, tag,
              assignee_name AS "assigneeName", assignee_avatar AS "assigneeAvatar", starred, status, category
       FROM cln_notes WHERE tenant_id = $1${ownerFilter} ORDER BY created_at DESC`,
      params,
      tenantId,
    );
    return res.rows;
  }

  async createNote(tenantId: string, dto: Record<string, unknown>, ownerUserId?: string) {
    const id = `note_${crypto.randomBytes(6).toString('hex')}`;
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO cln_notes (id, tenant_id, user_id, title, description, priority, tag, assignee_name, assignee_avatar, starred, status, category)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
       RETURNING id, title, TO_CHAR(note_date, 'DD Mon YYYY') AS date, description, priority, tag,
                 assignee_name AS "assigneeName", assignee_avatar AS "assigneeAvatar", starred, status, category`,
      [id, tenantId, ownerUserId ?? null, String(dto.title || 'Note'), String(dto.description || ''), String(dto.priority || 'Medium'), String(dto.tag || 'Work'), String(dto.assigneeName || 'Clinic Staff'), String(dto.assigneeAvatar || ''), Boolean(dto.starred), String(dto.status || 'Active'), String(dto.category || 'all')],
      tenantId,
    );
    return res.rows[0];
  }

  async updateNote(tenantId: string, id: string, dto: Record<string, unknown>, ownerUserId?: string) {
    const params: unknown[] = [dto.title ?? null, dto.description ?? null, dto.priority ?? null, dto.tag ?? null, dto.starred ?? null, dto.status ?? null, dto.category ?? null, tenantId, id];
    let ownerFilter = '';
    if (ownerUserId) {
      params.push(ownerUserId);
      ownerFilter = ` AND (user_id = $${params.length} OR user_id IS NULL)`;
    }
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE cln_notes SET title = COALESCE($1, title), description = COALESCE($2, description),
       priority = COALESCE($3, priority), tag = COALESCE($4, tag), starred = COALESCE($5, starred),
       status = COALESCE($6, status), category = COALESCE($7, category), updated_at = NOW()
       WHERE tenant_id = $8 AND id = $9${ownerFilter}
       RETURNING id, title, TO_CHAR(note_date, 'DD Mon YYYY') AS date, description, priority, tag,
                 assignee_name AS "assigneeName", assignee_avatar AS "assigneeAvatar", starred, status, category`,
      params,
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Note '${id}' not found`);
    return res.rows[0];
  }

  async deleteNote(tenantId: string, id: string, ownerUserId?: string) {
    const params: unknown[] = [tenantId, id];
    let ownerFilter = '';
    if (ownerUserId) {
      params.push(ownerUserId);
      ownerFilter = ` AND (user_id = $${params.length} OR user_id IS NULL)`;
    }
    await this.dbService.query(`DELETE FROM cln_notes WHERE tenant_id = $1 AND id = $2${ownerFilter}`, params, tenantId);
    return { deleted: true, id };
  }

  async listWorkspaceTasks(tenantId: string, kind: 'KANBAN' | 'TODO') {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, title, description, status, board_status AS "boardStatus", priority, budget,
              tags, assignees_json AS assignees, tasks_completed AS "tasksCompleted",
              tasks_total AS "tasksTotal", progress, is_starred AS "isStarred", is_completed AS "isCompleted",
              comments_count AS comments, attachments_count AS attachments,
              TO_CHAR(COALESCE(due_date, created_at), 'DD Mon YYYY') AS "dueDate",
              TO_CHAR(created_at, 'DD Mon YYYY') AS "createdDate"
       FROM tasks WHERE tenant_id = $1 AND task_kind = $2 ORDER BY created_at DESC`,
      [tenantId, kind],
      tenantId,
    );
    return res.rows;
  }

  async createWorkspaceTask(tenantId: string, kind: 'KANBAN' | 'TODO', dto: Record<string, unknown>) {
    const id = `tsk_${crypto.randomBytes(6).toString('hex')}`;
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO tasks (
         id, tenant_id, task_kind, title, description, status, board_status, priority,
         budget, tags, assignees_json, tasks_completed, tasks_total, progress, is_starred, is_completed, due_date
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
       RETURNING id, title, description, status, board_status AS "boardStatus", priority, budget,
                 tags, assignees_json AS assignees, tasks_completed AS "tasksCompleted",
                 tasks_total AS "tasksTotal", progress, is_starred AS "isStarred", is_completed AS "isCompleted",
                 comments_count AS comments, attachments_count AS attachments,
                 TO_CHAR(COALESCE(due_date, created_at), 'DD Mon YYYY') AS "dueDate",
                 TO_CHAR(created_at, 'DD Mon YYYY') AS "createdDate"`,
      [
        id, tenantId, kind, String(dto.title || 'Task'), String(dto.description || ''),
        String(dto.status || 'Pending'), String(dto.boardStatus || 'New'), String(dto.priority || 'Medium'),
        String(dto.budget || '$0'), Array.isArray(dto.tags) ? dto.tags : ['Internal'],
        JSON.stringify(Array.isArray(dto.assignees) ? dto.assignees : []),
        Number(dto.tasksCompleted || 0), Number(dto.tasksTotal || 5), Number(dto.progress || 0),
        Boolean(dto.isStarred), Boolean(dto.isCompleted), dto.dueDate || null,
      ],
      tenantId,
    );
    return res.rows[0];
  }

  async updateWorkspaceTask(tenantId: string, id: string, dto: Record<string, unknown>) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE tasks SET title = COALESCE($1, title), description = COALESCE($2, description),
       status = COALESCE($3, status), board_status = COALESCE($4, board_status), priority = COALESCE($5, priority),
       budget = COALESCE($6, budget), tags = COALESCE($7, tags), progress = COALESCE($8, progress),
       is_starred = COALESCE($9, is_starred), is_completed = COALESCE($10, is_completed), updated_at = NOW()
       WHERE tenant_id = $11 AND id = $12
       RETURNING id, title, description, status, board_status AS "boardStatus", priority, budget,
                 tags, assignees_json AS assignees, tasks_completed AS "tasksCompleted",
                 tasks_total AS "tasksTotal", progress, is_starred AS "isStarred", is_completed AS "isCompleted",
                 comments_count AS comments, attachments_count AS attachments,
                 TO_CHAR(COALESCE(due_date, created_at), 'DD Mon YYYY') AS "dueDate",
                 TO_CHAR(created_at, 'DD Mon YYYY') AS "createdDate"`,
      [dto.title ?? null, dto.description ?? null, dto.status ?? null, dto.boardStatus ?? null, dto.priority ?? null, dto.budget ?? null, Array.isArray(dto.tags) ? dto.tags : null, dto.progress ?? null, dto.isStarred ?? null, dto.isCompleted ?? null, tenantId, id],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Task '${id}' not found`);
    return res.rows[0];
  }

  async deleteWorkspaceTask(tenantId: string, id: string) {
    await this.dbService.query(`DELETE FROM tasks WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }

  async listCalendarEvents(tenantId: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, title, description, start_date AS start, end_date AS "end", all_day AS "allDay",
              category, color, avatars_json AS avatars
       FROM cln_calendar_events WHERE tenant_id = $1 ORDER BY start_date ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async createCalendarEvent(tenantId: string, dto: Record<string, unknown>) {
    const id = `evt_${crypto.randomBytes(6).toString('hex')}`;
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO cln_calendar_events (id, tenant_id, title, description, start_date, end_date, all_day, category, color, avatars_json)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       RETURNING id, title, description, start_date AS start, end_date AS "end", all_day AS "allDay",
                 category, color, avatars_json AS avatars`,
      [id, tenantId, String(dto.title || 'Event'), String(dto.description || ''), String(dto.start || new Date().toISOString().slice(0, 10)), dto.end ? String(dto.end) : null, dto.allDay !== false, String(dto.category || 'clinical'), String(dto.color || '#3b82f6'), JSON.stringify(dto.avatars || [])],
      tenantId,
    );
    return res.rows[0];
  }

  async deleteCalendarEvent(tenantId: string, id: string) {
    await this.dbService.query(`DELETE FROM cln_calendar_events WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }

  async listContacts(tenantId: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT c.id, TRIM(c.first_name || ' ' || c.last_name) AS name, COALESCE(c.avatar_url, '') AS avatar,
              c.email, COALESCE(c.phone, '') AS phone, COALESCE(rl.name, NULLIF(c.role_name, ''), c.designation, 'Staff') AS role,
              COALESCE(c.status, 'Active') AS status
       FROM contacts c
       LEFT JOIN roles rl ON (rl.id = c.role_name OR rl.code = c.role_name) AND rl.deleted_at IS NULL
       WHERE c.tenant_id = $1 ORDER BY c.created_at DESC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async createContact(tenantId: string, dto: { name: string; email: string; phone?: string; role?: string; avatar?: string; status?: string }) {
    const id = `cnt_${crypto.randomBytes(6).toString('hex')}`;
    const parts = (dto.name || 'Contact').trim().split(/\s+/);
    const first = parts[0] || 'Contact';
    const last = parts.slice(1).join(' ') || 'Directory';
    const resolvedRole = await this.resolveRoleLabel(tenantId, dto.role || 'Staff');
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO contacts (id, tenant_id, first_name, last_name, email, phone, designation, role_name, avatar_url, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$7,$8,$9)
       RETURNING id, TRIM(first_name || ' ' || last_name) AS name, COALESCE(avatar_url, '') AS avatar,
                 email, COALESCE(phone, '') AS phone, role_name AS role, status`,
      [id, tenantId, first, last, dto.email.trim(), dto.phone || '', resolvedRole, dto.avatar || '', dto.status || 'Active'],
      tenantId,
    );
    return res.rows[0];
  }

  async updateContact(tenantId: string, id: string, dto: { name?: string; email?: string; phone?: string; role?: string; status?: string }) {
    const parts = dto.name ? dto.name.trim().split(/\s+/) : null;
    const resolvedRole = dto.role ? await this.resolveRoleLabel(tenantId, dto.role) : null;
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE contacts SET first_name = COALESCE($1, first_name), last_name = COALESCE($2, last_name),
       email = COALESCE($3, email), phone = COALESCE($4, phone), role_name = COALESCE($5, role_name),
       status = COALESCE($6, status), updated_at = NOW() WHERE tenant_id = $7 AND id = $8
       RETURNING id, TRIM(first_name || ' ' || last_name) AS name, COALESCE(avatar_url, '') AS avatar,
                 email, COALESCE(phone, '') AS phone, role_name AS role, status`,
      [parts?.[0] ?? null, parts ? parts.slice(1).join(' ') : null, dto.email ?? null, dto.phone ?? null, resolvedRole, dto.status ?? null, tenantId, id],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Contact '${id}' not found`);
    return res.rows[0];
  }

  async deleteContact(tenantId: string, id: string) {
    await this.dbService.query(`DELETE FROM contacts WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }

  private async resolveRoleLabel(tenantId: string, rawRole: string): Promise<string> {
    const trimmed = rawRole.trim();
    if (!trimmed) return 'Staff';
    try {
      const res = await this.dbService.query<{ name: string }>(
        `SELECT name FROM roles WHERE (id = $1 OR code = $1 OR LOWER(name) = LOWER($1)) AND (tenant_id = $2 OR tenant_id = 'system') AND deleted_at IS NULL LIMIT 1`,
        [trimmed, tenantId],
        tenantId,
      );
      if (res.rows[0]?.name) return res.rows[0].name;
    } catch {
      // Fallback to raw non-technical input if lookup unavailable
    }
    return /^role_[a-z0-9_]+$/i.test(trimmed) ? 'Staff' : trimmed;
  }
}
