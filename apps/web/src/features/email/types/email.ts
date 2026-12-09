/**
 * Clinical Email & Communication Domain Contracts
 *
 * Defines mailbox folder categories, thread entities, and message recipient metadata
 * for internal clinic communications and patient follow-ups.
 *
 * @module features/email/types
 */

/**
 * Domain entity representing an individual email message or communication thread.
 */
export interface Email {
  id: string;
  folder?: string;
  sender: string;
  subject: string;
  preview: string;
  time: string;
  date: string;
  unread: boolean;
  avatar?: string;
  color: string;
  initials: string;
  starred: boolean;
  attachments: boolean;
  body?: string;
  from?: string;
  to?: string;
  cc?: string;
}

/**
 * Standard mailbox folder categories:
 * - `inbox`: Primary incoming message folder.
 * - `starred`: Flagged priority messages.
 * - `sent`: Dispatched outgoing communications.
 * - `drafts`: Saved unsent drafts.
 * - `deleted`: Soft-deleted messages (Trash).
 * - `spam`: Filtered junk mail.
 * - `important`: Flagged high-priority clinical advisories.
 * - `all`: Complete mailbox archive.
 */
export type EmailFolder =
  | "inbox"
  | "starred"
  | "sent"
  | "drafts"
  | "deleted"
  | "spam"
  | "important"
  | "all";
