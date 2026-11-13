/**
 * Clinical Email & Communication Domain Contracts
 *
 * Defines mailbox folder categories, thread entities, and message recipient metadata
 * for internal hospital communications and patient follow-ups.
 *
 * @module features/email/types
 */

/**
 * Domain entity representing an individual email message or communication thread.
 */
export interface Email {
  /** Unique message identifier */
  id: number;
  /** Full sender display name */
  sender: string;
  /** Subject line headline */
  subject: string;
  /** Snippet preview of message body */
  preview: string;
  /** Received timestamp string (e.g., "11:45 AM") */
  time: string;
  /** Formal date received string */
  date: string;
  /** Unread notification status flag */
  unread: boolean;
  /** Optional profile avatar asset path */
  avatar?: string;
  /** Color token for initials avatar badge */
  color: string;
  /** Initials fallback for avatar placeholder */
  initials: string;
  /** Boolean bookmark flag for starred messages */
  starred: boolean;
  /** Boolean flag indicating presence of file attachments */
  attachments: boolean;
  /** Full HTML or plain-text body content of the email */
  body?: string;
  /** Sender address RFC formatted string */
  from?: string;
  /** Recipient address RFC formatted string */
  to?: string;
  /** Carbon copy (CC) recipients */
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
