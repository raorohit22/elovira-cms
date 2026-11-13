/**
 * Clinical Notes Domain Contracts & Types
 *
 * Defines the core models for clinical memos, personal reminders, triage tags,
 * priority categories, and bulk operations.
 *
 * @module features/notes/types
 */

/**
 * Priority tier governing importance and visual pill indicators:
 * - `High`: Critical clinical memo or immediate follow-up.
 * - `Medium`: Standard clinical coordination note.
 * - `Low`: Routine reminder or archival documentation.
 */
export type NotePriority = "Low" | "Medium" | "High";

/**
 * Domain categorization tag attached to a note:
 * - Workflow: `Pending`, `Onhold`, `Inprogress`, `Done`
 * - Departmental/Personal: `Personal`, `Work`, `Social`
 */
export type NoteTag =
  | "Pending"
  | "Onhold"
  | "Inprogress"
  | "Done"
  | "Personal"
  | "Work"
  | "Social";

/**
 * High-level folder or lifecycle classification:
 * - `all`: Active notes catalog.
 * - `important`: Priority starred or flagged notes.
 * - `trash`: Soft-deleted notes pending purge or recovery.
 */
export type NoteCategory = "all" | "important" | "trash";

/**
 * Core clinical memo entity.
 */
export interface Note {
  /** Unique immutable identifier */
  id: string;
  /** Primary headline or title */
  title: string;
  /** Creation or last modified date string */
  date: string;
  /** Detailed textual content or markdown observation */
  description: string;
  /** Clinical urgency level */
  priority: NotePriority;
  /** Functional or departmental tag */
  tag: NoteTag;
  /** Name of author or staff member assigned */
  assigneeName: string;
  /** Image asset URL for author's profile avatar */
  assigneeAvatar: string;
  /** Boolean flag indicating if note is starred for rapid access */
  starred: boolean;
  /** Record status controlling active presentation */
  status: "Active" | "Inactive";
  /** Optional folder location override */
  category?: NoteCategory;
}

/**
 * Permitted batch operations on multiple selected notes.
 */
export type BulkAction = "Delete Marked" | "Unmark All" | "Mark All";
