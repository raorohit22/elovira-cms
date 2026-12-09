/**
 * @file InvoiceTemplateViewModal.tsx
 * @description Modal dialog for previewing invoice template layout.
 *
 * @module features/settings/components/app/invoice-templates/InvoiceTemplateViewModal
 */

import React from "react";
import { Modal } from "@elovira/ui";
import type { InvoiceTemplateItem } from "../../../types/settings";

interface InvoiceTemplateViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  template: InvoiceTemplateItem | null;
}

export const InvoiceTemplateViewModal: React.FC<InvoiceTemplateViewModalProps> = ({
  isOpen,
  onClose,
  template,
}) => {
  if (!template) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={template.title} className="max-w-3xl">
      <div className="flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800">
        {template.fullImage ? (
          <img
            src={template.fullImage}
            alt={template.title}
            className="w-full h-auto max-h-[75vh] object-contain rounded-xs"
          />
        ) : (
          <div className="w-full max-w-md bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xs p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">{template.title}</h4>
                <p className="text-xs text-slate-500">Elovira Clinical Invoice Template ({template.id})</p>
              </div>
              <span className="text-xs font-mono px-2 py-0.5 rounded-xs bg-primary/10 text-primary">
                {template.isStarred ? "Default Layout" : "Standard"}
              </span>
            </div>
            <div className="space-y-2 text-xs text-slate-500">
              <div className="h-3 w-1/2 bg-slate-100 dark:bg-slate-800 rounded-xs" />
              <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded-xs" />
              <div className="h-3 w-5/6 bg-slate-100 dark:bg-slate-800 rounded-xs" />
              <div className="h-24 w-full border border-dashed border-slate-200 dark:border-slate-800 rounded-xs flex items-center justify-center text-[11px] text-slate-400">
                Clinical Line Items, Tax Rules &amp; Settlement Totals Region
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
