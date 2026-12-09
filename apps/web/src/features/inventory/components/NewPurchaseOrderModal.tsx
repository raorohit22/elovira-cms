/**
 * @file NewPurchaseOrderModal.tsx
 * @description Centered Modal dialog for issuing new purchase orders to pharmaceutical suppliers.
 * Replaces the original drawer offcanvas (#new_purchase_order) from purchase-orders.html.
 *
 * Implements:
 * - Supplier selector from registered pharmaceutical distributors
 * - Medicine selector with live unit pricing
 * - Quantity & Unit Cost fields with auto-calculated total amount
 * - Standardized DatePicker component for Expected Delivery
 * - Priority selector (Routine, Urgent, Critical)
 * - Notes / Shipping Instructions textarea
 *
 * @module features/inventory/components/NewPurchaseOrderModal
 */

import React, { useEffect, useState } from "react";
import { format, addDays } from "date-fns";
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
} from "@elovira/ui";
import { usePharmacyInventory } from "@/lib/hooks/use-pharmacy";
import type { NewPurchaseOrderFormData } from "../types/inventory";

export interface NewPurchaseOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: NewPurchaseOrderFormData) => void;
  suppliers?: Array<{ id: string; name: string; category?: string }>;
}

export const NewPurchaseOrderModal: React.FC<NewPurchaseOrderModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  suppliers = [],
}) => {
  const { data: inventory = [] } = usePharmacyInventory();
  const [supplier, setSupplier] = useState("");
  const [medicineName, setMedicineName] = useState("");
  const [quantity, setQuantity] = useState<number | string>(100);
  const [unitCost, setUnitCost] = useState<number | string>("");
  const [expectedDate, setExpectedDate] = useState<Date | undefined>(addDays(new Date(), 7));
  const [priority, setPriority] = useState<"Routine" | "Urgent" | "Critical">("Routine");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (isOpen && !supplier && suppliers[0]?.name) {
      setSupplier(suppliers[0].name);
    }
    if (isOpen && !medicineName && inventory[0]?.name) {
      setMedicineName(inventory[0].name);
      setUnitCost(inventory[0].unitPrice);
    }
  }, [isOpen, supplier, suppliers, medicineName, inventory]);

  const handleMedicineChange = (selectedName: string) => {
    setMedicineName(selectedName);
    const found = inventory.find((m) => m.name === selectedName);
    if (found) {
      setUnitCost(found.unitPrice);
    }
  };

  // Calculate total amount
  const computedTotal = (Number(quantity) || 0) * (Number(unitCost) || 0);

  const resetForm = () => {
    setSupplier(suppliers[0]?.name || "");
    setMedicineName(inventory[0]?.name || "");
    setQuantity(100);
    setUnitCost(inventory[0]?.unitPrice ?? "");
    setExpectedDate(addDays(new Date(), 7));
    setPriority("Routine");
    setNotes("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplier || !medicineName) return;

    const formattedExpectedDate = expectedDate
      ? format(expectedDate, "yyyy-MM-dd")
      : format(addDays(new Date(), 7), "yyyy-MM-dd");

    const qty = Number(quantity) || 0;
    const cost = Number(unitCost) || 0;
    const totalAmount = Math.round(qty * cost * 100) / 100;

    onSubmit({
      supplier,
      medicineName,
      quantity: qty,
      unitCost: cost,
      items: `${medicineName} x ${qty}`,
      amount: totalAmount,
      orderDate: format(new Date(), "dd MMM yyyy"),
      expectedDate: formattedExpectedDate,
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
      title="New Purchase Order"
      className="sm:max-w-lg"
      bodyClassName="p-5 max-h-[80vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Supplier */}
        <div>
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
            Supplier <span className="text-rose-500">*</span>
          </label>
          <Select value={supplier} onValueChange={setSupplier}>
            <SelectTrigger className="w-full h-9 text-sm rounded-sm">
              <SelectValue placeholder="Select Supplier" />
            </SelectTrigger>
            <SelectContent className="z-[1100]">
              {suppliers.map((s) => (
                <SelectItem key={s.id} value={s.name}>
                  {s.name} {s.category ? `(${s.category})` : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Medicine Selector */}
        <div>
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
            Medicine <span className="text-rose-500">*</span>
          </label>
          <Select value={medicineName} onValueChange={handleMedicineChange}>
            <SelectTrigger className="w-full h-9 text-sm rounded-sm">
              <SelectValue placeholder="Select Medicine" />
            </SelectTrigger>
            <SelectContent className="z-[1100]">
              {inventory.map((med) => (
                <SelectItem key={med.id} value={med.name}>
                  {med.name} (${Number(med.unitPrice || 0).toFixed(2)})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Quantity and Unit Cost */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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

          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Unit Cost ($) <span className="text-rose-500">*</span>
            </label>
            <Input
              required
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={unitCost}
              onChange={(e) => setUnitCost(e.target.value)}
              className="h-9 text-sm rounded-sm"
            />
          </div>
        </div>

        {/* Calculated Total Display */}
        <div className="p-2.5 rounded-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
          <span className="text-slate-600 dark:text-slate-400 font-medium">
            Calculated Order Total:
          </span>
          <span className="text-base font-bold text-primary">
            ${computedTotal.toFixed(2)}
          </span>
        </div>

        {/* Expected Delivery Date & Priority */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Expected Delivery Date using DatePicker */}
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Expected Delivery <span className="text-rose-500">*</span>
            </label>
            <DatePicker
              date={expectedDate}
              setDate={setExpectedDate}
              placeholder="Pick expected date"
              className="h-9 text-sm rounded-sm"
            />
          </div>

          {/* Priority */}
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Priority
            </label>
            <Select
              value={priority}
              onValueChange={(val) =>
                setPriority(val as "Routine" | "Urgent" | "Critical")
              }
            >
              <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent className="z-[1100]">
                <SelectItem value="Routine">Routine</SelectItem>
                <SelectItem value="Urgent">Urgent</SelectItem>
                <SelectItem value="Critical">Critical</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Shipping Instructions & Notes */}
        <div>
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
            Notes / Shipping Instructions
          </label>
          <Textarea
            rows={3}
            placeholder="Delivery dock, temperature control requirements..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="text-sm rounded-sm resize-none"
          />
        </div>

        {/* Footer */}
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
            className="rounded-sm bg-primary hover:bg-primary-hover text-white text-xs"
          >
            Create Order
          </Button>
        </div>
      </form>
    </Modal>
  );
};
