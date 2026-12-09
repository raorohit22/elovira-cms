/**
 * @file NurseClinicalNotesView.tsx
 * @description Nurse Clinical Notes and Shift Documentation wired to PostgreSQL.
 *
 * @module features/nurse-portal/clinical-notes/components/NurseClinicalNotesView
 */

import React, { useState } from "react";
import { Plus, Search, FileText, Trash2 } from "lucide-react";
import {
  Card,
  CardContent,
  Button,
  Input,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@elovira/ui";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth";
import { usePatients } from "@/lib/hooks/use-patients";
import {
  useCreateNursingNote,
  useDeleteNursingNote,
  useNursingNotes,
} from "@/lib/hooks/use-workspace";

type ShiftOption = "Morning" | "Afternoon" | "Evening" | "Night";
type StatusOption = "Critical" | "Stable" | "Monitor";

function badgeClassForStatus(status: string) {
  if (status === "Critical") return "bg-rose-500/10 text-rose-600 border border-rose-500/20";
  if (status === "Monitor") return "bg-amber-500/10 text-amber-600 border border-amber-500/20";
  return "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20";
}

export const NurseClinicalNotesView: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const { data: notes = [], isLoading } = useNursingNotes();
  const { data: patients = [] } = usePatients(1, 50);
  const createNote = useCreateNursingNote();
  const deleteNote = useDeleteNursingNote();

  const [search, setSearch] = useState("");
  const [shiftFilter, setShiftFilter] = useState("All");
  const [isOpen, setIsOpen] = useState(false);

  const [newPatientId, setNewPatientId] = useState("");
  const [newPatientName, setNewPatientName] = useState("");
  const [newBed, setNewBed] = useState("");
  const [newShift, setNewShift] = useState<ShiftOption>("Morning");
  const [newStatus, setNewStatus] = useState<StatusOption>("Stable");
  const [newContent, setNewContent] = useState("");

  const filtered = notes.filter((n) => {
    const q = search.toLowerCase();
    const matchesSearch =
      n.patientBed.toLowerCase().includes(q) || n.summary.toLowerCase().includes(q);
    const matchesShift = shiftFilter === "All" || n.shift === shiftFilter;
    return matchesSearch && matchesShift;
  });

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    const patientName = newPatientName.trim();
    if (!patientName || !newContent.trim()) {
      toast.error("Please select a patient and enter clinical note content");
      return;
    }
    try {
      await createNote.mutateAsync({
        patientId: newPatientId || undefined,
        patientName,
        patientBed: `${patientName} · Bed ${newBed || "Ward A"}`,
        authorId: user?.id,
        author: user?.fullName || "Registered Nurse",
        summary: newContent.trim(),
        shift: newShift,
        status: newStatus,
      });
      setIsOpen(false);
      setNewPatientId("");
      setNewPatientName("");
      setNewBed("");
      setNewContent("");
      toast.success("Clinical note saved");
    } catch {
      toast.error("Failed to save clinical note");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-lg font-bold text-foreground">Clinical Notes</h1>
          <p className="text-xs text-muted-foreground">
            Comprehensive shift nursing records, observations, and care log
          </p>
        </div>
        <Button
          onClick={() => setIsOpen(true)}
          size="sm"
          className="h-8 text-xs font-semibold rounded-xs bg-primary text-white hover:bg-primary/95"
        >
          <Plus className="h-3.5 w-3.5 mr-1" />
          New Note
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by patient or bed..."
            className="pl-8 h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
          />
        </div>
        <div className="flex items-center gap-2">
          {["All", "Morning", "Afternoon", "Evening", "Night"].map((st) => (
            <button
              key={st}
              onClick={() => setShiftFilter(st)}
              className={cn(
                "px-2.5 py-1 text-xs rounded-xs font-medium transition-colors border",
                shiftFilter === st
                  ? "bg-primary text-white border-primary"
                  : "bg-white dark:bg-slate-900 text-muted-foreground border-slate-200 dark:border-slate-800 hover:text-foreground",
              )}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs overflow-hidden">
        <CardContent className="p-0 divide-y divide-slate-100 dark:divide-slate-800">
          {filtered.length === 0 ? (
            <p className="p-6 text-center text-xs text-muted-foreground">
              {isLoading ? "Loading clinical notes..." : "No clinical nursing notes recorded."}
            </p>
          ) : (
            filtered.map((note) => (
              <div
                key={note.id}
                className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-full bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-foreground mb-1">{note.patientBed}</h3>
                    <p className="text-xs text-muted-foreground mb-1.5 leading-relaxed max-w-3xl">
                      {note.summary}
                    </p>
                    <span className="text-[11px] text-muted-foreground block">
                      {note.author} &middot; {note.time} ({note.shift} Shift)
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className={cn("px-2 py-0.5 rounded-xs text-[10px] font-semibold", badgeClassForStatus(note.status))}>
                    {note.status}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => deleteNote.mutate(note.id)}
                    className="h-7 w-7 text-rose-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold">Record Clinical Note</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddNote} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  Patient <span className="text-destructive">*</span>
                </label>
                <select
                  value={newPatientId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setNewPatientId(id);
                    const p = patients.find((x) => x.id === id);
                    setNewPatientName(p ? `${p.firstName} ${p.lastName}` : "");
                  }}
                  className="w-full h-8 text-xs rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 text-foreground"
                  required
                >
                  <option value="">Select Patient</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.firstName} {p.lastName} ({p.mrn})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">Bed / Room</label>
                <Input
                  value={newBed}
                  onChange={(e) => setNewBed(e.target.value)}
                  placeholder="e.g. Bed 12A"
                  className="h-8 text-xs rounded-xs"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">Shift</label>
                <select
                  value={newShift}
                  onChange={(e) => setNewShift(e.target.value as ShiftOption)}
                  className="w-full h-8 text-xs rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 text-foreground"
                >
                  <option value="Morning">Morning</option>
                  <option value="Afternoon">Afternoon</option>
                  <option value="Evening">Evening</option>
                  <option value="Night">Night</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">Acuity Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as StatusOption)}
                  className="w-full h-8 text-xs rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 text-foreground"
                >
                  <option value="Stable">Stable</option>
                  <option value="Monitor">Monitor</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-foreground mb-1 block">
                Clinical Observation / Notes <span className="text-destructive">*</span>
              </label>
              <textarea
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                rows={4}
                className="w-full text-xs rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                required
              />
            </div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsOpen(false)} className="h-8 text-xs rounded-xs">
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={createNote.isPending} className="h-8 text-xs rounded-xs bg-primary text-white">
                {createNote.isPending ? "Saving..." : "Save Clinical Note"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
