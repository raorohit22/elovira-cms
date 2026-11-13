/**
 * Notes Action Toolbar Component
 *
 * Header control bar providing:
 * - Bulk actions selector (`Delete Marked`, `Unmark All`, `Mark All`).
 * - Export dropdown trigger supporting PDF and Excel generation.
 * - Primary "Add Notes" modal trigger button.
 *
 * @module features/notes/components/NotesToolbar
 */

import React from "react";
import { Download, Plus, ChevronDown, FileSpreadsheet, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import type { BulkAction } from "../types/note";

export interface NotesToolbarProps {
  onAddNote: () => void;
  onBulkAction: (action: BulkAction) => void;
  onExport: (type: "pdf" | "excel") => void;
}

/**
 * NotesToolbar Component
 *
 * Top action control bar with bulk action picker, export dropdown,
 * and primary 'Add Notes' CTA button.
 */
export const NotesToolbar: React.FC<NotesToolbarProps> = ({
  onAddNote,
  onBulkAction,
  onExport,
}) => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm p-3 sm:p-4 mb-4 shadow-xs">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Bulk Actions Selector */}
        <div className="w-full sm:w-44">
          <Select onValueChange={(val) => onBulkAction(val as BulkAction)}>
            <SelectTrigger className="w-full h-8 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-xs sm:text-sm rounded-sm">
              <SelectValue placeholder="Bulk Actions" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Delete Marked">Delete Marked</SelectItem>
              <SelectItem value="Unmark All">Unmark All</SelectItem>
              <SelectItem value="Mark All">Mark All</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Action Buttons: Export & Add Note */}
        <div className="flex items-center gap-2">
          {/* Export Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-8 px-3 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs sm:text-sm font-medium shadow-xs"
              >
                <Download className="w-4 h-4 mr-1.5 text-slate-500" />
                Export
                <ChevronDown className="w-3.5 h-3.5 ml-1 text-slate-400" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem
                className="text-xs cursor-pointer"
                onClick={() => onExport("pdf")}
              >
                <FileText className="w-4 h-4 mr-2 text-rose-500" />
                Export as PDF
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-xs cursor-pointer"
                onClick={() => onExport("excel")}
              >
                <FileSpreadsheet className="w-4 h-4 mr-2 text-emerald-500" />
                Export as Excel
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Add Notes CTA matching contacts.tsx */}
          <Button
            size="sm"
            className="p-2! bg-primary hover:bg-primary-hover text-white"
            onClick={onAddNote}
          >
            <Plus className="w-4 h-4" />
            Add Notes
          </Button>
        </div>
      </div>
    </div>
  );
};
