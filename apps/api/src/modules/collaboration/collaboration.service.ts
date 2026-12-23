/**
 * @fileoverview Collaboration & Activity Feeds Service (Module 36)
 * @module modules/collaboration/collaboration.service
 * @description
 * High-performance enterprise service governing record-level threaded discussions,
 * automatic @mention extraction, emoji reactions, internal notes, and unified activity streams.
 *
 * @enterprise-standard MNC Multi-Tenant Collaboration & Social Feeds Standard
 */

import {
  Injectable,
  Logger,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { EventBusService } from '../events/event-bus.service';
import * as crypto from 'crypto';
import {
  CommentRecord,
  ActivityFeedEvent,
  CommentReaction,
} from './collaboration.types';
import { AddCommentDto } from './dtos/add-comment.dto';

@Injectable()
export class CollaborationService {
  private readonly logger = new Logger(CollaborationService.name);

  constructor(
    @Optional() private readonly dbService?: DatabaseService,
    @Optional() private readonly eventBus?: EventBusService,
  ) {}

  // In-memory data stores scoped by tenant
  private readonly commentsStore = new Map<string, CommentRecord>();
  private readonly activityFeedStore: ActivityFeedEvent[] = [];

  // ==========================================
  // 1. THREADED COMMENTS & MENTIONS
  // ==========================================

  /**
   * Adds a threaded comment or internal note to an entity record,
   * automatically parsing @user mentions from comment content.
   *
   * @param dto - Comment specification.
   * @param authorId - Authenticated author user ID.
   * @param tenantId - Owning tenant partition identifier.
   * @returns Newly created CommentRecord with extracted mentions.
   */
  async addComment(
    dto: AddCommentDto,
    authorId: string,
    tenantId: string,
  ): Promise<CommentRecord> {
    const commentId = `cmt_${crypto.randomBytes(8).toString('hex')}`;
    const now = new Date();

    // Parse @mentions using regex (matches e.g. '@usr_john101')
    const mentions: string[] = [];
    const mentionRegex = /@(usr_[a-zA-Z0-9_]+)/g;
    let match: RegExpExecArray | null;
    while ((match = mentionRegex.exec(dto.content)) !== null) {
      if (!mentions.includes(match[1])) {
        mentions.push(match[1]);
      }
    }

    const comment: CommentRecord = {
      id: commentId,
      recordType: dto.recordType,
      recordId: dto.recordId,
      authorId,
      content: dto.content.trim(),
      mentions,
      parentCommentId: dto.parentCommentId,
      isInternal: dto.isInternal || false,
      reactions: [],
      tenantId,
      createdAt: now,
      updatedAt: now,
    };

    this.commentsStore.set(commentId, comment);

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO comments (id, entity_type, entity_id, author_id, content, mentions, is_internal, reactions, tenant_id, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
           ON CONFLICT (id) DO UPDATE SET content = EXCLUDED.content, updated_at = EXCLUDED.updated_at`,
          [comment.id, comment.recordType, comment.recordId, comment.authorId, comment.content, comment.mentions, comment.isInternal, JSON.stringify(comment.reactions || []), tenantId, comment.createdAt, comment.updatedAt],
          tenantId
        );
      } catch (err) {
        this.logger.warn(`[CollaborationService] DB comment insert error: ${(err as Error).message}`);
      }
    }

    // Record activity feed event
    await this.recordActivity({
      eventType: 'comment_added',
      recordType: dto.recordType,
      recordId: dto.recordId,
      actorId: authorId,
      summary: `Added a comment on ${dto.recordType} ${dto.recordId}`,
      metadata: { commentId, mentionsCount: mentions.length },
      tenantId,
    });

    if (mentions.length > 0) {
      this.eventBus?.publish(
        'collaboration.mention.created',
        {
          commentId,
          recordType: dto.recordType,
          recordId: dto.recordId,
          mentions,
          preview: comment.content.slice(0, 140),
        },
        tenantId,
      ).catch((err) => this.logger.warn(`[CollaborationService] Mention event error: ${err.message}`));
    }

    this.logger.log(
      `[Collaboration] Comment '${commentId}' added to ${dto.recordType}:${dto.recordId} by '${authorId}' (Mentions: [${mentions.join(', ')}])`,
    );

    return comment;
  }

  /**
   * Retrieves all comments for a specific entity record.
   *
   * @param recordType - Entity type (e.g., 'Task').
   * @param recordId - Target entity ID.
   * @param tenantId - Tenant context.
   * @param includeInternal - If false, filters out internal staff notes.
   * @returns Array of CommentRecords.
   */
  async getRecordComments(
    recordType: string,
    recordId: string,
    tenantId: string,
    includeInternal = true,
  ): Promise<CommentRecord[]> {
    return Array.from(this.commentsStore.values())
      .filter((c) => {
        if (c.tenantId !== tenantId) return false;
        if (c.recordType !== recordType || c.recordId !== recordId) return false;
        if (!includeInternal && c.isInternal) return false;
        return true;
      })
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  // ==========================================
  // 2. REACTIONS MANAGEMENT
  // ==========================================

  /**
   * Adds an emoji reaction to a comment.
   */
  async addReaction(
    commentId: string,
    emoji: string,
    userId: string,
    tenantId: string,
  ): Promise<CommentRecord> {
    const comment = this.commentsStore.get(commentId);
    if (!comment || comment.tenantId !== tenantId) {
      throw new NotFoundException(`Comment '${commentId}' not found in tenant '${tenantId}'`);
    }

    // Check if user already added this exact reaction
    const existing = comment.reactions.find((r) => r.userId === userId && r.emoji === emoji);
    if (!existing) {
      const reaction: CommentReaction = {
        userId,
        emoji,
        reactedAt: new Date(),
      };
      comment.reactions.push(reaction);
      comment.updatedAt = new Date();
      this.commentsStore.set(commentId, comment);
    }

    return comment;
  }

  /**
   * Removes an emoji reaction from a comment.
   */
  async removeReaction(
    commentId: string,
    emoji: string,
    userId: string,
    tenantId: string,
  ): Promise<CommentRecord> {
    const comment = this.commentsStore.get(commentId);
    if (!comment || comment.tenantId !== tenantId) {
      throw new NotFoundException(`Comment '${commentId}' not found in tenant '${tenantId}'`);
    }

    comment.reactions = comment.reactions.filter((r) => !(r.userId === userId && r.emoji === emoji));
    comment.updatedAt = new Date();
    this.commentsStore.set(commentId, comment);

    return comment;
  }

  // ==========================================
  // 3. ACTIVITY FEED STREAMS
  // ==========================================

  /**
   * Records an audit or collaboration event into the chronological activity stream.
   */
  async recordActivity(event: {
    eventType: string;
    recordType: string;
    recordId: string;
    actorId: string;
    summary: string;
    metadata?: Record<string, unknown>;
    tenantId: string;
  }): Promise<ActivityFeedEvent> {
    const activityId = `act_${crypto.randomBytes(8).toString('hex')}`;
    const feedEvent: ActivityFeedEvent = {
      id: activityId,
      eventType: event.eventType,
      recordType: event.recordType,
      recordId: event.recordId,
      actorId: event.actorId,
      summary: event.summary,
      metadata: event.metadata,
      tenantId: event.tenantId,
      timestamp: new Date(),
    };

    this.activityFeedStore.unshift(feedEvent);

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO activity_feed_items (id, actor_id, verb, target_type, target_id, summary, payload, tenant_id, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [feedEvent.id, feedEvent.actorId, feedEvent.eventType, feedEvent.recordType, feedEvent.recordId, feedEvent.summary, JSON.stringify(feedEvent.metadata || {}), feedEvent.tenantId, feedEvent.timestamp],
          feedEvent.tenantId
        );
      } catch (err) {
        this.logger.warn(`[CollaborationService] DB activity insert error: ${(err as Error).message}`);
      }
    }

    // Bounded memory buffer (keep last 5000 items)
    if (this.activityFeedStore.length > 5000) {
      this.activityFeedStore.pop();
    }

    return feedEvent;
  }

  /**
   * Retrieves the activity feed stream for a specific entity record.
   */
  async getRecordActivityFeed(
    recordType: string,
    recordId: string,
    tenantId: string,
  ): Promise<ActivityFeedEvent[]> {
    return this.activityFeedStore.filter(
      (a) => a.tenantId === tenantId && a.recordType === recordType && a.recordId === recordId,
    );
  }

  /**
   * Retrieves tenant-wide recent activity events.
   */
  async getTenantActivityFeed(
    tenantId: string,
    limit = 50,
  ): Promise<ActivityFeedEvent[]> {
    return this.activityFeedStore
      .filter((a) => a.tenantId === tenantId)
      .slice(0, limit);
  }
}
