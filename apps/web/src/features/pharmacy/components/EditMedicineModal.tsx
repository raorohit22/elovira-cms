/**
 * @file EditMedicineModal.tsx
 * @description Centered Modal dialog for modifying existing medicine inventory details.
 * Replaces the original drawer offcanvas (#edit_medicine) from medicines.html.
 *
 * Implements:
 * - Controlled form synchronization with active medicine entity
 * - Standardized DatePicker component for Expiry Date
 * - Reactive stock status determination based on current stock levels
 * - Accessible Radix UI elements with elevated z-[1100] layer
 *
 * @module features/pharmacy/components/EditMedicineModal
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
import { usePharmacySuppliers } from "@/lib/hooks/use-pharmacy";
import { mergeCurrentOption, useDosageFormOptions } from "@/lib/hooks/use-master-options";
import type {
  Medicine,
  MedicineCategory,
  MedicineStatus,
} from "../types/medicine";

export interface EditMedicineModalProps {
  isOpen: boolean;
  medicine: Medicine | null;
  onClose: () => void;
  onSave: (updatedMedicine: Medicine) => void;
}

function parseMedicineExpiryDate(dateStr?: string): Date {
  if (dateStr) {
    try {
      const parsed = new Date(dateStr);
      if (!isNaN(parsed.getTime())) return parsed;
    } catch {
      // Fallback below
    }
  }
  return new Date();
}

export const EditMedicineModal: React.FC<EditMedicineModalProps> = ({
  isOpen,
  medicine,
  onClose,
  onSave,
}) => {
  if (!medicine) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Medicine"
      className="sm:max-w-xl"
      bodyClassName="p-6 max-h-[80vh] overflow-y-auto"
    >
      {isOpen ? (
        <EditMedicineForm
          key={medicine.id}
          medicine={medicine}
          onClose={onClose}
          onSave={onSave}
        />
      ) : null}
    </Modal>
  );
};

interface EditMedicineFormProps {
  medicine: Medicine;
  onClose: () => void;
  onSave: (updatedMedicine: Medicine) => void;
}

const EditMedicineForm: React.FC<EditMedicineFormProps> = ({
  medicine,
  onClose,
  onSave,
}) => {
  const { data: suppliers = [] } = usePharmacySuppliers();
  const { options: dosageMasterOpts } = useDosageFormOptions();
  const [name, setName] = useState(medicine.name);
  const [category, setCategory] = useState<MedicineCategory>(medicine.category);
  const categoryOptions = mergeCurrentOption(dosageMasterOpts, category);
  const [manufacturer, setManufacturer] = useState(medicine.manufacturer);
  const [unitPrice, setUnitPrice] = useState<number | string>(medicine.unitPrice);
  const [stock, setStock] = useState<number | string>(medicine.stock);
  const [reorderLevel, setReorderLevel] = useState<number | string>(medicine.reorderLevel || 20);
  const [expiryDate, setExpiryDate] = useState<Date | undefined>(() =>
    parseMedicineExpiryDate(medicine.expiryDate),
  );
  const [description, setDescription] = useState(medicine.description || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const numStock = Number(stock) || 0;
    const numReorder = Number(reorderLevel) || 10;

    let computedStatus: MedicineStatus = "In Stock";
    if (numStock <= 0) {
      computedStatus = "Out of Stock";
    } else if (numStock <= numReorder) {
      computedStatus = "Low Stock";
    }

    const formattedExpiryDate = expiryDate
      ? format(expiryDate, "dd MMM yyyy")
      : medicine.expiryDate || "15 Aug 2026";

    const updated: Medicine = {
      ...medicine,
      name: name.trim(),
      category,
      manufacturer,
      unitPrice: Number(unitPrice) || 0,
      stock: numStock,
      reorderLevel: numReorder,
      expiryDate: formattedExpiryDate,
      description: description.trim(),
      status: computedStatus,
    };

    onSave(updated);
    onClose();
  };

  return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Medicine Name */}
          <div className="md:col-span-2">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Medicine Name <span className="text-rose-500">*</span>
            </Label>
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
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Category <span className="text-rose-500">*</span>
            </Label>
            <Select
              value={category}
              onValueChange={(val) => setCategory(val as MedicineCategory)}
            >
              <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                <SelectValue placeholder="Select Category" />
              </SelectTrigger>
              <SelectContent className="z-[1100]">
                {categoryOptions.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>
                    {cat.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Manufacturer */}
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Manufacturer <span className="text-rose-500">*</span>
            </Label>
            <Input
              required
              list="edit-med-manufacturers"
              placeholder="Manufacturer / Supplier"
              value={manufacturer}
              onChange={(e) => setManufacturer(e.target.value)}
              className="h-9 text-sm rounded-sm"
            />
            <datalist id="edit-med-manufacturers">
              {suppliers.map((s) => (
                <option key={s.id} value={s.name} />
              ))}
            </datalist>
          </div>

          {/* Unit Price */}
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Unit Price ($) <span className="text-rose-500">*</span>
            </Label>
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

          {/* Current Stock */}
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Current Stock <span className="text-rose-500">*</span>
            </Label>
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
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Reorder Level <span className="text-rose-500">*</span>
            </Label>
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
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Expiry Date
            </Label>
            <DatePicker
              date={expiryDate}
              setDate={setExpiryDate}
              placeholder="Pick expiry date"
              className="h-9 text-sm rounded-sm"
            />
          </div>

          {/* Description */}
          <div className="md:col-span-2">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Description / Notes
            </Label>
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
            onClick={onClose}
            className="rounded-sm text-xs font-medium"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            className="rounded-sm bg-primary hover:bg-primary-hover text-white text-xs font-medium"
          >
            Save Changes
          </Button>
        </div>
      </form>
  );
};
