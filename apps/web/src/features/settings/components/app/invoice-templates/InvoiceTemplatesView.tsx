/**
 * @file InvoiceTemplatesView.tsx
 * @description Invoice layout gallery persisted via `/settings/app.invoice_templates`.
 *
 * @module features/settings/components/app/invoice-templates/InvoiceTemplatesView
 */

import React, { useState } from "react";
import { Eye, FileSpreadsheet, Star } from "lucide-react";
import { Card, CardContent, Button, toast } from "@elovira/ui";
import { useTenantSetting } from "@/lib/hooks/use-settings";
import type { InvoiceTemplateItem } from "../../../types/settings";
import { InvoiceTemplateViewModal } from "./InvoiceTemplateViewModal";

export const InvoiceTemplatesView: React.FC = () => {
  const { data: templates, isLoading, save } = useTenantSetting<InvoiceTemplateItem[]>(
    "app.invoice_templates",
    [],
  );
  const [viewingTemplate, setViewingTemplate] = useState<InvoiceTemplateItem | null>(null);

  const handleToggleStar = async (id: string) => {
    const next = templates.map((t) => ({ ...t, isStarred: t.id === id ? !t.isStarred : false }));
    try {
      await save(next);
      toast.success("Default invoice template updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update template selection");
    }
  };

  if (isLoading && templates.length === 0) {
    return <p className="text-xs text-slate-500 py-4">Loading invoice templates...</p>;
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {templates.map((template) => (
          <Card
            key={template.id}
            className="group overflow-hidden rounded-xs border border-slate-200 dark:border-slate-800 shadow-none hover:shadow-sm transition-all"
          >
            <CardContent className="p-2.5">
              <div className="relative aspect-[3/4] bg-slate-50 dark:bg-slate-900 rounded-xs overflow-hidden mb-2.5 border border-slate-100 dark:border-slate-800 flex flex-col justify-between p-4">
                {template.thumbnail ? (
                  <img
                    src={template.thumbnail}
                    alt={template.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-102"
                  />
                ) : (
                  <div className="flex flex-col h-full justify-between text-left pointer-events-none select-none">
                    <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                      <FileSpreadsheet className="w-5 h-5 text-primary" />
                      <span className="text-[10px] font-mono uppercase text-slate-400">{template.id}</span>
                    </div>
                    <div className="space-y-1.5 my-auto">
                      <div className="h-2 w-3/4 rounded-xs bg-slate-200 dark:bg-slate-800" />
                      <div className="h-1.5 w-full rounded-xs bg-slate-100 dark:bg-slate-800/70" />
                      <div className="h-1.5 w-5/6 rounded-xs bg-slate-100 dark:bg-slate-800/70" />
                      <div className="h-1.5 w-2/3 rounded-xs bg-slate-100 dark:bg-slate-800/70" />
                    </div>
                    <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between text-[10px] text-slate-400 font-mono">
                      <span>TAX</span>
                      <span>TOTAL</span>
                    </div>
                  </div>
                )}

                <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Button
                    type="button"
                    size="icon"
                    onClick={() => setViewingTemplate(template)}
                    className="h-8 w-8 rounded-full bg-white text-slate-800 hover:bg-white/90 hover:text-primary shadow-md"
                    aria-label={`Preview ${template.title}`}
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                  {template.title}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => handleToggleStar(template.id)}
                  className={`h-6 w-6 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 ${
                    template.isStarred ? "text-amber-500" : "text-slate-400 hover:text-slate-600"
                  }`}
                  aria-label={template.isStarred ? "Default template" : "Set as default template"}
                >
                  <Star className={`w-3.5 h-3.5 ${template.isStarred ? "fill-amber-500 text-amber-500" : ""}`} />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <InvoiceTemplateViewModal
        isOpen={Boolean(viewingTemplate)}
        onClose={() => setViewingTemplate(null)}
        template={viewingTemplate}
      />
    </div>
  );
};
