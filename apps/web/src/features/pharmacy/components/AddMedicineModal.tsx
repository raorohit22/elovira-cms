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
  const { data: suppliers = [] } = usePharmacySuppliers();
  const { options: dosageMasterOpts } = useDosageFormOptions();
  const [name, setName] = useState("");
  const [category, setCategory] = useState<MedicineCategory>("" as MedicineCategory);
  const resolvedCategory = (category || dosageMasterOpts[0]?.value || "Tablet") as MedicineCategory;
  const categoryOptions = mergeCurrentOption(dosageMasterOpts, resolvedCategory);
  const [manufacturer, setManufacturer] = useState("");
  const [unitPrice, setUnitPrice] = useState<number | string>("");
  const [stock, setStock] = useState<number | string>("");
  const [reorderLevel, setReorderLevel] = useState<number | string>(20);
  const [expiryDate, setExpiryDate] = useState<Date | undefined>(addYears(new Date(), 1));
  const [description, setDescription] = useState("");

  const resetForm = () => {
    setName("");
    setCategory("Tablet");
    setManufacturer("");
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
      category: resolvedCategory,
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
              value={resolvedCategory}
              onValueChange={(val) => setCategory(val as MedicineCategory)}
            >
              <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                <SelectValue placeholder="Select Dosage Form" />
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
              list="add-med-manufacturers"
              placeholder="Manufacturer / Supplier"
              value={manufacturer}
              onChange={(e) => setManufacturer(e.target.value)}
              className="h-9 text-sm rounded-sm"
            />
            <datalist id="add-med-manufacturers">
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

          {/* Opening Stock */}
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Opening Stock <span className="text-rose-500">*</span>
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
