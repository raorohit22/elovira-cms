/**
 * Clinical Note Card Presentation Component
 *
 * Renders an individual note tile in the grid view:
 * - Priority badge pill with colored dot indicator.
 * - Star toggle button for marking notes as important.
 * - Action dropdown menu supporting View, Edit, and Delete triggers.
 * - Note title, date timestamp, body preview snippet, author avatar, and domain tag.
 *
 * @module features/notes/components/NoteCard
 */

import React from "react";
import {
  Calendar,
  MoreVertical,
  Edit,
  Trash2,
  Star,
  Eye,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import type { Note, NotePriority } from "../types/note";

export interface NoteCardProps {
  note: Note;
  onView: (note: Note) => void;
  onEdit: (note: Note) => void;
  onDelete: (note: Note) => void;
  onToggleStar: (id: string) => void;
}

const PRIORITY_BADGE_STYLES: Record<
  NotePriority,
  { borderClass: string; textClass: string; dotClass: string }
> = {
  Low: {
    borderClass: "border-rose-200 dark:border-rose-900/40 bg-rose-50/50 dark:bg-rose-950/20",
    textClass: "text-rose-600 dark:text-rose-400",
    dotClass: "bg-rose-500",
  },
  Medium: {
    borderClass: "border-amber-200 dark:border-amber-900/40 bg-amber-50/50 dark:bg-amber-950/20",
    textClass: "text-amber-600 dark:text-amber-400",
    dotClass: "bg-amber-500",
  },
  High: {
    borderClass: "border-emerald-200 dark:border-emerald-900/40 bg-emerald-50/50 dark:bg-emerald-950/20",
    textClass: "text-emerald-600 dark:text-emerald-400",
    dotClass: "bg-emerald-500",
  },
};

const TAG_COLORS: Record<string, string> = {
  Personal: "text-sky-500 fill-sky-500",
  Work: "text-emerald-500 fill-emerald-500",
  Social: "text-purple-500 fill-purple-500",
  Pending: "text-sky-500 fill-sky-500",
  Onhold: "text-rose-500 fill-rose-500",
  Inprogress: "text-amber-500 fill-amber-500",
  Done: "text-emerald-500 fill-emerald-500",
};

/**
 * NoteCard Component
 *
 * Presentation card for individual note item.
 * Displays priority badge, title, date, snippet, assignee avatar, tag, and actions.
 */
export const NoteCard: React.FC<NoteCardProps> = ({
  note,
  onView,
  onEdit,
  onDelete,
  onToggleStar,
}) => {
  const priorityStyle = PRIORITY_BADGE_STYLES[note.priority];
  const tagColor = TAG_COLORS[note.tag] || "text-slate-500 fill-slate-500";

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm p-4 shadow-xs flex flex-col justify-between hover:shadow-xs transition-shadow">
      <div>
        {/* Header: Priority Badge & Dropdown Menu */}
        <div className="flex items-center justify-between mb-3">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm text-xs font-semibold border ${priorityStyle.borderClass} ${priorityStyle.textClass}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${priorityStyle.dotClass}`} />
            {note.priority}
          </span>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon-xxs"
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0"
                data-title="Options"
              >
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36">
              <DropdownMenuItem
                className="text-xs cursor-pointer"
                onClick={() => onEdit(note)}
              >
                <Edit className="w-3.5 h-3.5 mr-2 text-slate-500" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-xs cursor-pointer text-rose-600 focus:text-rose-600"
                onClick={() => onDelete(note)}
              >
                <Trash2 className="w-3.5 h-3.5 mr-2 text-rose-500" />
                Delete
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-xs cursor-pointer"
                onClick={() => onToggleStar(note.id)}
              >
                <Star
                  className={`w-3.5 h-3.5 mr-2 ${
                    note.starred ? "text-amber-500 fill-amber-500" : "text-slate-400"
                  }`}
                />
                {note.starred ? "Unstar" : "Star"}
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-xs cursor-pointer"
                onClick={() => onView(note)}
              >
                <Eye className="w-3.5 h-3.5 mr-2 text-slate-500" />
                View
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Note Title & Date */}
        <div className="mb-3">
          <h6
            onClick={() => onView(note)}
            className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-1 line-clamp-1 hover:text-primary cursor-pointer transition-colors"
          >
            {note.title}
          </h6>
          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mb-2">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            {note.date}
          </p>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
            {note.description}
          </p>
        </div>
      </div>

      {/* Card Footer: Assignee, Tag & Quick Actions */}
      <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3 mt-3">
        {/* Assignee Avatar + Tag */}
        <div className="flex items-center gap-2">
          <Avatar className="w-6 h-6 shrink-0">
            <AvatarImage src={note.assigneeAvatar} alt={note.assigneeName} />
            <AvatarFallback className="text-[10px] bg-primary text-white">
              {note.assigneeName.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <span className={`text-xs font-medium flex items-center ${tagColor}`}>
            <span
              className="w-1.5 h-1.5 rotate-45 rounded-[1px] mr-1.5 shrink-0"
              style={{ backgroundColor: "currentColor" }}
            />
            {note.tag}
          </span>
        </div>

        {/* Quick Star & Delete Buttons */}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-xxs"
            className="text-slate-300 hover:text-amber-400 transition-colors p-0"
            onClick={() => onToggleStar(note.id)}
            data-title={note.starred ? "Unstar" : "Star"}
          >
            <Star
              className={`w-4 h-4 ${
                note.starred ? "text-amber-400 fill-amber-400" : ""
              }`}
            />
          </Button>
          <Button
            variant="ghost"
            size="icon-xxs"
            className="text-slate-300 hover:text-rose-500 transition-colors p-0"
            onClick={() => onDelete(note)}
            data-title="Delete Note"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};
