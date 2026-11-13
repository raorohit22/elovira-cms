/**
 * Clinical Task Detail Preview Modal Component
 *
 * Read-only modal dialog providing:
 * - Headline task title and priority tier pill.
 * - Created date, due deadline date, and `StatusBadge`.
 * - Detailed checklist instruction description.
 * - Assigned staff members list rendered via `AvatarGroup`.
 *
 * @module features/todo/components/ViewTodoModal
 */

import React from "react";
import { Modal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import { AvatarGroup } from "@/components/common/AvatarGroup";
import { StatusBadge } from "@/components/common/StatusBadge";
import type { TodoItem } from "../types/todo";
import { Square } from "lucide-react";

export interface ViewTodoModalProps {
  isOpen: boolean;
  onClose: () => void;
  todo: TodoItem | null;
}

/**
 * ViewTodoModal Component
 *
 * Detailed task preview modal matching #view_todo in todo.html.
 */
export const ViewTodoModal: React.FC<ViewTodoModalProps> = ({
  isOpen,
  onClose,
  todo,
}) => {
  if (!todo) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-lg">
      <div className="space-y-4">
        {/* Header Title & Priority Tag */}
        <div className="flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
          <h4 className="text-lg font-bold text-slate-900 dark:text-white m-0 truncate">
            {todo.title}
          </h4>
          <Badge
            className={`text-xs px-2 py-0.5 rounded shadow-none text-white ${
              todo.priority === "High"
                ? "bg-rose-500"
                : todo.priority === "Medium"
                ? "bg-amber-500"
                : "bg-emerald-500"
            }`}
          >
            <Square className="w-3 h-3 mr-1 fill-white" />
            {todo.priority}
          </Badge>
        </div>

        {/* Task Details Summary Card */}
        <div>
          <h5 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
            Task Details
          </h5>
          <div className="border border-slate-200 dark:border-slate-800 rounded-sm p-3 bg-slate-50/50 dark:bg-slate-900/50">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div>
                <span className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                  Created On
                </span>
                <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white m-0">
                  {todo.createdDate}
                </p>
              </div>
              <div>
                <span className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                  Due Date
                </span>
                <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white m-0">
                  {todo.dueDate}
                </p>
              </div>
              <div>
                <span className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                  Status
                </span>
                <div className="flex justify-center">
                  <StatusBadge status={todo.status} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Description */}
        <div>
          <h5 className="text-sm font-semibold text-slate-900 dark:text-white mb-1.5">
            Description
          </h5>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed m-0 bg-slate-50 dark:bg-slate-900/30 p-3 rounded-sm border border-slate-100 dark:border-slate-800">
            {todo.description || "No description provided."}
          </p>
        </div>

        {/* Tags */}
        <div>
          <h5 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
            Tags
          </h5>
          <div className="flex items-center flex-wrap gap-1.5">
            {todo.tags.map((tag) => (
              <Badge
                key={tag}
                className="bg-sky-500 text-white border-0 text-xs px-2.5 py-0.5 shadow-none"
              >
                {tag}
              </Badge>
            ))}
          </div>
        </div>

        {/* Assignees */}
        <div>
          <h5 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
            Assignee
          </h5>
          <div className="flex items-center gap-3">
            <AvatarGroup avatars={todo.assignees} max={4} size="md" />
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {todo.assignees.map((a) => a.name).join(", ")}
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};
