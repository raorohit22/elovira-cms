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

import React, { useMemo } from "react";
import {
  Modal,
  Button,
  Input,
  Textarea,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Label,
} from "@elovira/ui";
import { useServerDraft } from "@/hooks/useServerDraft";
import { useChatContacts } from "@/lib/hooks/use-workspace";
import { TODO_TAGS, type TodoItem, type TodoPriority, type TodoStatus, type TodoTag } from "../types/todo";

export interface EditTodoModalProps {
  isOpen: boolean;
  onClose: () => void;
  todo: TodoItem | null;
  onSave: (todo: TodoItem) => void;
}

export const EditTodoModal: React.FC<EditTodoModalProps> = ({
  isOpen,
  onClose,
  todo,
  onSave,
}) => {
  const { data: contacts = [] } = useChatContacts();
  const baseTodo = useMemo(
    () => ({
      title: todo?.title ?? "",
      tag: (todo?.tags[0] || "Projects") as TodoTag,
      priority: (todo?.priority ?? "Medium") as TodoPriority,
      description: todo?.description || "",
      assigneeId: todo?.assignees[0]?.id || "",
      status: (todo?.status ?? "Pending") as TodoStatus,
      dueDate: todo?.dueDate ?? "",
    }),
    [todo],
  );
  const [form, setForm] = useServerDraft(baseTodo, `${todo?.id ?? ""}-${isOpen}`);
  const { title, tag, priority, description, status, dueDate } = form;
  const assigneeId = form.assigneeId || contacts[0]?.id || "";

  if (!todo) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const selected = contacts.find((a) => a.id === assigneeId) || contacts[0];
    onSave({
      ...todo,
      title: title.trim(),
      description: description.trim(),
      priority,
      status,
      tags: [tag],
      assignees: selected ? [{ id: selected.id, name: selected.name, avatar: selected.avatar }] : todo.assignees,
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
          <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Todo Title <span className="text-rose-500">*</span>
          </Label>
          <Input
            value={title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="Todo title"
            required
            className="h-10 text-sm"
          />
        </div>

        {/* Tag & Priority Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Tag
            </Label>
            <Select value={tag} onValueChange={(val) => setForm((p) => ({ ...p, tag: val as TodoTag }))}>
              <SelectTrigger className="w-full h-10">
                <SelectValue placeholder="Select Tag" />
              </SelectTrigger>
              <SelectContent>
                {TODO_TAGS.filter((t) => t !== "All Tags").map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Priority
            </Label>
            <Select
              value={priority}
              onValueChange={(val) => setForm((p) => ({ ...p, priority: val as TodoPriority }))}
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
          <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Due Date
          </Label>
          <Input
            value={dueDate}
            onChange={(e) => setForm((p) => ({ ...p, dueDate: e.target.value }))}
            placeholder="e.g. 25 Jan 2025"
            className="h-10 text-sm"
          />
        </div>

        {/* Descriptions */}
        <div>
          <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Descriptions
          </Label>
          <Textarea
            value={description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            rows={3}
            className="text-sm resize-none"
          />
        </div>

        {/* Assignee & Status Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Add Assignee
            </Label>
            <Select value={assigneeId} onValueChange={(v) => setForm((p) => ({ ...p, assigneeId: v }))}>
              <SelectTrigger className="w-full h-10">
                <SelectValue placeholder="Select Assignee" />
              </SelectTrigger>
              <SelectContent>
                {contacts.map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    {a.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Status
            </Label>
            <Select
              value={status}
              onValueChange={(val) => setForm((p) => ({ ...p, status: val as TodoStatus }))}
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
