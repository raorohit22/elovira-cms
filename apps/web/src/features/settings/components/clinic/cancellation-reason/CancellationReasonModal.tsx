/**
 * @file CancellationReasonModal.tsx
 * @description Modal dialog for adding or editing cancellation reasons matching cancellation-reason-settings.html.
 *
 * @module features/settings/components/clinic/cancellation-reason/CancellationReasonModal
 */

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { CancellationReasonItem } from "../../../types/settings";

interface CancellationReasonModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (
    data: {
      reason: string;
      isRequired: boolean;
      status: "Active" | "Inactive";
    },
    id?: string
  ) => void;
  item: CancellationReasonItem | null;
}

export const CancellationReasonModal: React.FC<CancellationReasonModalProps> = ({
  isOpen,
  onClose,
  onSave,
  item,
}) => {
  const [reason, setReason] = useState("");
  const [isRequired, setIsRequired] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState("");

  // Populate or reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setReason(item ? item.reason : "");
      setIsRequired(item ? item.isRequired : false);
      setIsActive(item ? item.status === "Active" : true);
      setError("");
    }
  }, [isOpen, item]);

  /** Form submit handler with validation */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError("Cancellation reason is required");
      return;
    }

    onSave(
      {
        reason: reason.trim(),
        isRequired,
        status: isActive ? "Active" : "Inactive",
      },
      item?.id
    );
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={item ? "Edit Cancellation Reason" : "Add Cancellation Reason"}
      className="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Reason Input */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Reason <span className="text-rose-500">*</span>
          </Label>
          <Input
            type="text"
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError("");
            }}
            placeholder="e.g. Personal Emergency"
            className="h-9 text-xs rounded-xs"
            autoFocus
          />
          {error && <p className="text-xs text-rose-500 font-medium">{error}</p>}
        </div>

        {/* Required switch - Edit mode */}
        {item && (
          <div className="flex items-center justify-between pt-1">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Required
            </Label>
            <Switch checked={isRequired} onCheckedChange={setIsRequired} />
          </div>
        )}

        {/* Status switch - Edit mode */}
        {item && (
          <div className="flex items-center justify-between pt-1">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Status
            </Label>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">
                {isActive ? "Active" : "Inactive"}
              </span>
              <Switch checked={isActive} onCheckedChange={setIsActive} />
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="text-xs h-8 px-4 rounded-sm border-slate-200 dark:border-slate-800"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="text-xs h-8 px-4 rounded-sm bg-primary hover:bg-primary-hover text-white font-medium"
          >
            {item ? "Save Changes" : "Add Reason"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
