/**
 * Clinical Note Detailed View Modal Component
 *
 * Provides a read-only modal dialog presenting:
 * - Full note headline title.
 * - Creation date timestamp and assigned staff member.
 * - Urgency priority tier and domain categorization tag.
 * - Unabridged note description body text.
 *
 * @module features/notes/components/NoteViewDialog
 */

import React from "react";
import { Calendar, User } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import type { Note } from "../types/note";

export interface NoteViewDialogProps {
  /** Controls modal visibility */
  isOpen: boolean;
  /** Callback when user cancels or closes modal */
  onClose: (open: boolean) => void;
  /** Note to display details for */
  note: Note | null;
}

/**
 * NoteViewDialog Component
 *
 * Read-only modal viewer displaying complete note body, priority,
 * tag, and metadata. Uses the shared Modal component for consistency.
 */
export const NoteViewDialog: React.FC<NoteViewDialogProps> = ({
  isOpen,
  onClose,
  note,
}) => {
  if (!note) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Notes Details"
      className="sm:max-w-md"
    >
      <div className="space-y-3">
        <h4 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          {note.title}
        </h4>

        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            {note.date}
          </span>
          <span className="flex items-center gap-1">
            <User className="w-3.5 h-3.5" />
            {note.assigneeName}
          </span>
          <span className="font-medium text-slate-700 dark:text-slate-300">
            Tag: {note.tag}
          </span>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-2 border-t border-slate-100 dark:border-slate-800">
          {note.description}
        </p>

        <div>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-sm text-xs font-semibold border border-rose-200 dark:border-rose-900/40 text-rose-600 dark:text-rose-400 bg-rose-50/50 dark:bg-rose-950/20">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mr-1.5" />
            {note.priority} Priority
          </span>
        </div>
      </div>

      {/* Footer — matches project modal footer pattern */}
      <div className="pt-4 mt-2 border-t border-slate-100 dark:border-slate-800 flex justify-end">
        <Button
          type="button"
          size="sm"
          className="text-white"
          onClick={() => onClose(false)}
        >
          Close
        </Button>
      </div>
    </Modal>
  );
};
