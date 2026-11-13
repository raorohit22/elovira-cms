import { Injectable, Logger, NotFoundException, BadRequestException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../infrastructure/database/database.service';
import {
  TicketPriority,
  TicketStatus,
  SlaPolicyRecord,
  SupportTicketRecord,
  TicketCommentRecord,
} from './support.types';
import { calculateBusinessHoursTarget } from './support-sla.calculator';
import { CreateSlaPolicyDto } from './dtos/create-sla-policy.dto';
import { CreateTicketDto } from './dtos/create-ticket.dto';
import { AddCommentDto } from './dtos/add-comment.dto';
import { ResolveTicketDto } from './dtos/resolve-ticket.dto';

const DEFAULT_SLA_HOURS: Record<TicketPriority, { response: number; resolution: number }> = {
  URGENT: { response: 1, resolution: 4 },
  HIGH: { response: 4, resolution: 12 },
  MEDIUM: { response: 8, resolution: 24 },
  LOW: { response: 24, resolution: 72 },
};

@Injectable()
export class SupportService {
  private readonly logger = new Logger(SupportService.name);

  // In-memory tenant caches
  private readonly slaPolicies = new Map<string, SlaPolicyRecord>();
  private readonly tickets = new Map<string, SupportTicketRecord>();
  private readonly comments = new Map<string, TicketCommentRecord[]>(); // key: ticketId

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  // ==========================================================================
  // SLA Policies
  // ==========================================================================

  async createSlaPolicy(tenantId: string, dto: CreateSlaPolicyDto): Promise<SlaPolicyRecord> {
    const id = `sla_${crypto.randomBytes(8).toString('hex')}`;
    const record: SlaPolicyRecord = {
      id,
      tenantId,
      policyName: dto.policyName.trim(),
      priority: dto.priority,
      responseTimeHours: dto.responseTimeHours,
      resolutionTimeHours: dto.resolutionTimeHours,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO sup_slas (id, tenant_id, policy_name, priority, response_time_hours, resolution_time_hours, is_active, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [
            id,
            tenantId,
            record.policyName,
            record.priority,
            record.responseTimeHours,
            record.resolutionTimeHours,
            record.isActive,
            record.createdAt,
            record.updatedAt,
          ],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[SupportService] DB insert sup_slas failed: ${(err as Error).message}`);
      }
    }

    this.slaPolicies.set(id, record);
    this.logger.log(`[SupportService] Created SLA Policy '${record.policyName}' for priority ${record.priority}`);
    return record;
  }

  async getSlaPolicy(tenantId: string, id: string): Promise<SlaPolicyRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        policy_name: string;
        priority: any;
        response_time_hours: number | string;
        resolution_time_hours: number | string;
        is_active: boolean;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, policy_name, priority, response_time_hours, resolution_time_hours, is_active, created_at, updated_at
         FROM sup_slas WHERE id = $1 AND tenant_id = $2`,
        [id, tenantId],
        tenantId,
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`SLA Policy '${id}' not found for tenant '${tenantId}'`);
      }
      const r = res.rows[0];
      return {
        id: r.id,
        tenantId: r.tenant_id,
        policyName: r.policy_name,
        priority: r.priority,
        responseTimeHours: Number(r.response_time_hours),
        resolutionTimeHours: Number(r.resolution_time_hours),
        isActive: r.is_active,
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      };
    }

    const policy = this.slaPolicies.get(id);
    if (!policy || policy.tenantId !== tenantId) {
      throw new NotFoundException(`SLA Policy '${id}' not found for tenant '${tenantId}'`);
    }
    return policy;
  }

  async listSlaPolicies(tenantId: string): Promise<SlaPolicyRecord[]> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        policy_name: string;
        priority: any;
        response_time_hours: number | string;
        resolution_time_hours: number | string;
        is_active: boolean;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, policy_name, priority, response_time_hours, resolution_time_hours, is_active, created_at, updated_at
         FROM sup_slas WHERE tenant_id = $1 ORDER BY created_at ASC`,
        [tenantId],
        tenantId,
      );
      return res.rows.map((r) => ({
        id: r.id,
        tenantId: r.tenant_id,
        policyName: r.policy_name,
        priority: r.priority,
        responseTimeHours: Number(r.response_time_hours),
        resolutionTimeHours: Number(r.resolution_time_hours),
        isActive: r.is_active,
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      }));
    }

    return Array.from(this.slaPolicies.values()).filter((p) => p.tenantId === tenantId);
  }

  // ==========================================================================
  // Support Tickets & SLA Enforcement
  // ==========================================================================

  async createTicket(tenantId: string, dto: CreateTicketDto): Promise<SupportTicketRecord> {
    const id = `tic_${crypto.randomBytes(8).toString('hex')}`;
    const ticketNumber = `TIC-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    // Determine target hours: policy or defaults
    let responseHours = DEFAULT_SLA_HOURS[dto.priority].response;
    let resolutionHours = DEFAULT_SLA_HOURS[dto.priority].resolution;

    if (dto.slaPolicyId) {
      const policy = await this.getSlaPolicy(tenantId, dto.slaPolicyId);
      responseHours = policy.responseTimeHours;
      resolutionHours = policy.resolutionTimeHours;
    } else {
      if (this.dbService?.getPool?.()) {
        const pRes = await this.dbService.query<{ response_time_hours: number | string; resolution_time_hours: number | string }>(
          `SELECT response_time_hours, resolution_time_hours FROM sup_slas WHERE tenant_id = $1 AND priority = $2 AND is_active = TRUE LIMIT 1`,
          [tenantId, dto.priority],
          tenantId,
        );
        if (pRes.rows.length > 0) {
          responseHours = Number(pRes.rows[0].response_time_hours);
          resolutionHours = Number(pRes.rows[0].resolution_time_hours);
        }
      } else {
        const matching = Array.from(this.slaPolicies.values()).find(
          (p) => p.tenantId === tenantId && p.priority === dto.priority && p.isActive,
        );
        if (matching) {
          responseHours = matching.responseTimeHours;
          resolutionHours = matching.resolutionTimeHours;
        }
      }
    }

    const now = new Date();
    const responseBy = calculateBusinessHoursTarget(now, responseHours);
    const resolutionBy = calculateBusinessHoursTarget(now, resolutionHours);

    const record: SupportTicketRecord = {
      id,
      tenantId,
      ticketNumber,
      customerId: dto.customerId,
      subject: dto.subject.trim(),
      description: dto.description.trim(),
      priority: dto.priority,
      status: 'OPEN',
      slaPolicyId: dto.slaPolicyId || null,
      responseBy,
      resolutionBy,
      firstRespondedAt: null,
      resolvedAt: null,
      isSlaBreached: false,
      breachReason: null,
      createdAt: now,
      updatedAt: now,
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO sup_tickets (id, tenant_id, ticket_number, customer_id, subject, description, priority, status, sla_id, response_by, resolution_by, is_sla_breached, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
          [
            id,
            tenantId,
            record.ticketNumber,
            record.customerId,
            record.subject,
            record.description,
            record.priority,
            record.status,
            record.slaPolicyId,
            record.responseBy,
            record.resolutionBy,
            record.isSlaBreached,
            record.createdAt,
            record.updatedAt,
          ],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[SupportService] DB insert sup_tickets failed: ${(err as Error).message}`);
      }
    }

    this.tickets.set(id, record);
    this.logger.log(`[SupportService] Created Ticket ${record.ticketNumber} (${record.priority}) for customer: ${record.customerId}`);
    return record;
  }

  async recordFirstResponse(
    tenantId: string,
    ticketId: string,
    respondedAt: Date = new Date(),
  ): Promise<SupportTicketRecord> {
    const ticket = await this.getTicket(tenantId, ticketId);
    if (ticket.firstRespondedAt) {
      return ticket; // Already recorded
    }

    ticket.firstRespondedAt = respondedAt;
    if (respondedAt > ticket.responseBy) {
      ticket.isSlaBreached = true;
      ticket.breachReason = `First response SLA breached (${respondedAt.toISOString()} > ${ticket.responseBy.toISOString()})`;
      this.logger.warn(`[SupportService] SLA BREACH: Ticket ${ticket.ticketNumber} exceeded response deadline`);
    }

    if (ticket.status === 'OPEN') {
      ticket.status = 'IN_PROGRESS';
    }
    ticket.updatedAt = new Date();

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `UPDATE sup_tickets SET first_responded_at = $1, is_sla_breached = $2, breach_reason = $3, status = $4, updated_at = $5
           WHERE id = $6 AND tenant_id = $7`,
          [ticket.firstRespondedAt, ticket.isSlaBreached, ticket.breachReason, ticket.status, ticket.updatedAt, ticketId, tenantId],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[SupportService] DB update first response failed: ${(err as Error).message}`);
      }
    }

    this.tickets.set(ticketId, ticket);
    return ticket;
  }

  async resolveTicket(
    tenantId: string,
    ticketId: string,
    dto?: ResolveTicketDto,
    resolvedAt: Date = new Date(),
  ): Promise<SupportTicketRecord> {
    const ticket = await this.getTicket(tenantId, ticketId);
    if (ticket.status === 'RESOLVED' || ticket.status === 'CLOSED') {
      throw new BadRequestException(`Ticket ${ticket.ticketNumber} is already resolved`);
    }

    ticket.status = 'RESOLVED';
    ticket.resolvedAt = resolvedAt;

    if (resolvedAt > ticket.resolutionBy) {
      ticket.isSlaBreached = true;
      ticket.breachReason = `Resolution SLA breached (${resolvedAt.toISOString()} > ${ticket.resolutionBy.toISOString()})`;
      this.logger.warn(`[SupportService] SLA BREACH: Ticket ${ticket.ticketNumber} exceeded resolution deadline`);
    }
    ticket.updatedAt = new Date();

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `UPDATE sup_tickets SET status = 'RESOLVED', resolved_at = $1, is_sla_breached = $2, breach_reason = $3, updated_at = $4
           WHERE id = $5 AND tenant_id = $6`,
          [ticket.resolvedAt, ticket.isSlaBreached, ticket.breachReason, ticket.updatedAt, ticketId, tenantId],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[SupportService] DB update resolveTicket failed: ${(err as Error).message}`);
      }
    }

    this.tickets.set(ticketId, ticket);
    this.logger.log(`[SupportService] Ticket ${ticket.ticketNumber} marked as RESOLVED (Breached: ${ticket.isSlaBreached})`);
    return ticket;
  }

  async evaluateSlaBreaches(tenantId: string, referenceTime: Date = new Date()): Promise<SupportTicketRecord[]> {
    const newlyBreached: SupportTicketRecord[] = [];

    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        ticket_number: string;
        customer_id: string;
        subject: string;
        description: string;
        priority: any;
        status: any;
        sla_id: string | null;
        response_by: Date;
        resolution_by: Date;
        first_responded_at: Date | null;
        resolved_at: Date | null;
        is_sla_breached: boolean;
        breach_reason: string | null;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, ticket_number, customer_id, subject, description, priority, status,
                sla_id, response_by, resolution_by, first_responded_at, resolved_at, is_sla_breached, breach_reason, created_at, updated_at
         FROM sup_tickets
         WHERE tenant_id = $1 AND status NOT IN ('RESOLVED', 'CLOSED') AND is_sla_breached = FALSE AND resolution_by < $2`,
        [tenantId, referenceTime],
        tenantId,
      );

      for (const r of res.rows) {
        const breachReason = 'Active ticket exceeded resolution deadline without completion';
        const now = new Date();
        await this.dbService.query(
          `UPDATE sup_tickets SET is_sla_breached = TRUE, breach_reason = $1, updated_at = $2 WHERE id = $3 AND tenant_id = $4`,
          [breachReason, now, r.id, tenantId],
          tenantId,
        );
        const breachedTicket: SupportTicketRecord = {
          id: r.id,
          tenantId: r.tenant_id,
          ticketNumber: r.ticket_number,
          customerId: r.customer_id,
          subject: r.subject,
          description: r.description,
          priority: r.priority,
          status: r.status,
          slaPolicyId: r.sla_id || null,
          responseBy: new Date(r.response_by),
          resolutionBy: new Date(r.resolution_by),
          firstRespondedAt: r.first_responded_at ? new Date(r.first_responded_at) : null,
          resolvedAt: r.resolved_at ? new Date(r.resolved_at) : null,
          isSlaBreached: true,
          breachReason,
          createdAt: new Date(r.created_at),
          updatedAt: now,
        };
        newlyBreached.push(breachedTicket);
        this.tickets.set(r.id, breachedTicket);
        this.logger.warn(`[SupportService] ESCALATION: Ticket ${r.ticket_number} is now breached! Priority: ${r.priority}`);
      }
      return newlyBreached;
    }

    for (const ticket of this.tickets.values()) {
      if (
        ticket.tenantId === tenantId &&
        ticket.status !== 'RESOLVED' &&
        ticket.status !== 'CLOSED' &&
        !ticket.isSlaBreached
      ) {
        if (referenceTime > ticket.resolutionBy) {
          ticket.isSlaBreached = true;
          ticket.breachReason = 'Active ticket exceeded resolution deadline without completion';
          ticket.updatedAt = new Date();
          newlyBreached.push(ticket);
          this.logger.warn(`[SupportService] ESCALATION: Ticket ${ticket.ticketNumber} is now breached! Priority: ${ticket.priority}`);
        }
      }
    }

    return newlyBreached;
  }

  async addComment(tenantId: string, ticketId: string, dto: AddCommentDto): Promise<TicketCommentRecord> {
    if (this.dbService?.getPool?.()) {
      const check = await this.dbService.query<{ id: string }>(
        `SELECT id FROM sup_tickets WHERE id = $1 AND tenant_id = $2`,
        [ticketId, tenantId],
        tenantId,
      );
      if (check.rows.length === 0) {
        throw new NotFoundException(`Ticket '${ticketId}' not found for tenant '${tenantId}'`);
      }
    }
    const ticket = await this.getTicket(tenantId, ticketId);
    const id = `cm_${crypto.randomBytes(8).toString('hex')}`;
    const comment: TicketCommentRecord = {
      id,
      tenantId,
      ticketId,
      authorId: dto.authorId,
      commentText: dto.commentText.trim(),
      isInternal: !!dto.isInternal,
      createdAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO sup_ticket_comments (id, tenant_id, ticket_id, author_id, comment_text, is_internal, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [id, tenantId, ticketId, comment.authorId, comment.commentText, comment.isInternal, comment.createdAt],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[SupportService] DB insert sup_ticket_comments failed: ${(err as Error).message}`);
      }
    }

    const existing = this.comments.get(ticketId) || [];
    existing.push(comment);
    this.comments.set(ticketId, existing);

    // If first response flag is set and not recorded yet
    if (dto.isFirstResponse && !ticket.firstRespondedAt) {
      await this.recordFirstResponse(tenantId, ticketId, comment.createdAt);
    }

    return comment;
  }

  // ==========================================================================
  // Lookups
  // ==========================================================================

  async getTicket(tenantId: string, ticketId: string): Promise<SupportTicketRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        ticket_number: string;
        customer_id: string;
        subject: string;
        description: string;
        priority: any;
        status: any;
        sla_id: string | null;
        response_by: Date;
        resolution_by: Date;
        first_responded_at: Date | null;
        resolved_at: Date | null;
        is_sla_breached: boolean;
        breach_reason: string | null;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, ticket_number, customer_id, subject, description, priority, status,
                sla_id, response_by, resolution_by, first_responded_at, resolved_at, is_sla_breached, breach_reason, created_at, updated_at
         FROM sup_tickets
         WHERE id = $1 AND tenant_id = $2`,
        [ticketId, tenantId],
        tenantId,
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`Ticket '${ticketId}' not found for tenant '${tenantId}'`);
      }
      const r = res.rows[0];
      return {
        id: r.id,
        tenantId: r.tenant_id,
        ticketNumber: r.ticket_number,
        customerId: r.customer_id,
        subject: r.subject,
        description: r.description,
        priority: r.priority,
        status: r.status,
        slaPolicyId: r.sla_id || null,
        responseBy: new Date(r.response_by),
        resolutionBy: new Date(r.resolution_by),
        firstRespondedAt: r.first_responded_at ? new Date(r.first_responded_at) : null,
        resolvedAt: r.resolved_at ? new Date(r.resolved_at) : null,
        isSlaBreached: r.is_sla_breached,
        breachReason: r.breach_reason || null,
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      };
    }

    const ticket = this.tickets.get(ticketId);
    if (!ticket || ticket.tenantId !== tenantId) {
      throw new NotFoundException(`Ticket '${ticketId}' not found for tenant '${tenantId}'`);
    }
    return ticket;
  }

  async listTickets(tenantId: string): Promise<SupportTicketRecord[]> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        ticket_number: string;
        customer_id: string;
        subject: string;
        description: string;
        priority: any;
        status: any;
        sla_id: string | null;
        response_by: Date;
        resolution_by: Date;
        first_responded_at: Date | null;
        resolved_at: Date | null;
        is_sla_breached: boolean;
        breach_reason: string | null;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, ticket_number, customer_id, subject, description, priority, status,
                sla_id, response_by, resolution_by, first_responded_at, resolved_at, is_sla_breached, breach_reason, created_at, updated_at
         FROM sup_tickets
         WHERE tenant_id = $1
         ORDER BY created_at DESC`,
        [tenantId],
        tenantId,
      );
      return res.rows.map((r) => ({
        id: r.id,
        tenantId: r.tenant_id,
        ticketNumber: r.ticket_number,
        customerId: r.customer_id,
        subject: r.subject,
        description: r.description,
        priority: r.priority,
        status: r.status,
        slaPolicyId: r.sla_id || null,
        responseBy: new Date(r.response_by),
        resolutionBy: new Date(r.resolution_by),
        firstRespondedAt: r.first_responded_at ? new Date(r.first_responded_at) : null,
        resolvedAt: r.resolved_at ? new Date(r.resolved_at) : null,
        isSlaBreached: r.is_sla_breached,
        breachReason: r.breach_reason || null,
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      }));
    }

    return Array.from(this.tickets.values()).filter((t) => t.tenantId === tenantId);
  }

  async listComments(tenantId: string, ticketId: string): Promise<TicketCommentRecord[]> {
    await this.getTicket(tenantId, ticketId);
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        ticket_id: string;
        author_id: string;
        comment_text: string;
        is_internal: boolean;
        created_at: Date;
      }>(
        `SELECT id, tenant_id, ticket_id, author_id, comment_text, is_internal, created_at
         FROM sup_ticket_comments WHERE tenant_id = $1 AND ticket_id = $2 ORDER BY created_at ASC`,
        [tenantId, ticketId],
        tenantId,
      );
      return res.rows.map((r) => ({
        id: r.id,
        tenantId: r.tenant_id,
        ticketId: r.ticket_id,
        authorId: r.author_id,
        commentText: r.comment_text,
        isInternal: r.is_internal,
        createdAt: new Date(r.created_at),
      }));
    }
    return (this.comments.get(ticketId) || []).filter((c) => c.tenantId === tenantId);
  }
}
