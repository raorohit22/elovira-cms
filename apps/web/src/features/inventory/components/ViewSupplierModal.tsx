/**
 * @file ViewSupplierModal.tsx
 * @description Centered Modal dialog for inspecting supplier profile, logistics performance, and contact credentials.
 * Matching #view_supplier in suppliers.html.
 *
 * @module features/inventory/components/ViewSupplierModal
 */

import React from "react";
import { Modal, Button, Badge } from "@elovira/ui";
import {
  Phone,
  Mail,
  MapPin,
  ShoppingCart,
  Truck,
  CheckCircle2,
  User,
  Calendar,
  FileText,
} from "lucide-react";
import type { Supplier } from "../types/inventory";
import { formatCategoryLabel, formatStatusText } from "@/lib/display-labels";

export interface ViewSupplierModalProps {
  isOpen: boolean;
  supplier: Supplier | null;
  onClose: () => void;
  onCreatePO?: (supplier: Supplier) => void;
}

export const ViewSupplierModal: React.FC<ViewSupplierModalProps> = ({
  isOpen,
  supplier,
  onClose,
  onCreatePO,
}) => {
  if (!supplier) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <span>Supplier Details</span>
          <Badge
            variant="outline"
            className={
              supplier.status === "Active"
                ? "border-emerald-300 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40"
                : "border-slate-300 text-slate-500"
            }
          >
            {formatStatusText(supplier.status)}
          </Badge>
        </div>
      }
      className="sm:max-w-lg"
      bodyClassName="p-5 max-h-[80vh] overflow-y-auto"
    >
      <div className="space-y-4">
        {/* Header Profile Box */}
        <div className="flex items-center gap-3 p-3.5 rounded-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <span className="w-11 h-11 rounded-sm bg-primary/10 text-primary flex items-center justify-center shrink-0 border border-primary/20">
            <Truck className="w-5 h-5" />
          </span>
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-base">
              {supplier.name}
            </h3>
            <p className="text-xs text-slate-500">{formatCategoryLabel(supplier.category)}</p>
          </div>
        </div>

        {/* Contact info */}
        <div className="rounded-sm border border-slate-200 dark:border-slate-800 p-4 space-y-2.5 text-xs bg-white dark:bg-slate-900/50">
          <span className="font-semibold text-slate-700 dark:text-slate-200 block mb-1">
            Contact Information
          </span>
          {supplier.contactPerson && (
            <div className="flex items-center text-slate-600 dark:text-slate-300">
              <User className="w-4 h-4 mr-2.5 text-slate-400" />
              <span>Contact Person: <strong className="text-slate-800 dark:text-slate-200">{supplier.contactPerson}</strong></span>
            </div>
          )}
          <div className="flex items-center text-slate-600 dark:text-slate-300">
            <Phone className="w-4 h-4 mr-2.5 text-slate-400" />
            <span className="font-mono">{supplier.phone}</span>
          </div>
          <div className="flex items-center text-slate-600 dark:text-slate-300">
            <Mail className="w-4 h-4 mr-2.5 text-slate-400" />
            <span>{supplier.email}</span>
          </div>
          <div className="flex items-center text-slate-600 dark:text-slate-300">
            <MapPin className="w-4 h-4 mr-2.5 text-slate-400" />
            <span>
              {supplier.address ? `${supplier.address}, ` : ""}
              {supplier.city}, {supplier.country}
            </span>
          </div>
          {supplier.contractDate && (
            <div className="flex items-center text-slate-600 dark:text-slate-300">
              <Calendar className="w-4 h-4 mr-2.5 text-slate-400" />
              <span>Agreement Date: {supplier.contractDate}</span>
            </div>
          )}
        </div>

        {/* Performance Metrics */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-sm border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-center">
            <span className="text-xs text-slate-500 block mb-1">Orders This Month</span>
            <span className="text-xl font-bold text-slate-900 dark:text-slate-100">
              {supplier.ordersThisMonth}
            </span>
          </div>
          <div className="p-3 rounded-sm border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-center">
            <span className="text-xs text-slate-500 block mb-1">On-Time Fulfillment</span>
            <span className="text-xl font-bold text-emerald-600 flex items-center justify-center gap-1">
              <CheckCircle2 className="w-4 h-4" />
              {supplier.onTimeRate}%
            </span>
          </div>
        </div>

        {/* Recent Purchase Orders matching suppliers.html lines 1625-1641 */}
        <div className="rounded-sm border border-slate-200 dark:border-slate-800 p-4 space-y-2.5 text-xs bg-white dark:bg-slate-900/40">
          <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 mb-1">
            <FileText className="w-3.5 h-3.5 text-primary" />
            Recent Purchase Orders
          </span>
          <div className="space-y-2">
            <div className="p-2.5 rounded-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div>
                <span className="font-mono font-semibold text-primary block">#PO-3401</span>
                <span className="text-[11px] text-slate-500">27 May 2025 · $1,240.00</span>
              </div>
              <Badge variant="outline" className="text-[11px] border-emerald-300 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40">
                Delivered
              </Badge>
            </div>
            <div className="p-2.5 rounded-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div>
                <span className="font-mono font-semibold text-primary block">#PO-3390</span>
                <span className="text-[11px] text-slate-500">18 May 2025 · $860.00</span>
              </div>
              <Badge variant="outline" className="text-[11px] border-emerald-300 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40">
                Delivered
              </Badge>
            </div>
          </div>
        </div>

        {/* Notes */}
        {supplier.notes && (
          <div className="p-3 rounded-sm border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50/30 dark:bg-slate-900/30">
            <span className="font-medium text-slate-700 dark:text-slate-200 block mb-1">
              Account Terms & Notes:
            </span>
            {supplier.notes}
          </div>
        )}

        {/* Quick Action */}
        <div className="pt-2">
          <Button
            type="button"
            onClick={() => {
              onCreatePO?.(supplier);
              onClose();
            }}
            className="w-full rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium py-2.5"
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            Generate Purchase Order
          </Button>
        </div>
      </div>
    </Modal>
  );
};
