/**
 * Clinical Notes Route Orchestrator wired cleanly to `/clinic/workspace/notes`.
 * @module routes/applications/notes/index
 */

import { useMemo, useState } from "react";
import { toast } from "@elovira/ui";
import { PageHeader } from "@/components/common/PageHeader";
import { NotesSidebar } from "@/features/notes/components/NotesSidebar";
import { NotesToolbar } from "@/features/notes/components/NotesToolbar";
import { NotesGrid } from "@/features/notes/components/NotesGrid";
import { NoteFormDialog } from "@/features/notes/components/NoteFormDialog";
import { NoteViewDialog } from "@/features/notes/components/NoteViewDialog";
import { DeleteNoteDialog } from "@/features/notes/components/DeleteNoteDialog";
import type {
  BulkAction,
  Note,
  NoteCategory,
  NotePriority,
  NoteTag,
} from "@/features/notes/types/note";
import {
  useWorkspaceNoteMutations,
  useWorkspaceNotes,
} from "@/lib/hooks/use-workspace";
import { useAuthStore } from "@/store/auth";

function NotesPage() {
  const user = useAuthStore((s) => s.user);
  const { data: apiNotes = [] } = useWorkspaceNotes();
  const { createNote, updateNote, deleteNote } = useWorkspaceNoteMutations();

  const [currentCategory, setCurrentCategory] = useState<NoteCategory>("all");
  const [selectedTag, setSelectedTag] = useState<NoteTag | null>(null);
  const [selectedPriority, setSelectedPriority] = useState<NotePriority | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [noteToEdit, setNoteToEdit] = useState<Note | null>(null);
  const [noteToView, setNoteToView] = useState<Note | null>(null);
  const [noteToDelete, setNoteToDelete] = useState<Note | null>(null);

  const notes = useMemo<Note[]>(
    () =>
      apiNotes.map((n) => ({
        id: n.id,
        title: n.title,
        date: n.date,
        description: n.description,
        priority: n.priority,
        tag: (n.tag as NoteTag) || "Work",
        assigneeName: n.assigneeName,
        assigneeAvatar: n.assigneeAvatar || "",
        starred: Boolean(n.starred),
        status: n.status === "Trash" ? "Inactive" : "Active",
        category: (n.category as NoteCategory) || "all",
      })),
    [apiNotes],
  );

  const filteredNotes = useMemo(
    () =>
      notes.filter((n) => {
        if (currentCategory === "important" && !n.starred) return false;
        if (currentCategory === "trash" && n.category !== "trash") return false;
        if (currentCategory !== "trash" && n.category === "trash") return false;
        if (selectedTag && n.tag !== selectedTag) return false;
        if (selectedPriority && n.priority !== selectedPriority) return false;
        return true;
      }),
    [notes, currentCategory, selectedTag, selectedPriority],
  );

  const handleToggleStar = async (id: string) => {
    const target = notes.find((n) => n.id === id);
    if (!target) return;
    try {
      await updateNote.mutateAsync({ id, starred: !target.starred });
    } catch {
      toast.error("Failed to update note");
    }
  };

  const handleSaveNote = async (noteData: Partial<Note>) => {
    try {
      if (noteToEdit) {
        await updateNote.mutateAsync({ id: noteToEdit.id, ...noteData });
        toast.success("Note updated");
      } else {
        await createNote.mutateAsync({
          title: noteData.title || "Untitled Note",
          description: noteData.description || "",
          priority: noteData.priority || "Medium",
          tag: noteData.tag || "Personal",
          assigneeName: noteData.assigneeName || user?.fullName || "Clinic Staff",
          assigneeAvatar: "",
          starred: false,
          status: noteData.status || "Active",
          category: "all",
        });
        toast.success("Note saved");
      }
    } catch {
      toast.error("Failed to save note");
    }
  };

  const handleConfirmDelete = async () => {
    if (!noteToDelete) return;
    try {
      await deleteNote.mutateAsync(noteToDelete.id);
      toast.success("Note deleted");
      setNoteToDelete(null);
    } catch {
      toast.error("Failed to delete note");
    }
  };

  const handleBulkAction = async (action: BulkAction) => {
    try {
      if (action === "Mark All") {
        await Promise.all(notes.map((n) => updateNote.mutateAsync({ id: n.id, starred: true })));
      } else if (action === "Unmark All") {
        await Promise.all(notes.map((n) => updateNote.mutateAsync({ id: n.id, starred: false })));
      } else if (action === "Delete Marked") {
        await Promise.all(notes.filter((n) => n.starred).map((n) => deleteNote.mutateAsync(n.id)));
      }
      toast.success("Bulk action applied");
    } catch {
      toast.error("Failed to run bulk action");
    }
  };

  const getSectionTitle = () => {
    if (selectedTag) return `${selectedTag} Notes`;
    if (selectedPriority) return `${selectedPriority} Priority Notes`;
    if (currentCategory === "important") return "Important Notes";
    if (currentCategory === "trash") return "Trash Notes";
    return "All Notes";
  };

  return (
    <div className="w-full">
      <PageHeader
        title="Notes"
        breadcrumb={[
          { title: "Home", path: "/" },
          { title: "Applications", path: "#" },
          { title: "Notes" },
        ]}
      />

      <div className="flex flex-col xl:flex-row items-start gap-4 w-full">
        <NotesSidebar
          currentCategory={currentCategory}
          onSelectCategory={setCurrentCategory}
          selectedTag={selectedTag}
          onSelectTag={setSelectedTag}
          selectedPriority={selectedPriority}
          onSelectPriority={setSelectedPriority}
        />

        <div className="flex-1 w-full min-w-0">
          <NotesToolbar
            onAddNote={() => {
              setNoteToEdit(null);
              setIsFormOpen(true);
            }}
            onBulkAction={handleBulkAction}
            onExport={() => window.print()}
          />

          <NotesGrid
            title={getSectionTitle()}
            notes={filteredNotes}
            onView={setNoteToView}
            onEdit={(n) => {
              setNoteToEdit(n);
              setIsFormOpen(true);
            }}
            onDelete={setNoteToDelete}
            onToggleStar={handleToggleStar}
          />
        </div>
      </div>

      <NoteFormDialog isOpen={isFormOpen} onClose={setIsFormOpen} noteToEdit={noteToEdit} onSave={handleSaveNote} />
      <NoteViewDialog isOpen={Boolean(noteToView)} onClose={() => setNoteToView(null)} note={noteToView} />
      <DeleteNoteDialog isOpen={Boolean(noteToDelete)} onClose={() => setNoteToDelete(null)} onConfirm={handleConfirmDelete} />
    </div>
  );
}

export default NotesPage;
