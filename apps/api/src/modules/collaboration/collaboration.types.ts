/**
 * @fileoverview Collaboration & Activity Feeds Types (Module 36)
 * @module modules/collaboration/collaboration.types
 * @description
 * Defines data structures and contracts for threaded comments, @mentions,
 * reactions, internal notes, and unified record activity streams.
 *
 * @enterprise-standard MNC Multi-Tenant Collaboration & Social Feeds Standard
 */

/**
 * Reaction (emoji) attached to a comment by a user.
 */
export interface CommentReaction {
  userId: string;
  emoji: string; // e.g. 'thumbs_up', 'heart', 'rocket', 'eyes'
  reactedAt: Date;
}

/**
 * Threaded Comment on a system entity record.
 */
export interface CommentRecord {
  id: string;
  recordType: string; // e.g. 'Task', 'PurchaseOrder', 'Invoice'
  recordId: string;
  authorId: string;
  content: string;
  mentions: string[]; // Parsed user IDs, e.g. ['usr_jane', 'usr_john']
  parentCommentId?: string; // For nested thread replies
  isInternal: boolean; // Internal staff note vs visible collaboration
  reactions: CommentReaction[];
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Activity Feed Event representing an event on a record or in a tenant.
 */
export interface ActivityFeedEvent {
  id: string;
  eventType: string; // 'comment_added', 'status_changed', 'approval_granted'
  recordType: string;
  recordId: string;
  actorId: string;
  summary: string;
  metadata?: Record<string, unknown>;
  tenantId: string;
  timestamp: Date;
}
