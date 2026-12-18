/**
 * Universal Destructive Action Confirmation Modal Component
 *
 * Standardized deletion confirmation modal composing `@elovira/ui` `Modal` & `Button`
 * with semantic surface and destructive design tokens.
 *
 * @module components/common/DeleteConfirmModal
 */

import React from "react";
import { ConfirmDialog } from "@elovira/ui";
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
 * Confirmation dialog for destructive actions composed on `@elovira/ui` `ConfirmDialog`.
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
    <ConfirmDialog
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      title={title}
      description={description}
      confirmLabel="Yes, Delete"
      loadingLabel="Deleting..."
      cancelLabel="Cancel"
      variant="destructive"
      icon={<Trash2 className="h-7 w-7" />}
      isLoading={isLoading}
    />
  );
};
