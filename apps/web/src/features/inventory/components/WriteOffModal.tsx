/**
 * @file WriteOffModal.tsx
 * @description Centered Modal dialog for disposing of and writing off expired or damaged pharmaceuticals.
 *
 * Implements:
 * - Medicine batch summary with remaining shelf life alert
 * - Quantity validation (capped at available lot count)
 * - Standardized DatePicker component for Write-off Date
 * - Disposal method and regulatory reason selectors
 * - Authorized pharmacist signature/name field
 * - Compliance audit trail notes
 *
 * @module features/inventory/components/WriteOffModal
 */

import React, { useState } from "react";
import { format } from "date-fns";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Trash2 } from "lucide-react";
import type { ExpiryAlertItem } from "../types/inventory";

export interface WriteOffModalProps {
  isOpen: boolean;
  item: ExpiryAlertItem | null;
  onClose: () => void;
  onConfirmWriteOff: (item: ExpiryAlertItem, quantity: number, reason: string) => void;
}

export const WriteOffModal: React.FC<WriteOffModalProps> = ({
  isOpen,
  item,
  onClose,
  onConfirmWriteOff,
}) => {
  const [quantity, setQuantity] = useState<number | string>(item?.quantity || 1);
  const [writeOffDate, setWriteOffDate] = useState<Date | undefined>(new Date());
  const [reason, setReason] = useState("Expired Shelf Life");
  const [method, setMethod] = useState("Hazardous Waste Incineration");
  const [authorizedBy, setAuthorizedBy] = useState("Chief Pharmacist");
  const [notes, setNotes] = useState("");

  if (!item) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(quantity) || 1;
    const formattedDate = writeOffDate
      ? format(writeOffDate, "dd MMM yyyy")
      : format(new Date(), "dd MMM yyyy");

    const fullReason = `${reason} [Method: ${method}, Auth: ${authorizedBy}, Date: ${formattedDate}]${
      notes ? ` - ${notes}` : ""
    }`;

    onConfirmWriteOff(item, qty, fullReason);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <Trash2 className="w-4 h-4 text-rose-500" />
          <span>Write-off Pharmaceutical Stock</span>
        </div>
      }
      className="sm:max-w-md"
      bodyClassName="p-5 max-h-[80vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Item summary banner */}
        <div className="p-3.5 rounded-sm bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 text-xs space-y-1.5">
          <div className="flex justify-between items-center font-medium">
            <span className="text-slate-900 dark:text-slate-100 font-semibold text-sm">
              {item.medicineName}
            </span>
            <Badge variant="outline" className="border-rose-300 text-rose-600 bg-rose-50 dark:bg-rose-950/50">
              {item.batchNumber}
            </Badge>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Location: {item.location}</span>
            <span>Available: {item.quantity} units</span>
          </div>
          <div className="text-rose-600 font-medium">
            Expiry Date: {item.expiryDate} ({item.status})
          </div>
        </div>

        {/* Quantity and Write-off Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Quantity to Write-off <span className="text-rose-500">*</span>
            </label>
            <Input
              required
              type="number"
              min="1"
              max={item.quantity}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="h-9 text-sm rounded-sm"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Write-off Date <span className="text-rose-500">*</span>
            </label>
            <DatePicker
              date={writeOffDate}
              setDate={setWriteOffDate}
              placeholder="Pick disposal date"
              className="h-9 text-sm rounded-sm"
            />
          </div>
        </div>

        {/* Reason and Disposal Method */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Reason <span className="text-rose-500">*</span>
            </label>
            <Select value={reason} onValueChange={setReason}>
              <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="z-[1100]">
                <SelectItem value="Expired Shelf Life">Expired Shelf Life</SelectItem>
                <SelectItem value="Damaged Packaging / Contamination">
                  Damaged Packaging
                </SelectItem>
                <SelectItem value="Temperature Excursion">
                  Temperature Excursion
                </SelectItem>
                <SelectItem value="Manufacturer Recall">Manufacturer Recall</SelectItem>
                <SelectItem value="Dispensing Return / Spoilage">
                  Dispensing Return
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Disposal Method <span className="text-rose-500">*</span>
            </label>
            <Select value={method} onValueChange={setMethod}>
              <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="z-[1100]">
                <SelectItem value="Hazardous Waste Incineration">
                  Incineration
                </SelectItem>
                <SelectItem value="Biohazard Return to Manufacturer">
                  Return to Manufacturer
                </SelectItem>
                <SelectItem value="Chemical Encapsulation">
                  Chemical Encapsulation
                </SelectItem>
                <SelectItem value="Municipal Secure Disposal">
                  Secure Destruction
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Authorized By */}
        <div>
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
            Authorized By / Supervising Pharmacist <span className="text-rose-500">*</span>
          </label>
          <Input
            required
            placeholder="Dr. Emily Watson, PharmD"
            value={authorizedBy}
            onChange={(e) => setAuthorizedBy(e.target.value)}
            className="h-9 text-sm rounded-sm"
          />
        </div>

        {/* Notes */}
        <div>
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
            Audit Trail & Disposal Notes
          </label>
          <Textarea
            rows={2}
            placeholder="Disposal certificate reference, witness signature notes..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="text-sm rounded-sm resize-none"
          />
        </div>

        {/* Actions */}
        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="rounded-sm text-xs"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="rounded-sm bg-rose-600 hover:bg-rose-700 text-white text-xs"
          >
            Confirm Write-off
          </Button>
        </div>
      </form>
    </Modal>
  );
};
