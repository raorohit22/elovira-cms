/**
 * Notes Navigation & Filter Sidebar Component
 *
 * Left-hand folder and taxonomy filtering panel:
 * - Primary folder categories: All Notes, Important (Starred), Trash.
 * - Workflow tags: Pending, Onhold, Inprogress, Done with color-coded dot badges.
 * - Urgency priority tier filters: High, Medium, Low.
 * - Emits active filter selection callbacks upstream to route orchestrator.
 *
 * @module features/notes/components/NotesSidebar
 */

import React from "react";
import { FileText, Inbox, Star, Trash2 } from "lucide-react";
import { Button } from "@elovira/ui";
import type { NoteCategory, NotePriority, NoteTag } from "../types/note";

export interface NotesSidebarProps {
  currentCategory: NoteCategory;
  onSelectCategory: (category: NoteCategory) => void;
  selectedTag: NoteTag | null;
  onSelectTag: (tag: NoteTag | null) => void;
  selectedPriority: NotePriority | null;
  onSelectPriority: (priority: NotePriority | null) => void;
}

const CATEGORIES: { key: NoteCategory; label: string; icon: React.FC<{ className?: string }> }[] = [
  { key: "all", label: "All Notes", icon: Inbox },
  { key: "important", label: "Important", icon: Star },
  { key: "trash", label: "Trash", icon: Trash2 },
];

const TAGS: { key: NoteTag; label: string; colorClass: string }[] = [
  { key: "Pending", label: "Pending", colorClass: "text-sky-500 fill-sky-500" },
  { key: "Onhold", label: "Onhold", colorClass: "text-rose-500 fill-rose-500" },
  { key: "Inprogress", label: "Inprogress", colorClass: "text-amber-500 fill-amber-500" },
  { key: "Done", label: "Done", colorClass: "text-emerald-500 fill-emerald-500" },
];

const PRIORITIES: { key: NotePriority; label: string; colorClass: string }[] = [
  { key: "Medium", label: "Medium", colorClass: "text-amber-500 fill-amber-500" },
  { key: "High", label: "High", colorClass: "text-emerald-500 fill-emerald-500" },
  { key: "Low", label: "Low", colorClass: "text-rose-500 fill-rose-500" },
];

/**
 * NotesSidebar Component
 *
 * Left drawer filter panel matching original notes.html layout.
 * Provides category navigation tabs, tag filters, and priority filters.
 */
export const NotesSidebar: React.FC<NotesSidebarProps> = ({
  currentCategory,
  onSelectCategory,
  selectedTag,
  onSelectTag,
  selectedPriority,
  onSelectPriority,
}) => {
  return (
    <div className="w-full xl:w-72 flex-shrink-0">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm p-4 shadow-xs">
        {/* Header Title */}
        <div className="mb-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <h6 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center mb-0">
            <FileText className="w-4 h-4 mr-2 text-slate-500" />
            Notes List
          </h6>
        </div>

        {/* Navigation Tabs */}
        <div className="border-b border-slate-100 dark:border-slate-800 pb-3 space-y-1">
          {CATEGORIES.map(({ key, label, icon: Icon }) => {
            const isActive = currentCategory === key && !selectedTag && !selectedPriority;
            return (
              <Button
                type="button"
                variant="ghost"
                key={key}
                onClick={() => {
                  onSelectCategory(key);
                  onSelectTag(null);
                  onSelectPriority(null);
                }}
                className={`w-full h-auto justify-start flex items-center p-2 rounded-sm text-sm font-medium ${
                  isActive
                    ? "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-100"
                }`}
              >
                <Icon className="w-4 h-4 mr-2.5 text-slate-400 shrink-0" />
                {label}
              </Button>
            );
          })}
        </div>

        {/* Tags Section */}
        <div className="mt-3">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3 mb-3">
            <h6 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2 px-1">
              Tags
            </h6>
            <div className="flex flex-col space-y-1">
              {TAGS.map(({ key, label, colorClass }) => {
                const isSelected = selectedTag === key;
                return (
                  <Button
                    type="button"
                    variant="ghost"
                    key={key}
                    onClick={() => onSelectTag(isSelected ? null : key)}
                    className={`w-full h-auto justify-start flex items-center text-sm p-1.5 rounded-sm text-left font-medium ${
                      isSelected
                        ? "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    }`}
                  >
                    {/* Rotated diamond/square icon */}
                    <span
                      className={`w-2 h-2 rotate-45 rounded-[1px] mr-2.5 shrink-0 ${colorClass}`}
                      style={{ backgroundColor: "currentColor" }}
                    />
                    {label}
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Priority Section */}
          <div className="px-1">
            <h6 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
              Priority
            </h6>
            <div className="flex flex-col space-y-1">
              {PRIORITIES.map(({ key, label, colorClass }) => {
                const isSelected = selectedPriority === key;
                return (
                  <Button
                    type="button"
                    variant="ghost"
                    key={key}
                    onClick={() => onSelectPriority(isSelected ? null : key)}
                    className={`w-full h-auto justify-start flex items-center text-sm p-1.5 rounded-sm text-left font-medium ${
                      isSelected
                        ? "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rotate-45 rounded-[1px] mr-2.5 shrink-0 ${colorClass}`}
                      style={{ backgroundColor: "currentColor" }}
                    />
                    {label}
                  </Button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
