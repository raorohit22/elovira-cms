/**
 * @file GenerateBackupModal.tsx
 * @description Confirmation dialog for creating system backups matching #generate modal in system-backup-settings.html.
 *
 * Implements:
 * - Informative visual iconography (Folder/Archive icon)
 * - Clear confirmation copy and action buttons
 * - Follows enterprise token standards (rounded-xs dialog, rounded-sm buttons)
 *
 * @module features/settings/components/system-backup/GenerateBackupModal
 */

import React from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { FolderArchive } from "lucide-react";

interface GenerateBackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isGenerating?: boolean;
}

export const GenerateBackupModal: React.FC<GenerateBackupModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  isGenerating = false,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-sm">
      <div className="text-center p-3">
        <div className="w-14 h-14 bg-sky-100 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400 rounded-full flex items-center justify-center mx-auto mb-4">
          <FolderArchive className="w-7 h-7" />
        </div>
        <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-1.5">
          Generate Backup
        </h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
          Are you sure you want to generate a full system backup snapshot?
        </p>
        <div className="flex items-center justify-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isGenerating}
            className="text-xs h-8 px-4 rounded-sm border-slate-200 dark:border-slate-800"
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={onConfirm}
            disabled={isGenerating}
            className="text-xs h-8 px-4 rounded-sm bg-primary hover:bg-primary-hover text-white font-medium"
          >
            {isGenerating ? "Generating..." : "Generate Backup"}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
