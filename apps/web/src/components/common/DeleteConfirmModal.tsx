/**
 * Universal Destructive Action Confirmation Modal Component
 *
 * Standardized deletion confirmation modal composing `@elovira/ui` `Modal` & `Button`
 * with semantic surface and destructive design tokens.
 *
 * @module components/common/DeleteConfirmModal
 */

import React from "react";
import { Button, Modal } from "@elovira/ui";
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
 * Confirmation dialog for destructive actions with accessible Radix focus management.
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
      <div className="p-2 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-danger-subtle text-danger">
          <Trash2 className="h-7 w-7" />
        </div>
        <h4 className="mb-1.5 text-lg font-bold text-foreground">{title}</h4>
        <p className="mb-6 text-sm text-muted-foreground">{description}</p>
        <div className="flex items-center justify-center gap-3">
          <Button
            type="button"
            variant="outline"
            className="h-9 px-5"
            onClick={onClose}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            className="h-9 px-5"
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
