/**
 * Clinical Task Editing Modal Dialog Component
 *
 * Implements a controlled modal dialog for modifying existing checklist items:
 * - Hydrates form state from the selected `TodoItem` entity.
 * - Allows updates to title, tag, priority, assignee, status, and due date.
 * - Emits updated item with preserved identifier and creation date to parent handler.
 *
 * @module features/todo/components/EditTodoModal
 */

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AVAILABLE_ASSIGNEES,
  AVAILABLE_TAGS,
} from "../services/todoData";
import type { TodoItem, TodoPriority, TodoStatus, TodoTag } from "../types/todo";

export interface EditTodoModalProps {
  isOpen: boolean;
  onClose: () => void;
  todo: TodoItem | null;
  onSave: (todo: TodoItem) => void;
}

/**
 * EditTodoModal Component
 *
 * Modal dialog for editing existing tasks matching #edit_todo in todo.html.
 */
export const EditTodoModal: React.FC<EditTodoModalProps> = ({
  isOpen,
  onClose,
  todo,
  onSave,
}) => {
  const [title, setTitle] = useState("");
  const [tag, setTag] = useState<TodoTag>("Projects");
  const [priority, setPriority] = useState<TodoPriority>("Medium");
  const [description, setDescription] = useState("");
  const [assigneeId, setAssigneeId] = useState(AVAILABLE_ASSIGNEES[0].id);
  const [status, setStatus] = useState<TodoStatus>("Pending");
  const [dueDate, setDueDate] = useState("");

  useEffect(() => {
    if (todo) {
      setTitle(todo.title);
      setTag(todo.tags[0] || "Projects");
      setPriority(todo.priority);
      setDescription(todo.description || "");
      setAssigneeId(todo.assignees[0]?.id || AVAILABLE_ASSIGNEES[0].id);
      setStatus(todo.status);
      setDueDate(todo.dueDate);
    }
  }, [todo]);

  if (!todo) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const selectedAssignee =
      AVAILABLE_ASSIGNEES.find((a) => a.id === assigneeId) ||
      AVAILABLE_ASSIGNEES[0];

    onSave({
      ...todo,
      title: title.trim(),
      description: description.trim(),
      priority,
      status,
      tags: [tag],
      assignees: [selectedAssignee],
      dueDate,
      isCompleted: status === "Completed",
      progress: status === "Completed" ? 100 : todo.progress ?? 30,
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Todo" className="max-w-lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Todo Title <span className="text-rose-500">*</span>
          </label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Todo title"
            required
            className="h-10 text-sm"
          />
        </div>

        {/* Tag & Priority Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Tag
            </label>
            <Select value={tag} onValueChange={(val) => setTag(val as TodoTag)}>
              <SelectTrigger className="w-full h-10">
                <SelectValue placeholder="Select Tag" />
              </SelectTrigger>
              <SelectContent>
                {AVAILABLE_TAGS.filter((t) => t !== "All Tags").map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Priority
            </label>
            <Select
              value={priority}
              onValueChange={(val) => setPriority(val as TodoPriority)}
            >
              <SelectTrigger className="w-full h-10">
                <SelectValue placeholder="Select Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="High">High</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="Low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Due Date */}
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Due Date
          </label>
          <Input
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            placeholder="e.g. 25 Jan 2025"
            className="h-10 text-sm"
          />
        </div>

        {/* Descriptions */}
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Descriptions
          </label>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="text-sm resize-none"
          />
        </div>

        {/* Assignee & Status Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Add Assignee
            </label>
            <Select value={assigneeId} onValueChange={setAssigneeId}>
              <SelectTrigger className="w-full h-10">
                <SelectValue placeholder="Select Assignee" />
              </SelectTrigger>
              <SelectContent>
                {AVAILABLE_ASSIGNEES.map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    {a.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Status
            </label>
            <Select
              value={status}
              onValueChange={(val) => setStatus(val as TodoStatus)}
            >
              <SelectTrigger className="w-full h-10">
                <SelectValue placeholder="Select Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Inprogress">Inprogress</SelectItem>
                <SelectItem value="Onhold">Onhold</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            className="h-9 px-4 border-slate-200 dark:border-slate-800"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="h-9 px-4 bg-primary hover:bg-primary-hover text-white"
          >
            Submit
          </Button>
        </div>
      </form>
    </Modal>
  );
};
