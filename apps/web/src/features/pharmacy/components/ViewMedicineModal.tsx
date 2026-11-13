/**
 * @file ViewMedicineModal.tsx
 * @description Centered Modal dialog for inspecting comprehensive medicine details,
 * inventory stock metrics, and batch lot allocations.
 * Replaces the original drawer offcanvas (#view_medicine) from medicines.html.
 *
 * Implements:
 * - Enterprise layout with stock health indicators
 * - Stock batches audit trail breakdown
 * - "Create Purchase Order" quick action
 *
 * @module features/pharmacy/components/ViewMedicineModal
 */

import React from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Edit, Package, Layers } from "lucide-react";
import type { Medicine } from "../types/medicine";

export interface ViewMedicineModalProps {
  isOpen: boolean;
  medicine: Medicine | null;
  onClose: () => void;
  onEdit?: (medicine: Medicine) => void;
  onCreatePurchaseOrder?: (medicine: Medicine) => void;
}

export const ViewMedicineModal: React.FC<ViewMedicineModalProps> = ({
  isOpen,
  medicine,
  onClose,
  onEdit,
  onCreatePurchaseOrder,
}) => {
  if (!medicine) return null;

  let statusBadgeClass =
    "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40";
  if (medicine.status === "Low Stock") {
    statusBadgeClass =
      "border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40";
  } else if (medicine.status === "Out of Stock") {
    statusBadgeClass =
      "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40";
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <span>Medicine Details</span>
          <Badge
            variant="outline"
            className="text-primary border-primary/40 font-mono text-xs rounded-sm"
          >
            {medicine.sku}
          </Badge>
        </div>
      }
      className="sm:max-w-lg"
      bodyClassName="p-5 max-h-[80vh] overflow-y-auto"
    >
      <div className="space-y-4">
        {/* Section 1: Medicine Information */}
        <div className="rounded-sm border border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200/80 dark:border-slate-800">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5" />
              Medicine Information
            </span>
            {onEdit && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  onClose();
                  onEdit(medicine);
                }}
                className="h-7 px-2 text-xs text-primary hover:text-primary-hover"
              >
                <Edit className="w-3 h-3 mr-1" />
                Edit
              </Button>
            )}
          </div>

          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between items-center">
              <span className="text-slate-500 font-medium">Name</span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {medicine.name}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-500 font-medium">Category</span>
              <span className="text-slate-700 dark:text-slate-300 font-medium">
                {medicine.category}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-500 font-medium">Manufacturer</span>
              <span className="text-slate-700 dark:text-slate-300 font-medium">
                {medicine.manufacturer}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-500 font-medium">Unit Price</span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                ${medicine.unitPrice.toFixed(2)}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-500 font-medium">Available Stock</span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {medicine.stock} Units
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-500 font-medium">Status</span>
              <Badge
                variant="outline"
                className={`${statusBadgeClass} text-xs font-medium px-2 py-0.5 rounded-sm`}
              >
                {medicine.status}
              </Badge>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-500 font-medium">Reorder Level</span>
              <span className="text-slate-700 dark:text-slate-300">
                {medicine.reorderLevel} Units
              </span>
            </div>

            {medicine.expiryDate && (
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Expiry Date</span>
                <span className="text-slate-700 dark:text-slate-300 font-mono text-xs">
                  {medicine.expiryDate}
                </span>
              </div>
            )}

            {medicine.description && (
              <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800">
                <span className="text-xs text-slate-500 block mb-1 font-medium">
                  Description / Notes
                </span>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {medicine.description}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Section 2: Stock Batches */}
        <div className="rounded-sm border border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-slate-50/50 dark:bg-slate-900/50">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 pb-2 border-b border-slate-200/80 dark:border-slate-800">
            <Layers className="w-3.5 h-3.5" />
            Stock Batches
          </span>

          {medicine.batches && medicine.batches.length > 0 ? (
            <div className="space-y-2.5">
              {medicine.batches.map((batch) => {
                let batchStatusClass =
                  "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40";
                if (batch.status === "Expiring Soon") {
                  batchStatusClass =
                    "border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40";
                } else if (batch.status === "Expired") {
                  batchStatusClass =
                    "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40";
                }

                return (
                  <div
                    key={batch.id}
                    className="flex items-center justify-between p-2.5 rounded-sm bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700"
                  >
                    <div>
                      <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {batch.batchNumber}
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        Qty: {batch.quantity} &middot; Expires {batch.expiryDate}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className={`${batchStatusClass} text-[11px] font-medium px-2 py-0.5 rounded-sm`}
                    >
                      {batch.status}
                    </Badge>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-slate-500 italic py-2">
              No active stock batches found for this medicine lot.
            </p>
          )}
        </div>

        {/* Action Button: Create Purchase Order */}
        <div className="pt-2">
          <Button
            type="button"
            onClick={() => {
              onCreatePurchaseOrder?.(medicine);
              onClose();
            }}
            className="w-full rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium py-2.5"
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            Create Purchase Order
          </Button>
        </div>
      </div>
    </Modal>
  );
};
