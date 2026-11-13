/**
 * Clinical Note Authoring & Editing Modal Dialog Component
 *
 * Provides a controlled modal form supporting both addition and editing modes:
 * - Title text input.
 * - Staff assignee selector dropdown.
 * - Categorization tag selector (Personal, Work, Social, Workflow).
 * - Priority tier selection (High, Medium, Low).
 * - Date string input and Active/Inactive operational status.
 * - Multiline note content textarea.
 * - Emits validated partial note record on submission.
 *
 * @module features/notes/components/NoteFormDialog
 */

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import type { Note, NotePriority, NoteTag } from "../types/note";
import avatar01 from "@/assets/img/profiles/avatar-01.jpg";

export interface NoteFormDialogProps {
  /** Controls modal visibility */
  isOpen: boolean;
  /** Callback when user cancels or closes modal */
  onClose: (open: boolean) => void;
  /** Note to pre-fill for editing, null for add mode */
  noteToEdit: Note | null;
  /** Callback with partial note data on save */
  onSave: (noteData: Partial<Note>) => void;
}

const ASSIGNEES = [
  { name: "Kathleen", avatar: avatar01 },
  { name: "James Hong", avatar: avatar01 },
  { name: "Cameron Drake", avatar: avatar01 },
  { name: "Sean Hill", avatar: avatar01 },
  { name: "Emily Davis", avatar: avatar01 },
];

/**
 * NoteFormDialog Component
 *
 * Handles both Add Notes and Edit Notes modals using the shared Modal component.
 * Follows the same pattern as AddContactModal for consistency.
 */
export const NoteFormDialog: React.FC<NoteFormDialogProps> = ({
  isOpen,
  onClose,
  noteToEdit,
  onSave,
}) => {
  const [title, setTitle] = useState("");
  const [assigneeName, setAssigneeName] = useState("Kathleen");
  const [tag, setTag] = useState<NoteTag>("Personal");
  const [priority, setPriority] = useState<NotePriority>("Medium");
  const [date, setDate] = useState("20 Jan 2024");
  const [status, setStatus] = useState<"Active" | "Inactive">("Active");
  const [description, setDescription] = useState("");

  // Sync form state when editing or opening fresh
  useEffect(() => {
    if (noteToEdit) {
      setTitle(noteToEdit.title);
      setAssigneeName(noteToEdit.assigneeName);
      setTag(noteToEdit.tag);
      setPriority(noteToEdit.priority);
      setDate(noteToEdit.date);
      setStatus(noteToEdit.status);
      setDescription(noteToEdit.description);
    } else {
      setTitle("");
      setAssigneeName("Kathleen");
      setTag("Personal");
      setPriority("Medium");
      setDate("28 Jan 2024");
      setStatus("Active");
      setDescription("");
    }
  }, [noteToEdit, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSave({
      title,
      assigneeName,
      tag,
      priority,
      date,
      status,
      description,
    });
    onClose(false);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={noteToEdit ? "Edit Notes" : "Add Notes"}
      className="sm:max-w-lg"
    >
      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 h-full">
        <div className="p-2 space-y-4">
          {/* Note Title */}
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Note Title
            </label>
            <Input
              placeholder="Enter note title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="h-9"
            />
          </div>

          {/* Assignee */}
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Assignee
            </label>
            <Select value={assigneeName} onValueChange={setAssigneeName}>
              <SelectTrigger className="w-full h-9">
                <SelectValue placeholder="Choose Assignee" />
              </SelectTrigger>
              <SelectContent className="z-[1100]">
                {ASSIGNEES.map((a) => (
                  <SelectItem key={a.name} value={a.name}>
                    {a.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Tag & Priority */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Tag
              </label>
              <Select value={tag} onValueChange={(val) => setTag(val as NoteTag)}>
                <SelectTrigger className="w-full h-9">
                  <SelectValue placeholder="Select Tag" />
                </SelectTrigger>
                <SelectContent className="z-[1100]">
                  <SelectItem value="Personal">Personal</SelectItem>
                  <SelectItem value="Work">Work</SelectItem>
                  <SelectItem value="Social">Social</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Onhold">Onhold</SelectItem>
                  <SelectItem value="Inprogress">Inprogress</SelectItem>
                  <SelectItem value="Done">Done</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Priority
              </label>
              <Select
                value={priority}
                onValueChange={(val) => setPriority(val as NotePriority)}
              >
                <SelectTrigger className="w-full h-9">
                  <SelectValue placeholder="Select Priority" />
                </SelectTrigger>
                <SelectContent className="z-[1100]">
                  <SelectItem value="Low">Low</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Due Date & Status */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Due Date
              </label>
              <Input
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="e.g. 28 Jan 2024"
                className="h-9"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Status
              </label>
              <Select
                value={status}
                onValueChange={(val) => setStatus(val as "Active" | "Inactive")}
              >
                <SelectTrigger className="w-full h-9">
                  <SelectValue placeholder="Select Status" />
                </SelectTrigger>
                <SelectContent className="z-[1100]">
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Descriptions */}
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Descriptions
            </label>
            <Textarea
              rows={3}
              placeholder="Enter note description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="resize-y text-xs sm:text-sm"
            />
            <small className="text-[11px] text-slate-400 mt-1 block">
              Maximum 60 Characters recommended
            </small>
          </div>
        </div>

        {/* Footer Actions — matches AddContactModal */}
        <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onClose(false)}
            className="mr-2"
          >
            Cancel
          </Button>
          <Button type="submit" size="sm" className="text-white">
            {noteToEdit ? "Save Changes" : "Submit"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
