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

import React, { useState } from "react";
import {
  Modal,
  Button,
  Input,
  Textarea,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  Label,
} from "@elovira/ui";
import { format } from "date-fns";
import { useChatContacts } from "@/lib/hooks/use-workspace";
import type { Note, NotePriority, NoteTag } from "../types/note";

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

export const NoteFormDialog: React.FC<NoteFormDialogProps> = ({
  isOpen,
  onClose,
  noteToEdit,
  onSave,
}) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    title={noteToEdit ? "Edit Notes" : "Add Notes"}
    className="sm:max-w-lg"
  >
    {isOpen ? (
      <NoteFormBody
        key={noteToEdit?.id ?? "new"}
        onClose={onClose}
        noteToEdit={noteToEdit}
        onSave={onSave}
      />
    ) : null}
  </Modal>
);

const NoteFormBody: React.FC<Omit<NoteFormDialogProps, "isOpen">> = ({
  onClose,
  noteToEdit,
  onSave,
}) => {
  const { data: contacts = [] } = useChatContacts();

  const [title, setTitle] = useState(noteToEdit?.title ?? "");
  const [assigneeName, setAssigneeName] = useState(noteToEdit?.assigneeName ?? "");
  const [tag, setTag] = useState<NoteTag>(noteToEdit?.tag ?? "Personal");
  const [priority, setPriority] = useState<NotePriority>(noteToEdit?.priority ?? "Medium");
  const [date, setDate] = useState(() => noteToEdit?.date ?? format(new Date(), "dd MMM yyyy"));
  const [status, setStatus] = useState<"Active" | "Inactive">(noteToEdit?.status ?? "Active");
  const [description, setDescription] = useState(noteToEdit?.description ?? "");

  const resolvedAssigneeName = assigneeName || contacts[0]?.name || "";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSave({
      title,
      assigneeName: resolvedAssigneeName,
      tag,
      priority,
      date,
      status,
      description,
    });
    onClose(false);
  };

  return (
      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 h-full">
        <div className="p-2 space-y-4">
          {/* Note Title */}
          <div>
            <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Note Title
            </Label>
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
            <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Assignee
            </Label>
            <Select value={resolvedAssigneeName} onValueChange={setAssigneeName}>
              <SelectTrigger className="w-full h-9">
                <SelectValue placeholder="Choose Assignee" />
              </SelectTrigger>
              <SelectContent className="z-[1100]">
                {contacts.map((c) => (
                  <SelectItem key={c.id} value={c.name}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Tag & Priority */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Tag
              </Label>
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
              <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Priority
              </Label>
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
              <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Due Date
              </Label>
              <Input
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="e.g. 28 Jan 2024"
                className="h-9"
              />
            </div>

            <div>
              <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Status
              </Label>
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
            <Label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Descriptions
            </Label>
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
  );
};
