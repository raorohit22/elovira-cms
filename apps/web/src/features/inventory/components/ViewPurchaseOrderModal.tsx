/**
 * @file ViewPurchaseOrderModal.tsx
 * @description Centered Modal dialog for reviewing purchase order details, item breakdown, and delivery milestones.
 * Matching #view_purchase_order in purchase-orders.html.
 *
 * @module features/inventory/components/ViewPurchaseOrderModal
 */

import React from "react";
import { Modal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import { FileText, Calendar, DollarSign, Building, CheckCircle2, Truck } from "lucide-react";
import type { PurchaseOrder } from "../types/inventory";

export interface ViewPurchaseOrderModalProps {
  isOpen: boolean;
  order: PurchaseOrder | null;
  onClose: () => void;
}

export const ViewPurchaseOrderModal: React.FC<ViewPurchaseOrderModalProps> = ({
  isOpen,
  order,
  onClose,
}) => {
  if (!order) return null;

  let badgeClass =
    "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40";
  if (order.status === "Pending Approval") {
    badgeClass =
      "border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40";
  } else if (order.status === "In Transit") {
    badgeClass =
      "border-sky-300 dark:border-sky-800 text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/40";
  } else if (order.status === "Cancelled") {
    badgeClass =
      "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40";
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <span>Purchase Order</span>
          <Badge variant="outline" className="text-primary border-primary/40 font-mono text-xs">
            {order.orderId}
          </Badge>
          <Badge variant="outline" className={`${badgeClass} text-xs font-medium ml-auto`}>
            {order.status}
          </Badge>
        </div>
      }
      className="sm:max-w-md"
      bodyClassName="p-5 max-h-[80vh] overflow-y-auto"
    >
      <div className="space-y-4">
        {/* Order Information Section */}
        <div className="rounded-sm border border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-slate-50/50 dark:bg-slate-900/50 text-xs">
          <div className="flex justify-between items-center">
            <span className="text-slate-500 font-medium flex items-center gap-1.5">
              <Building className="w-3.5 h-3.5 text-slate-400" />
              Supplier
            </span>
            <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
              {order.supplier}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-slate-500 font-medium flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              Order Date
            </span>
            <span className="text-slate-700 dark:text-slate-300 font-medium">
              {order.orderDate}
            </span>
          </div>

          {order.expectedDate && (
            <div className="flex justify-between items-center">
              <span className="text-slate-500 font-medium flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Expected Delivery
              </span>
              <span className="text-slate-700 dark:text-slate-300 font-medium">
                {order.expectedDate}
              </span>
            </div>
          )}

          {order.priority && (
            <div className="flex justify-between items-center">
              <span className="text-slate-500 font-medium">Priority</span>
              <Badge variant="outline" className="text-xs">
                {order.priority}
              </Badge>
            </div>
          )}

          <div className="flex justify-between items-center pt-2 border-t border-slate-200/80 dark:border-slate-800">
            <span className="text-slate-500 font-medium flex items-center gap-1.5">
              <DollarSign className="w-3.5 h-3.5 text-slate-400" />
              Total Amount
            </span>
            <span className="text-base font-bold text-slate-900 dark:text-slate-100">
              ${order.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>

        {/* Itemized summary */}
        <div className="rounded-sm border border-slate-200 dark:border-slate-800 p-4 space-y-2 bg-white dark:bg-slate-900/40 text-xs">
          <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 mb-1">
            <FileText className="w-3.5 h-3.5 text-primary" />
            Items Ordered
          </span>
          <div className="p-3 rounded-sm bg-slate-50 dark:bg-slate-800/80 font-mono text-slate-800 dark:text-slate-200 leading-relaxed border border-slate-200 dark:border-slate-700 flex justify-between items-center">
            <span>{order.items}</span>
            <span className="font-bold font-sans text-slate-900 dark:text-slate-100">
              ${order.amount.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Order Timeline matching purchase-orders.html */}
        <div className="rounded-sm border border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-white dark:bg-slate-900/40 text-xs">
          <span className="font-semibold text-slate-700 dark:text-slate-200 block mb-1">
            Order Timeline
          </span>
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-3 h-3" />
              </span>
              <div className="flex-1 flex justify-between items-center">
                <span className="text-slate-700 dark:text-slate-300">Order placed</span>
                <span className="text-slate-400 text-[11px]">{order.orderDate}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-3 h-3" />
              </span>
              <div className="flex-1 flex justify-between items-center">
                <span className="text-slate-700 dark:text-slate-300">Order approved</span>
                <span className="text-slate-400 text-[11px]">{order.orderDate}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-sky-100 dark:bg-sky-950 text-sky-600 flex items-center justify-center shrink-0">
                <Truck className="w-3 h-3" />
              </span>
              <div className="flex-1 flex justify-between items-center">
                <span className="text-slate-700 dark:text-slate-300">
                  {order.status === "Delivered" ? "Delivered & verified" : "Shipped, awaiting delivery"}
                </span>
                <span className="text-slate-400 text-[11px]">{order.expectedDate || "Pending"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Notes */}
        {order.notes && (
          <div className="p-3 rounded-sm border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 bg-slate-50/30">
            <span className="font-medium text-slate-700 dark:text-slate-200 block mb-1">
              Fulfillment Instructions:
            </span>
            {order.notes}
          </div>
        )}
      </div>
    </Modal>
  );
};
