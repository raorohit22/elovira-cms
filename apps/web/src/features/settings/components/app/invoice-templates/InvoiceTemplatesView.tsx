/**
 * @file InvoiceTemplatesView.tsx
 * @description Gallery view of available invoice templates matching invoice-templates-settings.html.
 * Allows previewing templates, selecting defaults with star rating, and visual inspection.
 *
 * @module features/settings/components/app/invoice-templates/InvoiceTemplatesView
 */

import React, { useState } from "react";
import { Eye, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { InvoiceTemplateViewModal } from "./InvoiceTemplateViewModal";
import { INITIAL_INVOICE_TEMPLATES } from "../../../data/mock-settings-data";
import type { InvoiceTemplateItem } from "../../../types/settings";

export const InvoiceTemplatesView: React.FC = () => {
  const [templates, setTemplates] = useState<InvoiceTemplateItem[]>(INITIAL_INVOICE_TEMPLATES);
  const [viewingTemplate, setViewingTemplate] = useState<InvoiceTemplateItem | null>(null);

  /** Toggle favorite / default status of a template */
  const handleToggleStar = (id: string) => {
    setTemplates((prev) =>
      prev.map((t) => (t.id === id ? { ...t, isStarred: !t.isStarred } : t))
    );
  };

  return (
    <div className="space-y-4">
      {/* 4-column responsive grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {templates.map((template) => (
          <Card
            key={template.id}
            className="group overflow-hidden rounded-xs border border-slate-200 dark:border-slate-800 shadow-none hover:shadow-sm transition-all"
          >
            <CardContent className="p-2.5">
              {/* Thumbnail Container with Eye Overlay */}
              <div className="relative aspect-[3/4] bg-slate-100 dark:bg-slate-900 rounded-xs overflow-hidden mb-2.5 border border-slate-100 dark:border-slate-800">
                <img
                  src={template.thumbnail}
                  alt={template.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-102"
                />
                {/* View Overlay Button */}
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

              {/* Template Label and Star Action */}
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                  {template.title}
                </span>
                <button
                  type="button"
                  onClick={() => handleToggleStar(template.id)}
                  className={`p-1 transition-colors rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 ${
                    template.isStarred
                      ? "text-amber-500 fill-amber-500"
                      : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                  }`}
                  aria-label={template.isStarred ? "Remove default template" : "Set as default template"}
                >
                  <Star
                    className={`w-3.5 h-3.5 ${template.isStarred ? "fill-amber-500 text-amber-500" : ""}`}
                  />
                </button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Preview Modal */}
      <InvoiceTemplateViewModal
        isOpen={Boolean(viewingTemplate)}
        onClose={() => setViewingTemplate(null)}
        template={viewingTemplate}
      />
    </div>
  );
};
