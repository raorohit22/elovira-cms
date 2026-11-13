/**
 * Clinical Notes Route Orchestrator
 *
 * Route endpoint (`/applications/notes/`):
 * - Manages active notes collection in memory with initial seed hydration.
 * - Controls navigation between folders: All Notes, Important (Starred), Trash.
 * - Filters by domain tag and priority classification.
 * - Coordinates modal lifecycle for note creation, editing, viewing, and deletion.
 *
 * @module routes/applications/notes/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { NotesSidebar } from "@/features/notes/components/NotesSidebar";
import { NotesToolbar } from "@/features/notes/components/NotesToolbar";
import { NotesGrid } from "@/features/notes/components/NotesGrid";
import { NoteFormDialog } from "@/features/notes/components/NoteFormDialog";
import { NoteViewDialog } from "@/features/notes/components/NoteViewDialog";
import { DeleteNoteDialog } from "@/features/notes/components/DeleteNoteDialog";
import { INITIAL_NOTES } from "@/features/notes/services/notesData";
import type {
  Note,
  NoteCategory,
  NotePriority,
  NoteTag,
  BulkAction,
} from "@/features/notes/types/note";
import avatar01 from "@/assets/img/profiles/avatar-01.jpg";

export const Route = createFileRoute("/applications/notes/")({
  component: NotesPage,
});

/**
 * NotesPage Orchestrator
 *
 * Enterprise orchestrator for the Notes application.
 * Manages notes dataset, interactive category/tag/priority filters,
 * CRUD operations (Add, Edit, View, Delete, Star), and responsive layout.
 */
function NotesPage() {
  const [notes, setNotes] = useState<Note[]>(INITIAL_NOTES);
  const [currentCategory, setCurrentCategory] = useState<NoteCategory>("all");
  const [selectedTag, setSelectedTag] = useState<NoteTag | null>(null);
  const [selectedPriority, setSelectedPriority] = useState<NotePriority | null>(null);

  // Modal dialog states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [noteToEdit, setNoteToEdit] = useState<Note | null>(null);
  const [noteToView, setNoteToView] = useState<Note | null>(null);
  const [noteToDelete, setNoteToDelete] = useState<Note | null>(null);

  // Filter notes based on active category, tag, and priority
  const filteredNotes = notes.filter((n) => {
    if (currentCategory === "important" && !n.starred) return false;
    if (currentCategory === "trash" && n.category !== "trash") return false;
    if (currentCategory !== "trash" && n.category === "trash") return false;

    if (selectedTag && n.tag !== selectedTag) return false;
    if (selectedPriority && n.priority !== selectedPriority) return false;

    return true;
  });

  // Handlers
  const handleToggleStar = (id: string) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, starred: !n.starred } : n)),
    );
  };

  const handleOpenAdd = () => {
    setNoteToEdit(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (note: Note) => {
    setNoteToEdit(note);
    setIsFormOpen(true);
  };

  const handleSaveNote = (noteData: Partial<Note>) => {
    if (noteToEdit) {
      // Edit existing note
      setNotes((prev) =>
        prev.map((n) =>
          n.id === noteToEdit.id ? ({ ...n, ...noteData } as Note) : n,
        ),
      );
    } else {
      // Create new note
      const newNote: Note = {
        id: `note-${Date.now()}`,
        title: noteData.title || "Untitled Note",
        date: noteData.date || "Today",
        description: noteData.description || "",
        priority: noteData.priority || "Medium",
        tag: noteData.tag || "Personal",
        assigneeName: noteData.assigneeName || "Kathleen",
        assigneeAvatar: avatar01,
        starred: false,
        status: noteData.status || "Active",
        category: "all",
      };
      setNotes((prev) => [newNote, ...prev]);
    }
  };

  const handleConfirmDelete = () => {
    if (!noteToDelete) return;
    setNotes((prev) => prev.filter((n) => n.id !== noteToDelete.id));
    setNoteToDelete(null);
  };

  const handleBulkAction = (action: BulkAction) => {
    if (action === "Mark All") {
      setNotes((prev) => prev.map((n) => ({ ...n, starred: true })));
    } else if (action === "Unmark All") {
      setNotes((prev) => prev.map((n) => ({ ...n, starred: false })));
    } else if (action === "Delete Marked") {
      setNotes((prev) => prev.filter((n) => !n.starred));
    }
  };

  const handleExport = (_type: "pdf" | "excel") => {
    window.print();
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
      {/* Page Header */}
      <PageHeader
        title="Notes"
        breadcrumb={[
          { title: "Home", path: "/" },
          { title: "Applications", path: "#" },
          { title: "Notes" },
        ]}
      />

      {/* Main Container */}
      <div className="flex flex-col xl:flex-row items-start gap-4 w-full">
        {/* Left Filter Sidebar */}
        <NotesSidebar
          currentCategory={currentCategory}
          onSelectCategory={setCurrentCategory}
          selectedTag={selectedTag}
          onSelectTag={setSelectedTag}
          selectedPriority={selectedPriority}
          onSelectPriority={setSelectedPriority}
        />

        {/* Right Main Content Stream */}
        <div className="flex-1 w-full min-w-0">
          <NotesToolbar
            onAddNote={handleOpenAdd}
            onBulkAction={handleBulkAction}
            onExport={handleExport}
          />

          <NotesGrid
            title={getSectionTitle()}
            notes={filteredNotes}
            onView={setNoteToView}
            onEdit={handleOpenEdit}
            onDelete={setNoteToDelete}
            onToggleStar={handleToggleStar}
          />
        </div>
      </div>

      {/* Modals — using shared Modal component matching contacts pattern */}
      <NoteFormDialog
        isOpen={isFormOpen}
        onClose={setIsFormOpen}
        noteToEdit={noteToEdit}
        onSave={handleSaveNote}
      />

      <NoteViewDialog
        isOpen={Boolean(noteToView)}
        onClose={() => setNoteToView(null)}
        note={noteToView}
      />

      <DeleteNoteDialog
        isOpen={Boolean(noteToDelete)}
        onClose={() => setNoteToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export default NotesPage;
