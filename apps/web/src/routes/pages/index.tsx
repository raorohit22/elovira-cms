/**
 * @file index.tsx
 * @description Content - Pages route orchestrator matching pages.html.
 *
 * Implements:
 * - Clean PageHeader with breadcrumb navigation: "Content / Pages"
 * - Export dropdown action trigger (Download as PDF, Download as Excel) with downward positioning
 * - "Add New Page" primary action button triggering PageModal
 * - Enterprise TanStack DataTable view with sorting, global search, and pagination
 * - Standardized design tokens: rounded-xs cards/modals, rounded-sm buttons, shadow-xs
 * - Edit Page and Delete Page interactive workflows
 *
 * @module routes/pages/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Download, ChevronDown, FileSpreadsheet, FileText, Plus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PagesTableView } from "@/features/content/pages/components/PagesTableView";
import { PageModal } from "@/features/content/pages/components/PageModal";
import { DeletePageModal } from "@/features/content/pages/components/DeletePageModal";
import { INITIAL_PAGE_ITEMS } from "@/features/content/pages/data/mock-pages";
import type { PageItem, PageFormData } from "@/features/content/pages/types/page";

export const Route = createFileRoute("/pages/")({
  component: PagesPage,
});

function PagesPage() {
  const [pages, setPages] = useState<PageItem[]>(INITIAL_PAGE_ITEMS);

  // Modal visibility states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPage, setEditingPage] = useState<PageItem | null>(null);
  const [deletingPage, setDeletingPage] = useState<PageItem | null>(null);

  // Open modal for adding a new page
  const handleAddNewPage = () => {
    setEditingPage(null);
    setIsModalOpen(true);
  };

  // Open modal for editing an existing page
  const handleEditPage = (page: PageItem) => {
    setEditingPage(page);
    setIsModalOpen(true);
  };

  // Open modal for confirming deletion
  const handleDeletePage = (page: PageItem) => {
    setDeletingPage(page);
  };

  // Save new or updated page record
  const handleSavePage = (data: PageFormData, id?: string) => {
    if (id) {
      setPages((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                ...data,
              }
            : item
        )
      );
    } else {
      const newPage: PageItem = {
        id: `page-${Date.now()}`,
        ...data,
        createdAt: new Date().toISOString().split("T")[0],
      };
      setPages((prev) => [newPage, ...prev]);
    }
  };

  // Confirm delete handler
  const handleConfirmDelete = (id: string) => {
    setPages((prev) => prev.filter((item) => item.id !== id));
    setDeletingPage(null);
  };

  const handleExport = (format: "PDF" | "Excel") => {
    alert(`Exporting Pages as ${format}...`);
  };

  return (
    <div className="space-y-4">
      {/* Page Header with Breadcrumbs, Export Dropdown, and Add New Page button */}
      <PageHeader
        title="Pages"
        breadcrumb={[{ title: "Content" }, { title: "Pages" }]}
      >
        <div className="flex items-center gap-2">
          {/* Export Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="text-xs h-8 px-3 rounded-sm shadow-xs border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 gap-1.5 bg-white dark:bg-slate-900 font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Download className="w-3.5 h-3.5" />
                Export
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              side="bottom"
              sideOffset={4}
              className="text-xs rounded-xs min-w-[150px] shadow-xs"
            >
              <DropdownMenuItem
                onClick={() => handleExport("PDF")}
                className="gap-2 text-xs py-1.5 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-rose-500" />
                Download as PDF
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleExport("Excel")}
                className="gap-2 text-xs py-1.5 cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-500" />
                Download as Excel
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Add New Page Button */}
          <Button
            size="sm"
            onClick={handleAddNewPage}
            className="text-xs h-8 px-3 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New Page
          </Button>
        </div>
      </PageHeader>

      {/* Pages Data Table */}
      <PagesTableView
        data={pages}
        onEdit={handleEditPage}
        onDelete={handleDeletePage}
      />

      {/* Add / Edit Page Dialog Modal */}
      <PageModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        page={editingPage}
        onSave={handleSavePage}
      />

      {/* Delete Confirmation Modal */}
      <DeletePageModal
        open={Boolean(deletingPage)}
        onOpenChange={(open) => !open && setDeletingPage(null)}
        page={deletingPage}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
