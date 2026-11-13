/**
 * Note Deletion Confirmation Modal Dialog
 *
 * Provides a safety modal confirming destructive note deletion:
 * - Prominent warning iconography and explanatory prompt.
 * - Cancel and "Yes, Delete" actions.
 * - Prevents inadvertent loss of clinical notes.
 *
 * @module features/notes/components/DeleteNoteDialog
 */

import React from "react";
import { Trash2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";

export interface DeleteNoteDialogProps {
  /** Controls modal visibility */
  isOpen: boolean;
  /** Callback when user cancels or closes modal */
  onClose: (open: boolean) => void;
  /** Callback when user confirms delete */
  onConfirm: () => void;
}

/**
 * DeleteNoteDialog Component
 *
 * Confirmation modal matching the shared DeleteConfirmModal design pattern.
 * Uses the Modal component for consistency with Contacts, Todo, and Payments.
 */
export const DeleteNoteDialog: React.FC<DeleteNoteDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-sm">
      <div className="text-center p-2">
        {/* Warning Icon */}
        <div className="w-14 h-14 bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 rounded-full flex items-center justify-center mx-auto mb-4">
          <Trash2 className="w-7 h-7" />
        </div>

        <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-1.5">
          Delete Confirmation
        </h4>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
          Are you sure want to delete this note? This action cannot be undone.
        </p>

        {/* Action Buttons — matches DeleteConfirmModal */}
        <div className="flex items-center justify-center gap-3">
          <Button
            type="button"
            variant="outline"
            className="px-5 h-9 border-slate-200 dark:border-slate-800"
            onClick={() => onClose(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            className="px-5 h-9 bg-rose-600 hover:bg-rose-700 text-white"
            onClick={() => {
              onConfirm();
              onClose(false);
            }}
          >
            Yes, Delete
          </Button>
        </div>
      </div>
    </Modal>
  );
};
