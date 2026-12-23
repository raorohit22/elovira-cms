/**
 * @fileoverview Operations, Outreach & Support Search Provider (Camps, Packages, Notifications, Announcements, Tickets)
 * @module modules/search/providers/search-operations-comms.provider
 */

import { Injectable } from '@nestjs/common';
import type { GlobalSearchCategory, GlobalSearchEntityType, SearchResultItem } from '@elovira/contracts';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import type { GlobalSearchProvider, SearchExecutionContext } from '../global-search.types';
import {
  appendBranchScopeCondition,
  appendDateCondition,
  appendStatusCondition,
  appendTextSearchCondition,
  computeRelevanceRank,
  formatHumanLabel,
  formatShortDate,
  hasSearchPermission,
  resolveEntitySearchTerm,
  shouldExecuteEntity,
} from '../global-search-scoring.helper';

@Injectable()
export class OperationsCommsSearchProvider implements GlobalSearchProvider {
  readonly providerKey = 'operations-comms';
  readonly categories: ReadonlyArray<Exclude<GlobalSearchCategory, 'all'>> = ['other'];
  readonly entityTypes: ReadonlyArray<GlobalSearchEntityType> = [
    'medical_camp',
    'service_package',
    'notification',
    'announcement',
    'ticket',
  ];

  constructor(private readonly dbService: DatabaseService) {}

  async search(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const tasks: Promise<SearchResultItem[]>[] = [];

    if (shouldExecuteEntity(ctx, 'other', 'medical_camp') && !ctx.isPatientOnly && hasSearchPermission(ctx, ['clinic:dashboard:read'])) {
      tasks.push(this.searchMedicalCamps(ctx));
    }
    if (shouldExecuteEntity(ctx, 'other', 'service_package') && !ctx.isPatientOnly && hasSearchPermission(ctx, ['clinic:packages:read', 'own:packages:read'])) {
      tasks.push(this.searchPackages(ctx));
    }
    if (shouldExecuteEntity(ctx, 'other', 'notification')) {
      tasks.push(this.searchOwnNotifications(ctx));
    }
    if (shouldExecuteEntity(ctx, 'other', 'announcement') && !ctx.isPatientOnly && hasSearchPermission(ctx, ['clinic:dashboard:read'])) {
      tasks.push(this.searchAnnouncements(ctx));
    }
    if (shouldExecuteEntity(ctx, 'other', 'ticket') && !ctx.isPatientOnly && hasSearchPermission(ctx, ['clinic:dashboard:read'])) {
      tasks.push(this.searchTickets(ctx));
    }

    if (tasks.length === 0) return [];
    return (await Promise.all(tasks)).flat();
  }

  private async searchMedicalCamps(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['tenant_id = $1'];

    appendBranchScopeCondition(conditions, params, ctx, 'branch_id');
    appendStatusCondition(conditions, params, ctx, 'status');
    appendDateCondition(conditions, params, ctx, 'start_date');
    appendTextSearchCondition(conditions, params, ['name', 'camp_code', 'venue_address', 'target_village_or_ward'], term, ctx.fuzzy, ctx.hasPgTrgm);

    params.push(ctx.limitPerEntity);
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, camp_code, name, camp_type, venue_address, start_date, status, updated_at
       FROM his_medical_camps
       WHERE ${conditions.join(' AND ')}
       ORDER BY start_date DESC
       LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const code = String(r.camp_code || r.id);
      const name = String(r.name);
      const rank = computeRelevanceRank({ queryText: term, primaryTitle: name, exactIdentifiers: [String(r.id), code], updatedAt: r.updated_at as string });
      return {
        id: String(r.id),
        entityType: 'medical_camp',
        category: 'other',
        title: name,
        subtitle: `${formatHumanLabel(String(r.camp_type || ''), 'Medical Camp')} • ${String(r.venue_address)}`,
        code,
        status: String(r.status || 'PLANNED'),
        metadata: [{ label: 'Date', value: formatShortDate(r.start_date as string) }],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/clinical/medical-camps?q=${encodeURIComponent(code)}`,
        actions: [{ id: 'open_camp', label: 'View Camp', href: `/clinical/medical-camps?q=${encodeURIComponent(code)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.updated_at)).toISOString(),
      };
    });
  }

  private async searchPackages(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['tenant_id = $1'];

    if (!ctx.isSuperAdmin && !ctx.allowedBranches.includes('*')) {
      params.push(ctx.allowedBranches);
      conditions.push(`(branch_id IS NULL OR branch_id = ANY($${params.length}::text[]))`);
    }
    if (ctx.activeBranchId) {
      params.push(ctx.activeBranchId);
      conditions.push(`(branch_id IS NULL OR branch_id = $${params.length})`);
    }
    appendStatusCondition(conditions, params, ctx, 'status');
    appendTextSearchCondition(conditions, params, ['name', 'code', 'category', 'specialty'], term, ctx.fuzzy, ctx.hasPgTrgm);

    params.push(ctx.limitPerEntity);
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, code, name, category, specialty, final_price, status, created_at
       FROM his_service_packages
       WHERE ${conditions.join(' AND ')}
       ORDER BY created_at DESC
       LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const code = String(r.code || r.id);
      const name = String(r.name);
      const rank = computeRelevanceRank({ queryText: term, primaryTitle: name, exactIdentifiers: [String(r.id), code], updatedAt: r.created_at as string });
      return {
        id: String(r.id),
        entityType: 'service_package',
        category: 'other',
        title: name,
        subtitle: `${formatHumanLabel(String(r.category || ''), 'Service Package')} • $${Number(r.final_price || 0).toFixed(2)}`,
        code,
        status: String(r.status || 'ACTIVE'),
        metadata: [{ label: 'Specialty', value: String(r.specialty || 'General') }],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/clinic/packages?q=${encodeURIComponent(code)}`,
        actions: [{ id: 'open_pkg', label: 'View Package', href: `/clinic/packages?q=${encodeURIComponent(code)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.created_at)).toISOString(),
      };
    });
  }

  private async searchOwnNotifications(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx);
    const params: unknown[] = [ctx.tenantId, ctx.user.id];
    const conditions = ['tenant_id = $1', 'recipient_id = $2'];

    appendDateCondition(conditions, params, ctx, 'created_at');
    appendTextSearchCondition(conditions, params, ['title', 'body', 'channel'], term, ctx.fuzzy, ctx.hasPgTrgm);

    params.push(ctx.limitPerEntity);
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, title, body, channel, is_read, created_at
       FROM user_notifications
       WHERE ${conditions.join(' AND ')}
       ORDER BY created_at DESC
       LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const title = String(r.title);
      const rank = computeRelevanceRank({
        queryText: term,
        primaryTitle: title,
        secondaryFields: [{ field: 'body', value: String(r.body || '') }],
        updatedAt: r.created_at as string,
      });
      return {
        id: String(r.id),
        entityType: 'notification',
        category: 'other',
        title,
        subtitle: String(r.body || '').slice(0, 110),
        status: r.is_read ? 'Read' : 'Unread',
        metadata: [{ label: 'Date', value: formatShortDate(r.created_at as string) }],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/notifications-settings`,
        actions: [{ id: 'open_notif', label: 'Notifications', href: `/notifications-settings`, intent: 'primary' }],
        updatedAt: new Date(String(r.created_at)).toISOString(),
      };
    });
  }

  private async searchAnnouncements(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['tenant_id = $1'];

    appendStatusCondition(conditions, params, ctx, 'status');
    appendTextSearchCondition(conditions, params, ['title', 'content', 'announcement_type'], term, ctx.fuzzy, ctx.hasPgTrgm);

    params.push(ctx.limitPerEntity);
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, title, announcement_type, status, created_at
       FROM sup_announcements
       WHERE ${conditions.join(' AND ')}
       ORDER BY created_at DESC
       LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const title = String(r.title);
      const rank = computeRelevanceRank({ queryText: term, primaryTitle: title, exactIdentifiers: [String(r.id)], updatedAt: r.created_at as string });
      return {
        id: String(r.id),
        entityType: 'announcement',
        category: 'other',
        title,
        subtitle: formatHumanLabel(String(r.announcement_type || ''), 'Announcement'),
        status: String(r.status || 'Active'),
        metadata: [{ label: 'Published', value: formatShortDate(r.created_at as string) }],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/announcements?q=${encodeURIComponent(title)}`,
        actions: [{ id: 'open_ann', label: 'Announcements', href: `/announcements?q=${encodeURIComponent(title)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.created_at)).toISOString(),
      };
    });
  }

  private async searchTickets(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['tenant_id = $1'];

    appendStatusCondition(conditions, params, ctx, 'status');
    appendDateCondition(conditions, params, ctx, 'created_at');
    appendTextSearchCondition(conditions, params, ['ticket_number', 'subject', 'category', 'created_by_name'], term, ctx.fuzzy, ctx.hasPgTrgm);

    params.push(ctx.limitPerEntity);
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, ticket_number, subject, priority, status, category, created_at
       FROM sup_tickets
       WHERE ${conditions.join(' AND ')}
       ORDER BY created_at DESC
       LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const code = String(r.ticket_number || r.id);
      const subject = String(r.subject);
      const rank = computeRelevanceRank({ queryText: term, primaryTitle: subject, exactIdentifiers: [String(r.id), code], updatedAt: r.created_at as string });
      return {
        id: String(r.id),
        entityType: 'ticket',
        category: 'other',
        title: `${code} — ${subject}`,
        subtitle: `${formatHumanLabel(String(r.category || ''), 'Support')} • Priority: ${formatHumanLabel(String(r.priority || ''), 'Medium')}`,
        code,
        status: String(r.status || 'Open'),
        metadata: [{ label: 'Created', value: formatShortDate(r.created_at as string) }],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/tickets?q=${encodeURIComponent(code)}`,
        actions: [{ id: 'open_tkt', label: 'View Ticket', href: `/tickets?q=${encodeURIComponent(code)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.created_at)).toISOString(),
      };
    });
  }
}
