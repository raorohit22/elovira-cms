/**
 * @file TransferStockModal.tsx
 * @description Centered Modal dialog for initiating stock transfers between pharmacy locations.
 * Replaces the original drawer offcanvas (#new_transfer) from transfers.html.
 *
 * Implements:
 * - Medicine selector
 * - Origin & Destination facility selectors
 * - Quantity validation
 * - Standardized DatePicker component for Transfer Date
 * - Priority selector (Routine, Urgent, Emergency)
 * - Reason / Notes textarea
 *
 * @module features/inventory/components/TransferStockModal
 */

import React, { useState } from "react";
import { format } from "date-fns";
import {
  Modal,
  Button,
  Input,
  Textarea,
  DatePicker,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Label,
} from "@elovira/ui";
import { usePharmacyInventory } from "@/lib/hooks/use-pharmacy";
import { mergeCurrentOption, usePharmacyStoreOptions } from "@/lib/hooks/use-master-options";
import type { StockLocation, NewTransferFormData } from "../types/inventory";

export interface TransferStockModalProps {
  isOpen: boolean;
  availableMedicines?: string[];
  onClose: () => void;
  onTransfer: (data: NewTransferFormData) => void;
}

export const TransferStockModal: React.FC<TransferStockModalProps> = ({
  isOpen,
  availableMedicines: propMedicines,
  onClose,
  onTransfer,
}) => {
  const { data: inventory = [] } = usePharmacyInventory();
  const { options: storeMasterOpts } = usePharmacyStoreOptions();
  const availableMedicines = propMedicines ?? inventory.map((m) => m.name);
  const [medicineName, setMedicineName] = useState(availableMedicines[0] || "");
  const [fromLocation, setFromLocation] = useState<StockLocation>("" as StockLocation);
  const [toLocation, setToLocation] = useState<StockLocation>("" as StockLocation);
  const resolvedFrom = (fromLocation || storeMasterOpts[0]?.value || "") as StockLocation;
  const resolvedTo = (toLocation || storeMasterOpts[1]?.value || storeMasterOpts[0]?.value || "") as StockLocation;
  const fromOptions = mergeCurrentOption(storeMasterOpts, resolvedFrom);
  const toOptions = mergeCurrentOption(storeMasterOpts, resolvedTo);
  const [quantity, setQuantity] = useState<number | string>("");
  const [transferDate, setTransferDate] = useState<Date | undefined>(new Date());
  const [priority, setPriority] = useState<"Routine" | "Urgent" | "Emergency">("Routine");
  const [notes, setNotes] = useState("");

  const resolvedMedicineName = medicineName || availableMedicines[0] || "";

  const resetForm = () => {
    setMedicineName("");
    setFromLocation("" as StockLocation);
    setToLocation("" as StockLocation);
    setQuantity("");
    setTransferDate(new Date());
    setPriority("Routine");
    setNotes("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qtyNum = Number(quantity);
    if (!qtyNum || qtyNum <= 0) return;
    if (!resolvedFrom || !resolvedTo || resolvedFrom === resolvedTo) return;

    const formattedDate = transferDate
      ? format(transferDate, "dd MMM yyyy")
      : format(new Date(), "dd MMM yyyy");

    onTransfer({
      medicineName: resolvedMedicineName,
      fromLocation: resolvedFrom,
      toLocation: resolvedTo,
      quantity: qtyNum,
      date: formattedDate,
      priority,
      notes: notes.trim(),
    });

    resetForm();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        resetForm();
        onClose();
      }}
      title="New Stock Transfer"
      className="sm:max-w-lg"
      bodyClassName="p-5 max-h-[80vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Medicine */}
        <div>
          <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
            Medicine <span className="text-rose-500">*</span>
          </Label>
          <Select value={resolvedMedicineName} onValueChange={setMedicineName}>
            <SelectTrigger className="w-full h-9 text-sm rounded-sm">
              <SelectValue placeholder="Select Medicine" />
            </SelectTrigger>
            <SelectContent className="z-[1100]">
              {availableMedicines.map((med) => (
                <SelectItem key={med} value={med}>
                  {med}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* From & To Locations */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              From Location <span className="text-rose-500">*</span>
            </Label>
            <Select
              value={resolvedFrom}
              onValueChange={(val) => setFromLocation(val as StockLocation)}
            >
              <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                <SelectValue placeholder="Origin" />
              </SelectTrigger>
              <SelectContent className="z-[1100]">
                {fromOptions.map((loc) => (
                  <SelectItem key={loc.value} value={loc.value}>
                    {loc.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              To Location <span className="text-rose-500">*</span>
            </Label>
            <Select
              value={resolvedTo}
              onValueChange={(val) => setToLocation(val as StockLocation)}
            >
              <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                <SelectValue placeholder="Destination" />
              </SelectTrigger>
              <SelectContent className="z-[1100]">
                {toOptions.map((loc) => (
                  <SelectItem key={loc.value} value={loc.value}>
                    {loc.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Location validation note if same */}
        {resolvedFrom && resolvedFrom === resolvedTo && (
          <p className="text-xs text-rose-500 font-medium">
            Origin and destination locations must be different.
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Quantity */}
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Quantity <span className="text-rose-500">*</span>
            </Label>
            <Input
              required
              type="number"
              min="1"
              placeholder="0"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="h-9 text-sm rounded-sm"
            />
          </div>

          {/* Transfer Date (Using Shadcn DatePicker) */}
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Transfer Date <span className="text-rose-500">*</span>
            </Label>
            <DatePicker
              date={transferDate}
              setDate={setTransferDate}
              placeholder="Pick transfer date"
              className="h-9 text-sm rounded-sm"
            />
          </div>

          {/* Priority */}
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Priority
            </Label>
            <Select
              value={priority}
              onValueChange={(val) =>
                setPriority(val as "Routine" | "Urgent" | "Emergency")
              }
            >
              <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent className="z-[1100]">
                <SelectItem value="Routine">Routine</SelectItem>
                <SelectItem value="Urgent">Urgent</SelectItem>
                <SelectItem value="Emergency">Emergency</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Reason / Notes */}
        <div>
          <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
            Reason / Notes
          </Label>
          <Textarea
            rows={3}
            placeholder="Transfer justification, departmental authorization..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="text-sm rounded-sm resize-none"
          />
        </div>

        {/* Footer Actions */}
        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              resetForm();
              onClose();
            }}
            className="rounded-sm text-xs"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            disabled={fromLocation === toLocation || !Number(quantity)}
            className="rounded-sm bg-primary hover:bg-primary-hover text-white text-xs"
          >
            Initiate Transfer
          </Button>
        </div>
      </form>
    </Modal>
  );
};
