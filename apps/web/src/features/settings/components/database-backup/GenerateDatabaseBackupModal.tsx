/**
 * @file GenerateDatabaseBackupModal.tsx
 * @description Confirmation dialog for creating database dumps matching #generate modal in database-backup-settings.html.
 *
 * Implements:
 * - Database icon styling with high-contrast indicator
 * - Confirmation description and cancel/confirm buttons
 * - Standardized modal layout adhering to enterprise tokens
 *
 * @module features/settings/components/database-backup/GenerateDatabaseBackupModal
 */

import React from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Database } from "lucide-react";

interface GenerateDatabaseBackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isGenerating?: boolean;
}

export const GenerateDatabaseBackupModal: React.FC<GenerateDatabaseBackupModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  isGenerating = false,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-sm">
      <div className="text-center p-3">
        <div className="w-14 h-14 bg-sky-100 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400 rounded-full flex items-center justify-center mx-auto mb-4">
          <Database className="w-7 h-7" />
        </div>
        <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-1.5">
          Generate Database Backup
        </h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
          Are you sure you want to generate a fresh SQL database snapshot?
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
