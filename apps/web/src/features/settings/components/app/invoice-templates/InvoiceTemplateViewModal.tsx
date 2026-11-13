/**
 * @file InvoiceTemplateViewModal.tsx
 * @description Modal dialog for previewing high-resolution invoice template matching invoice-templates-settings.html.
 *
 * @module features/settings/components/app/invoice-templates/InvoiceTemplateViewModal
 */

import React from "react";
import { Modal } from "@/components/ui/modal";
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
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={template.title}
      className="max-w-3xl"
    >
      <div className="flex items-center justify-center p-2 bg-slate-50 dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800">
        <img
          src={template.fullImage}
          alt={template.title}
          className="w-full h-auto max-h-[75vh] object-contain rounded-xs"
        />
      </div>
    </Modal>
  );
};
