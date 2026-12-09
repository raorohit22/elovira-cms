/**
 * @file index.tsx
 * @description Content - Pages route wired cleanly to `/clinic/cms/pages`.
 * @module routes/pages/index
 */

import { useState } from "react";
import { Download, ChevronDown, FileSpreadsheet, FileText, Plus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@elovira/ui";
import { PagesTableView } from "@/features/content/pages/components/PagesTableView";
import { PageModal } from "@/features/content/pages/components/PageModal";
import { DeletePageModal } from "@/features/content/pages/components/DeletePageModal";
import type { PageFormData, PageItem } from "@/features/content/pages/types/page";
import { useCmsPages } from "@/lib/hooks/use-cms-support";

export default function PagesPage() {
  const { query, create, update, remove } = useCmsPages();
  const pages = query.data ?? [];

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPage, setEditingPage] = useState<PageItem | null>(null);
  const [deletingPage, setDeletingPage] = useState<PageItem | null>(null);

  const handleSavePage = async (data: PageFormData, id?: string) => {
    try {
      if (id) {
        await update.mutateAsync({ id, ...data });
        toast.success("Page updated");
      } else {
        await create.mutateAsync({ ...data });
        toast.success("Page published");
      }
    } catch {
      toast.error("Failed to save page");
    }
  };

  const handleConfirmDelete = async (id: string) => {
    try {
      await remove.mutateAsync(id);
      toast.success("Page removed");
      setDeletingPage(null);
    } catch {
      toast.error("Failed to delete page");
    }
  };

  const handleExport = (fmt: "CSV" | "JSON") => {
    const content =
      fmt === "JSON"
        ? JSON.stringify(pages, null, 2)
        : ["Title,Slug,Language,Location,Status,Created At", ...pages.map((p) => `"${p.title}","${p.slug}","${p.language}","${p.location}","${p.status}","${p.createdAt}"`)].join("\n");
    const blob = new Blob([content], { type: fmt === "JSON" ? "application/json" : "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cms-pages.${fmt.toLowerCase()}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Pages" breadcrumb={[{ title: "Content" }, { title: "Pages" }]}>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="text-xs h-8 px-3 rounded-sm shadow-xs border-slate-200 dark:border-slate-800 gap-1.5">
                <Download className="w-3.5 h-3.5" /> Export <ChevronDown className="w-3 h-3 text-slate-400" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" side="bottom" sideOffset={4} className="text-xs rounded-xs min-w-[150px] shadow-xs">
              <DropdownMenuItem onClick={() => handleExport("CSV")} className="gap-2 text-xs py-1.5 cursor-pointer">
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-500" /> Download as CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("JSON")} className="gap-2 text-xs py-1.5 cursor-pointer">
                <FileText className="w-3.5 h-3.5 text-primary" /> Download as JSON
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            size="sm"
            onClick={() => {
              setEditingPage(null);
              setIsModalOpen(true);
            }}
            className="text-xs h-8 px-3 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add New Page
          </Button>
        </div>
      </PageHeader>

      <PagesTableView
        data={pages}
        onEdit={(page) => {
          setEditingPage(page);
          setIsModalOpen(true);
        }}
        onDelete={setDeletingPage}
      />

      <PageModal open={isModalOpen} onOpenChange={setIsModalOpen} page={editingPage} onSave={handleSavePage} />

      <DeletePageModal
        open={Boolean(deletingPage)}
        onOpenChange={(open) => !open && setDeletingPage(null)}
        page={deletingPage}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
