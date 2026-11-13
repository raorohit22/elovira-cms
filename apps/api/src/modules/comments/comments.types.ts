/**
 * @fileoverview Comments, Notes & Tagging Types (Module 33)
 * @module modules/comments/comments.types
 * @description
 * Defines polymorphic commenting contracts, threaded reply hierarchies,
 * user mention detection, and cross-cutting categorization tag taxonomies.
 *
 * @enterprise-standard MNC Enterprise Collaboration & Annotation Architecture
 */

export interface CommentRecord {
  id: string;
  entityType: string; // e.g. 'Customer', 'Invoice', 'Ticket'
  entityId: string;
  authorId: string;
  content: string;
  parentCommentId?: string; // For threaded discussions
  mentions: string[]; // Parsed @usernames
  tags?: string[];
  isInternal: boolean;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TagRecord {
  id: string;
  name: string; // e.g. 'urgent', 'vip-client', 'q4-initiative'
  color?: string; // Hex color token
  entityType?: string; // Optional domain constraint
  tenantId: string;
  createdAt: Date;
}
