/**
 * @file AddMedicineModal.tsx
 * @description Centered Modal dialog for adding a new medicine to the pharmacy registry.
 * Replaces the original drawer offcanvas (#add_medicine) from medicines.html.
 *
 * Implements:
 * - Enterprise input validation and state reset on cancel/submit
 * - Standardized DatePicker component for Expiry Date
 * - Accessible Radix select components with elevated z-[1100] layer
 * - Proper responsive grid layout with scrollable body
 *
 * @module features/pharmacy/components/AddMedicineModal
 */

import React, { useState } from "react";
import { format, addYears } from "date-fns";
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
import {
  PREDEFINED_CATEGORIES,
  PREDEFINED_MANUFACTURERS,
} from "../data/mock-medicines";
import type { MedicineCategory, MedicineFormData } from "../types/medicine";

export interface AddMedicineModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (formData: MedicineFormData) => void;
}

export const AddMedicineModal: React.FC<AddMedicineModalProps> = ({
  isOpen,
  onClose,
  onAdd,
}) => {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<MedicineCategory>("Tablet");
  const [manufacturer, setManufacturer] = useState(PREDEFINED_MANUFACTURERS[0]);
  const [unitPrice, setUnitPrice] = useState<number | string>("");
  const [stock, setStock] = useState<number | string>("");
  const [reorderLevel, setReorderLevel] = useState<number | string>(20);
  const [expiryDate, setExpiryDate] = useState<Date | undefined>(addYears(new Date(), 1));
  const [description, setDescription] = useState("");

  const resetForm = () => {
    setName("");
    setCategory("Tablet");
    setManufacturer(PREDEFINED_MANUFACTURERS[0]);
    setUnitPrice("");
    setStock("");
    setReorderLevel(20);
    setExpiryDate(addYears(new Date(), 1));
    setDescription("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const formattedExpiryDate = expiryDate
      ? format(expiryDate, "dd MMM yyyy")
      : format(addYears(new Date(), 1), "dd MMM yyyy");

    onAdd({
      name: name.trim(),
      category,
      manufacturer,
      unitPrice: Number(unitPrice) || 0,
      stock: Number(stock) || 0,
      reorderLevel: Number(reorderLevel) || 10,
      expiryDate: formattedExpiryDate,
      description: description.trim(),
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
      title="Add Medicine"
      className="sm:max-w-xl"
      bodyClassName="p-6 max-h-[80vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Medicine Name */}
          <div className="md:col-span-2">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Medicine Name <span className="text-rose-500">*</span>
            </label>
            <Input
              required
              placeholder="e.g. Paracetamol 500mg"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-9 text-sm rounded-sm"
            />
          </div>

          {/* Category */}
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Category <span className="text-rose-500">*</span>
            </label>
            <Select
              value={category}
              onValueChange={(val) => setCategory(val as MedicineCategory)}
            >
              <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                <SelectValue placeholder="Select Category" />
              </SelectTrigger>
              <SelectContent className="z-[1100]">
                {PREDEFINED_CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Manufacturer */}
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Manufacturer <span className="text-rose-500">*</span>
            </label>
            <Select
              value={manufacturer}
              onValueChange={(val) => setManufacturer(val)}
            >
              <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                <SelectValue placeholder="Select Manufacturer" />
              </SelectTrigger>
              <SelectContent className="z-[1100]">
                {PREDEFINED_MANUFACTURERS.map((mfg) => (
                  <SelectItem key={mfg} value={mfg}>
                    {mfg}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Unit Price */}
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Unit Price ($) <span className="text-rose-500">*</span>
            </label>
            <Input
              required
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={unitPrice}
              onChange={(e) => setUnitPrice(e.target.value)}
              className="h-9 text-sm rounded-sm"
            />
          </div>

          {/* Opening Stock */}
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Opening Stock <span className="text-rose-500">*</span>
            </label>
            <Input
              required
              type="number"
              min="0"
              placeholder="0"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className="h-9 text-sm rounded-sm"
            />
          </div>

          {/* Reorder Level */}
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Reorder Level <span className="text-rose-500">*</span>
            </label>
            <Input
              required
              type="number"
              min="0"
              placeholder="10"
              value={reorderLevel}
              onChange={(e) => setReorderLevel(e.target.value)}
              className="h-9 text-sm rounded-sm"
            />
          </div>

          {/* Expiry Date with DatePicker */}
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Expiry Date
            </label>
            <DatePicker
              date={expiryDate}
              setDate={setExpiryDate}
              placeholder="Pick expiry date"
              className="h-9 text-sm rounded-sm"
            />
          </div>

          {/* Description */}
          <div className="md:col-span-2">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Description / Notes
            </label>
            <Textarea
              rows={3}
              placeholder="Indications, dosage recommendations, storage conditions..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="text-sm rounded-sm resize-none"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              resetForm();
              onClose();
            }}
            className="rounded-sm text-xs font-medium"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="rounded-sm bg-primary hover:bg-primary-hover text-white text-xs font-medium"
          >
            Add Medicine
          </Button>
        </div>
      </form>
    </Modal>
  );
};
