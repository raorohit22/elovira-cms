/**
 * @file CancelRequestModal.tsx
 * @description Centered Dialog modal for confirming cancellation of a delete request matching #cancel_request in delete-account-request.html.
 *
 * Implements:
 * - High-impact warning confirmation with red cancel X icon and decorative background flourishes
 * - Clean Cancel and Destructive "Yes, Cancel" action triggers
 * - Standardized design tokens: rounded-xs dialog box, rounded-sm action buttons, shadow-xs
 *
 * @module features/administration/delete-account-requests/components/CancelRequestModal
 */

import React from "react";
import { X } from "lucide-react";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { DeleteAccountRequestItem } from "../types/delete-request";
import deleteModalBg01 from "@/assets/img/bg/delete-modal-bg-01.png";
import deleteModalBg02 from "@/assets/img/bg/delete-modal-bg-02.png";

export interface CancelRequestModalProps {
  request: DeleteAccountRequestItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (id: string) => void;
}

export const CancelRequestModal: React.FC<CancelRequestModalProps> = ({
  request,
  open,
  onOpenChange,
  onConfirm,
}) => {
  if (!request) return null;

  const handleConfirm = () => {
    onConfirm(request.id);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full sm:max-w-sm p-6 overflow-hidden rounded-xs border border-slate-200 dark:border-slate-800 shadow-xs relative text-center">
        {/* Decorative corner background images */}
        <img
          src={deleteModalBg01}
          alt=""
          className="absolute top-0 left-0 w-24 h-24 object-contain pointer-events-none opacity-40 dark:opacity-20 z-0"
        />
        <img
          src={deleteModalBg02}
          alt=""
          className="absolute bottom-0 right-0 w-24 h-24 object-contain pointer-events-none opacity-40 dark:opacity-20 z-0"
        />

        <div className="relative z-10 flex flex-col items-center">
          {/* Danger Icon Badge */}
          <div className="w-12 h-12 rounded-full bg-rose-500 text-white flex items-center justify-center mb-3 shadow-sm">
            <X className="w-6 h-6 stroke-[2.5]" />
          </div>

          <h5 className="text-base font-bold text-slate-900 dark:text-white mb-1">
            Cancel Confirmation
          </h5>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
            Are you sure want to cancel delete request for{" "}
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              "{request.userName}"
            </span>
            ?
          </p>

          <div className="flex items-center justify-center gap-2 w-full">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="text-xs h-8 px-4 rounded-sm shadow-xs border-slate-200 dark:border-slate-800"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              className="text-xs h-8 px-4 bg-rose-600 hover:bg-rose-700 text-white rounded-sm shadow-xs"
              onClick={handleConfirm}
            >
              Yes, Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
