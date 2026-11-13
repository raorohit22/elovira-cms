/**
 * Universal Destructive Action Confirmation Modal Component
 *
 * Provides a standardized safety modal across all features (Invoices, Payments, Contacts, Tasks):
 * - Rose background circle with `Trash2` warning icon.
 * - Customizable headline title and explanatory description.
 * - Loading spinner support during async deletion mutations.
 * - Keyboard escape dismissal.
 *
 * @module components/common/DeleteConfirmModal
 */

import React from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";

export interface DeleteConfirmModalProps {
  /** Controls modal visibility */
  isOpen: boolean;
  /** Callback when user cancels or closes modal */
  onClose: () => void;
  /** Callback when user confirms delete */
  onConfirm: () => void;
  /** Title of modal dialog */
  title?: string;
  /** Description text */
  description?: string;
  /** Loading state for confirm button */
  isLoading?: boolean;
}

/**
 * DeleteConfirmModal Component
 *
 * Enterprise reusable confirmation dialog for deletions across todos, contacts, invoices, etc.
 * Features centered warning iconography, high contrast delete button, and keyboard dismiss support.
 */
export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Delete Confirmation",
  description = "Are you sure want to delete?",
  isLoading = false,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-sm">
      <div className="text-center p-2">
        <div className="w-14 h-14 bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 rounded-full flex items-center justify-center mx-auto mb-4">
          <Trash2 className="w-7 h-7" />
        </div>
        <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-1.5">
          {title}
        </h4>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
          {description}
        </p>
        <div className="flex items-center justify-center gap-3">
          <Button
            type="button"
            variant="outline"
            className="px-5 h-9 border-slate-200 dark:border-slate-800"
            onClick={onClose}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="button"
            className="px-5 h-9 bg-rose-600 hover:bg-rose-700 text-white"
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? "Deleting..." : "Yes, Delete"}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
