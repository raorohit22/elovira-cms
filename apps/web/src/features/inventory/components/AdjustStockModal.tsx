/**
 * @file AdjustStockModal.tsx
 * @description Centered Modal dialog for inventory stock adjustments matching #adjust_stock in stock-management.html.
 *
 * Implements:
 * - Medicine item selector with preselection support
 * - Location destination selector
 * - Adjustment type (Stock In, Stock Out, Damaged / Expired Write-off)
 * - Standardized DatePicker component for Adjustment Date
 * - Batch lot identifier input
 * - Quantity validation and live resulting stock calculator
 * - Reason / notes input
 *
 * @module features/inventory/components/AdjustStockModal
 */

import React, { useState, useEffect } from "react";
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
import { PREDEFINED_LOCATIONS } from "../data/mock-inventory";
import type {
  StockItem,
  StockLocation,
  AdjustmentType,
  AdjustStockFormData,
} from "../types/inventory";

export interface AdjustStockModalProps {
  isOpen: boolean;
  stockItem?: StockItem | null;
  availableMedicines?: string[];
  onClose: () => void;
  onAdjust: (data: AdjustStockFormData) => void;
}

export const AdjustStockModal: React.FC<AdjustStockModalProps> = ({
  isOpen,
  stockItem,
  availableMedicines = [
    "Paracetamol 500mg",
    "Amoxicillin 250mg",
    "Cough Syrup 100ml",
    "Insulin Vials",
    "Ibuprofen 400mg",
    "Metformin 500mg",
    "Azithromycin 500mg",
    "Hydrocortisone 1% Cream",
  ],
  onClose,
  onAdjust,
}) => {
  const [medicineName, setMedicineName] = useState(
    stockItem?.medicineName || availableMedicines[0]
  );
  const [location, setLocation] = useState<StockLocation>(
    stockItem?.location || PREDEFINED_LOCATIONS[0]
  );
  const [adjustmentType, setAdjustmentType] =
    useState<AdjustmentType>("Stock In");
  const [quantity, setQuantity] = useState<number | string>("");
  const [adjustmentDate, setAdjustmentDate] = useState<Date | undefined>(new Date());
  const [batchNumber, setBatchNumber] = useState("BATCH-2025-01");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (stockItem) {
      setMedicineName(stockItem.medicineName);
      setLocation(stockItem.location);
      if (stockItem.sku) setBatchNumber(stockItem.sku);
    }
  }, [stockItem]);

  const currentAvailable = stockItem?.availableQty ?? 100;
  const numQty = Number(quantity) || 0;
  let resultingStock = currentAvailable;
  if (adjustmentType === "Stock In") {
    resultingStock = currentAvailable + numQty;
  } else {
    resultingStock = Math.max(0, currentAvailable - numQty);
  }

  const resetForm = () => {
    setMedicineName(stockItem?.medicineName || availableMedicines[0]);
    setLocation(stockItem?.location || PREDEFINED_LOCATIONS[0]);
    setAdjustmentType("Stock In");
    setQuantity("");
    setAdjustmentDate(new Date());
    setBatchNumber("BATCH-2025-01");
    setNotes("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qtyNum = Number(quantity);
    if (!qtyNum || qtyNum <= 0) return;

    const formattedDate = adjustmentDate
      ? format(adjustmentDate, "dd MMM yyyy")
      : format(new Date(), "dd MMM yyyy");

    onAdjust({
      medicineName,
      location,
      adjustmentType,
      quantity: qtyNum,
      adjustmentDate: formattedDate,
      batchNumber: batchNumber.trim(),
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
      title="Adjust Stock"
      className="sm:max-w-lg"
      bodyClassName="p-5 max-h-[80vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Medicine */}
        <div>
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
            Medicine <span className="text-rose-500">*</span>
          </label>
          <Select value={medicineName} onValueChange={setMedicineName}>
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

        {/* Location and Adjustment Type */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Location <span className="text-rose-500">*</span>
            </label>
            <Select
              value={location}
              onValueChange={(val) => setLocation(val as StockLocation)}
            >
              <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                <SelectValue placeholder="Select Location" />
              </SelectTrigger>
              <SelectContent className="z-[1100]">
                {PREDEFINED_LOCATIONS.map((loc) => (
                  <SelectItem key={loc} value={loc}>
                    {loc}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Adjustment Type <span className="text-rose-500">*</span>
            </label>
            <Select
              value={adjustmentType}
              onValueChange={(val) => setAdjustmentType(val as AdjustmentType)}
            >
              <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="z-[1100]">
                <SelectItem value="Stock In">Stock In (+)</SelectItem>
                <SelectItem value="Stock Out">Stock Out (-)</SelectItem>
                <SelectItem value="Damaged / Expired Write-off">
                  Damaged / Expired Write-off (-)
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Quantity, Date, and Batch */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Quantity */}
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Quantity <span className="text-rose-500">*</span>
            </label>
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

          {/* Adjustment Date using DatePicker */}
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Adjustment Date <span className="text-rose-500">*</span>
            </label>
            <DatePicker
              date={adjustmentDate}
              setDate={setAdjustmentDate}
              placeholder="Pick date"
              className="h-9 text-sm rounded-sm"
            />
          </div>

          {/* Batch Number */}
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Batch / Lot #
            </label>
            <Input
              placeholder="e.g. #PC2201"
              value={batchNumber}
              onChange={(e) => setBatchNumber(e.target.value)}
              className="h-9 text-sm rounded-sm"
            />
          </div>
        </div>

        {/* Live Calculation Banner */}
        <div className="p-3 rounded-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
          <div>
            <span className="text-slate-500 block text-[11px]">Current Available</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {currentAvailable} units
            </span>
          </div>
          <span className="text-slate-400 font-bold">→</span>
          <div>
            <span className="text-slate-500 block text-[11px]">Resulting Available</span>
            <span className="font-bold text-sm text-primary">
              {resultingStock} units
            </span>
          </div>
        </div>

        {/* Reason / Notes */}
        <div>
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
            Reason / Notes
          </label>
          <Textarea
            rows={3}
            placeholder="Audit discrepancy, delivery replenishment, damaged package..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="text-sm rounded-sm resize-none"
          />
        </div>

        {/* Footer actions */}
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
            disabled={!Number(quantity)}
            className="rounded-sm bg-primary hover:bg-primary-hover text-white text-xs"
          >
            Save Adjustment
          </Button>
        </div>
      </form>
    </Modal>
  );
};
