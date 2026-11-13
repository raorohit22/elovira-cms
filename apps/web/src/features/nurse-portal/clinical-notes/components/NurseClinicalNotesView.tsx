/**
 * @file NurseClinicalNotesView.tsx
 * @description Nurse Clinical Notes and Shift Documentation matching clinical-notes.html.
 *
 * @module features/nurse-portal/clinical-notes/components/NurseClinicalNotesView
 */

import React, { useState } from "react";
import { Plus, Search, FileText } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ClinicalNote {
  id: string;
  patientBed: string;
  content: string;
  author: string;
  timestamp: string;
  shift: "Morning" | "Afternoon" | "Evening" | "Night";
  status: "Critical" | "Stable" | "Monitor";
  badgeClass: string;
}

const initialNotes: ClinicalNote[] = [
  {
    id: "1",
    patientBed: "Alberto Ripley · Bed 12A",
    content:
      "Patient reports persistent chest tightness. Administered prescribed bronchodilator. Vitals monitored every 30 minutes. SpO2 improved from 89% to 93% post-treatment.",
    author: "Nancy Green (RN)",
    timestamp: "27 May 2025, 09:15 AM",
    shift: "Morning",
    status: "Critical",
    badgeClass: "bg-rose-500/10 text-rose-600 border border-rose-500/20",
  },
  {
    id: "2",
    patientBed: "Susan Babin · Bed 05B",
    content:
      "Routine check, vitals stable. Patient ambulated in hallway without assistance. No complaints of pain or discomfort reported.",
    author: "Nancy Green (RN)",
    timestamp: "27 May 2025, 08:30 AM",
    shift: "Morning",
    status: "Stable",
    badgeClass: "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20",
  },
  {
    id: "3",
    patientBed: "Carol Lam · Bed 02C",
    content:
      "Post-operative dressing change performed under aseptic precautions. Minimal serous exudate noted. Oral analgesics administered as charted.",
    author: "Nancy Green (RN)",
    timestamp: "27 May 2025, 07:45 AM",
    shift: "Morning",
    status: "Monitor",
    badgeClass: "bg-amber-500/10 text-amber-600 border border-amber-500/20",
  },
  {
    id: "4",
    patientBed: "Ezra Belcher · Bed 08A",
    content:
      "IV infusion completed on schedule. Saline lock flushed and patent. Patient resting comfortably in semi-Fowler's position.",
    author: "Nancy Green (RN)",
    timestamp: "26 May 2025, 11:30 PM",
    shift: "Night",
    status: "Stable",
    badgeClass: "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20",
  },
];

export const NurseClinicalNotesView: React.FC = () => {
  const [notes, setNotes] = useState<ClinicalNote[]>(initialNotes);
  const [search, setSearch] = useState("");
  const [shiftFilter, setShiftFilter] = useState("All");
  const [isOpen, setIsOpen] = useState(false);

  // New Note Form State
  const [newPatient, setNewPatient] = useState("");
  const [newBed, setNewBed] = useState("");
  const [newShift, setNewShift] = useState<"Morning" | "Afternoon" | "Evening" | "Night">("Morning");
  const [newStatus, setNewStatus] = useState<"Critical" | "Stable" | "Monitor">("Stable");
  const [newContent, setNewContent] = useState("");

  const filtered = notes.filter((n) => {
    const matchesSearch =
      n.patientBed.toLowerCase().includes(search.toLowerCase()) ||
      n.content.toLowerCase().includes(search.toLowerCase());
    const matchesShift = shiftFilter === "All" || n.shift === shiftFilter;
    return matchesSearch && matchesShift;
  });

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPatient.trim() || !newContent.trim()) {
      toast.error("Please fill in patient name and note content");
      return;
    }
    const created: ClinicalNote = {
      id: String(Date.now()),
      patientBed: `${newPatient} · Bed ${newBed || "N/A"}`,
      content: newContent,
      author: "Nancy Green (RN)",
      timestamp: new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }) + ", " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      shift: newShift,
      status: newStatus,
      badgeClass:
        newStatus === "Critical"
          ? "bg-rose-500/10 text-rose-600 border border-rose-500/20"
          : newStatus === "Monitor"
          ? "bg-amber-500/10 text-amber-600 border border-amber-500/20"
          : "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20",
    };
    setNotes((prev) => [created, ...prev]);
    setIsOpen(false);
    setNewPatient("");
    setNewBed("");
    setNewContent("");
    toast.success("Clinical note recorded successfully");
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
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

      {/* Filter and Search */}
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
                  : "bg-white dark:bg-slate-900 text-muted-foreground border-slate-200 dark:border-slate-800 hover:text-foreground"
              )}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Notes List */}
      <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs overflow-hidden">
        <CardContent className="p-0 divide-y divide-slate-100 dark:divide-slate-800">
          {filtered.map((note) => (
            <div
              key={note.id}
              className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors"
            >
              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-full bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-foreground mb-1">
                    {note.patientBed}
                  </h3>
                  <p className="text-xs text-muted-foreground mb-1.5 leading-relaxed max-w-3xl">
                    {note.content}
                  </p>
                  <span className="text-[11px] text-muted-foreground block">
                    {note.author} &middot; {note.timestamp} ({note.shift} Shift)
                  </span>
                </div>
              </div>
              <div className="flex-shrink-0">
                <span
                  className={cn(
                    "px-2 py-0.5 rounded-xs text-[10px] font-semibold",
                    note.badgeClass
                  )}
                >
                  {note.status}
                </span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Add Note Modal */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold">
              Record Clinical Note
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddNote} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  Patient Name <span className="text-destructive">*</span>
                </label>
                <Input
                  value={newPatient}
                  onChange={(e) => setNewPatient(e.target.value)}
                  placeholder="e.g. Alberto Ripley"
                  className="h-8 text-xs rounded-xs"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  Bed / Room
                </label>
                <Input
                  value={newBed}
                  onChange={(e) => setNewBed(e.target.value)}
                  placeholder="e.g. 12A"
                  className="h-8 text-xs rounded-xs"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  Shift
                </label>
                <select
                  value={newShift}
                  onChange={(e) => setNewShift(e.target.value as any)}
                  className="w-full h-8 text-xs rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 text-foreground"
                >
                  <option value="Morning">Morning</option>
                  <option value="Afternoon">Afternoon</option>
                  <option value="Evening">Evening</option>
                  <option value="Night">Night</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  Acuity Status
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as any)}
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
                placeholder="Enter details of patient status, vitals, medication administered, etc."
                rows={4}
                className="w-full text-xs rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                required
              />
            </div>
            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsOpen(false)}
                className="h-8 text-xs rounded-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="h-8 text-xs rounded-xs bg-primary text-white"
              >
                Save Clinical Note
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
