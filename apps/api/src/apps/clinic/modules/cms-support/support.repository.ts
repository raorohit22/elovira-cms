/**
 * @fileoverview Support & Engagement PostgreSQL Repository (Announcements, Contact Messages, Newsletters, Tickets)
 * @module apps/clinic/modules/cms-support/support.repository
 */

import { Injectable, NotFoundException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../../../infrastructure/database/database.service';
import { EventBusService } from '../../../../modules/events/event-bus.service';

@Injectable()
export class SupportRepository {
  constructor(
    private readonly dbService: DatabaseService,
    @Optional() private readonly eventBus?: EventBusService,
  ) {}

  async listAnnouncements(tenantId: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, title, content, announcement_type AS type, status, TO_CHAR(created_at, 'DD Mon YYYY') AS "createdOn"
       FROM sup_announcements WHERE tenant_id = $1 ORDER BY created_at DESC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async createAnnouncement(tenantId: string, dto: { title: string; content: string; type?: string; status?: string }) {
    const id = `ann_${crypto.randomBytes(6).toString('hex')}`;
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO sup_announcements (id, tenant_id, title, content, announcement_type, status)
       VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING id, title, content, announcement_type AS type, status, TO_CHAR(created_at, 'DD Mon YYYY') AS "createdOn"`,
      [id, tenantId, dto.title.trim(), dto.content.trim(), dto.type || 'System Update', dto.status || 'Active'],
      tenantId,
    );
    const created = res.rows[0];
    if (created && String(created.status || 'Active').toLowerCase() === 'active') {
      this.eventBus?.publish(
        'workspace.announcement.published',
        {
          announcementId: created.id,
          title: created.title,
          summary: String(created.content || created.title || '').slice(0, 160),
        },
        tenantId,
      ).catch(() => undefined);
    }
    return created;
  }

  async updateAnnouncement(tenantId: string, id: string, dto: { title?: string; content?: string; type?: string; status?: string }) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE sup_announcements SET title = COALESCE($1, title), content = COALESCE($2, content),
       announcement_type = COALESCE($3, announcement_type), status = COALESCE($4, status), updated_at = NOW()
       WHERE tenant_id = $5 AND id = $6
       RETURNING id, title, content, announcement_type AS type, status, TO_CHAR(created_at, 'DD Mon YYYY') AS "createdOn"`,
      [dto.title ?? null, dto.content ?? null, dto.type ?? null, dto.status ?? null, tenantId, id],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Announcement '${id}' not found`);
    return res.rows[0];
  }

  async deleteAnnouncement(tenantId: string, id: string) {
    await this.dbService.query(`DELETE FROM sup_announcements WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }

  async listContactMessages(tenantId: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, name, avatar_url AS avatar, phone, email, message, status, TO_CHAR(created_at, 'DD Mon YYYY') AS "createdOn"
       FROM sup_contact_messages WHERE tenant_id = $1 ORDER BY created_at DESC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async createContactMessage(tenantId: string, dto: { name: string; phone?: string; email: string; message: string; avatar?: string }) {
    const id = `cmsg_${crypto.randomBytes(6).toString('hex')}`;
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO sup_contact_messages (id, tenant_id, name, avatar_url, phone, email, message)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING id, name, avatar_url AS avatar, phone, email, message, status, TO_CHAR(created_at, 'DD Mon YYYY') AS "createdOn"`,
      [id, tenantId, dto.name.trim(), dto.avatar || '', dto.phone || '', dto.email.trim(), dto.message.trim()],
      tenantId,
    );
    return res.rows[0];
  }

  async updateContactMessage(
    tenantId: string,
    id: string,
    dto: { name?: string; phone?: string; email?: string; message?: string; avatar?: string },
  ) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE sup_contact_messages
       SET name = COALESCE($1, name), phone = COALESCE($2, phone), email = COALESCE($3, email),
           message = COALESCE($4, message), avatar_url = COALESCE($5, avatar_url)
       WHERE tenant_id = $6 AND id = $7
       RETURNING id, name, avatar_url AS avatar, phone, email, message, status, TO_CHAR(created_at, 'DD Mon YYYY') AS "createdOn"`,
      [dto.name ?? null, dto.phone ?? null, dto.email ?? null, dto.message ?? null, dto.avatar ?? null, tenantId, id],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Contact message '${id}' not found`);
    return res.rows[0];
  }

  async deleteContactMessage(tenantId: string, id: string) {
    await this.dbService.query(`DELETE FROM sup_contact_messages WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }

  async listNewsletters(tenantId: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, email, status, TO_CHAR(created_at, 'DD Mon YYYY') AS "createdOn"
       FROM sup_newsletters WHERE tenant_id = $1 ORDER BY created_at DESC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async createNewsletter(tenantId: string, dto: { email: string; status?: string }) {
    const id = `nl_${crypto.randomBytes(6).toString('hex')}`;
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO sup_newsletters (id, tenant_id, email, status)
       VALUES ($1,$2,$3,$4)
       ON CONFLICT (tenant_id, email) DO UPDATE SET status = EXCLUDED.status
       RETURNING id, email, status, TO_CHAR(created_at, 'DD Mon YYYY') AS "createdOn"`,
      [id, tenantId, dto.email.trim().toLowerCase(), dto.status || 'Subscribed'],
      tenantId,
    );
    return res.rows[0];
  }

  async updateNewsletter(tenantId: string, id: string, dto: { email?: string; status?: string }) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE sup_newsletters
       SET email = COALESCE($1, email), status = COALESCE($2, status)
       WHERE tenant_id = $3 AND id = $4
       RETURNING id, email, status, TO_CHAR(created_at, 'DD Mon YYYY') AS "createdOn"`,
      [dto.email ? dto.email.trim().toLowerCase() : null, dto.status ?? null, tenantId, id],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Newsletter '${id}' not found`);
    return res.rows[0];
  }

  async deleteNewsletter(tenantId: string, id: string) {
    await this.dbService.query(`DELETE FROM sup_newsletters WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }

  async listTickets(tenantId: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, ticket_number AS "ticketId", COALESCE(created_by_name, customer_id) AS "createdBy",
              avatar_url AS avatar, subject, description, priority, COALESCE(assignee_name, 'Support Team') AS assignee,
              status, category, phone, email, TO_CHAR(created_at, 'DD Mon YYYY') AS "createdDate"
       FROM sup_tickets WHERE tenant_id = $1 ORDER BY created_at DESC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async createTicket(tenantId: string, dto: Record<string, unknown>) {
    const id = `tkt_${crypto.randomBytes(6).toString('hex')}`;
    const ticketNum = `#TKT${Date.now().toString().slice(-4)}`;
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO sup_tickets (
         id, tenant_id, ticket_number, customer_id, subject, description, priority, status,
         response_by, resolution_by, created_by_name, avatar_url, assignee_name, category, phone, email
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8, NOW() + INTERVAL '4 hours', NOW() + INTERVAL '24 hours', $9,$10,$11,$12,$13,$14)
       RETURNING id, ticket_number AS "ticketId", created_by_name AS "createdBy", avatar_url AS avatar,
                 subject, description, priority, assignee_name AS assignee, status, category, phone, email,
                 TO_CHAR(created_at, 'DD Mon YYYY') AS "createdDate"`,
      [
        id, tenantId, ticketNum, String(dto.customerId || dto.email || 'clinic-user'),
        String(dto.subject || 'Support Request'), String(dto.description || ''),
        String(dto.priority || 'Medium'), String(dto.status || 'Open'),
        String(dto.createdBy || 'Clinic Staff'), String(dto.avatar || ''),
        String(dto.assignee || 'System Admin'), String(dto.category || 'Technical Issues'),
        String(dto.phone || ''), String(dto.email || ''),
      ],
      tenantId,
    );
    return res.rows[0];
  }

  async updateTicket(tenantId: string, id: string, dto: Record<string, unknown>) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE sup_tickets SET subject = COALESCE($1, subject), description = COALESCE($2, description),
       priority = COALESCE($3, priority), status = COALESCE($4, status), assignee_name = COALESCE($5, assignee_name),
       category = COALESCE($6, category), updated_at = NOW() WHERE tenant_id = $7 AND id = $8
       RETURNING id, ticket_number AS "ticketId", created_by_name AS "createdBy", avatar_url AS avatar,
                 subject, description, priority, assignee_name AS assignee, status, category, phone, email,
                 TO_CHAR(created_at, 'DD Mon YYYY') AS "createdDate"`,
      [dto.subject ?? null, dto.description ?? null, dto.priority ?? null, dto.status ?? null, dto.assignee ?? null, dto.category ?? null, tenantId, id],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Ticket '${id}' not found`);
    return res.rows[0];
  }

  async deleteTicket(tenantId: string, id: string) {
    await this.dbService.query(`DELETE FROM sup_tickets WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }
}
