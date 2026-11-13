/**
 * Notes Grid Layout Container Component
 *
 * Renders notes in a multi-column responsive grid (1 col mobile, 2 col tablet, 3 col desktop):
 * - Displays active section title and dynamic item count.
 * - Handles empty state with an informative placeholder graphic when no notes match criteria.
 * - Maps array of notes to interactive `NoteCard` components.
 *
 * @module features/notes/components/NotesGrid
 */

import React from "react";
import { FileText } from "lucide-react";
import { NoteCard } from "./NoteCard";
import type { Note } from "../types/note";

export interface NotesGridProps {
  title: string;
  notes: Note[];
  onView: (note: Note) => void;
  onEdit: (note: Note) => void;
  onDelete: (note: Note) => void;
  onToggleStar: (id: string) => void;
}

/**
 * NotesGrid Component
 *
 * Renders the collection of notes in a responsive 3-column layout.
 * Includes section heading, count, and clean empty state.
 */
export const NotesGrid: React.FC<NotesGridProps> = ({
  title,
  notes,
  onView,
  onEdit,
  onDelete,
  onToggleStar,
}) => {
  return (
    <div className="flex-1 min-w-0">
      {/* Category Header */}
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100 mb-0">
          {title}
          <span className="text-xs sm:text-sm font-normal text-slate-500 dark:text-slate-400 ml-2">
            ({notes.length} {notes.length === 1 ? "Note" : "Notes"})
          </span>
        </h4>
      </div>

      {/* Grid or Empty State */}
      {notes.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm p-12 text-center shadow-xs">
          <FileText className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <h5 className="text-base font-semibold text-slate-800 dark:text-slate-200 mb-1">
            No notes found
          </h5>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-0">
            There are no notes matching the selected filter or category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {notes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              onView={onView}
              onEdit={onEdit}
              onDelete={onDelete}
              onToggleStar={onToggleStar}
            />
          ))}
        </div>
      )}
    </div>
  );
};
