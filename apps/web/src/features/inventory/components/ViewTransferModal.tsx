/**
 * @file ViewTransferModal.tsx
 * @description Centered Modal dialog for viewing inter-location pharmaceutical stock transfers.
 * Matching #view_transfer in transfers.html.
 *
 * Implements:
 * - Header with Transfer ID and status badge
 * - Visual Logistics Route Banner (Source Location -> Destination)
 * - Complete Transfer Information table/rows:
 *   - Medicine
 *   - Source Location
 *   - Destination Location
 *   - Quantity Transferred
 *   - Transfer Date
 *   - Priority / Urgency
 *   - Operational Status
 * - Transfer Notes card (e.g. "Weekly floor stock transfer.")
 * - Transfer Timeline with audit trail milestones:
 *   - Transfer initiated (date & timestamp)
 *   - Dispatched from source facility
 *   - Awaiting receipt confirmation at destination
 * - "Confirm Receipt" interactive action button
 *
 * @module features/inventory/components/ViewTransferModal
 */

import React from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowRight,
  Building,
  Calendar,
  Package,
  CheckCircle2,
  Truck,
  CheckSquare,
  FileText,
} from "lucide-react";
import type { StockTransfer } from "../types/inventory";

export interface ViewTransferModalProps {
  isOpen: boolean;
  transfer: StockTransfer | null;
  onClose: () => void;
  onConfirmReceipt?: (transfer: StockTransfer) => void;
}

export const ViewTransferModal: React.FC<ViewTransferModalProps> = ({
  isOpen,
  transfer,
  onClose,
  onConfirmReceipt,
}) => {
  if (!transfer) return null;

  let badgeClass =
    "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40";
  if (transfer.status === "Pending") {
    badgeClass =
      "border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40";
  } else if (transfer.status === "In Transit") {
    badgeClass =
      "border-sky-300 dark:border-sky-800 text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/40";
  } else if (transfer.status === "Cancelled") {
    badgeClass =
      "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40";
  }

  const isCompleted = transfer.status === "Completed";

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <span>Transfer Details</span>
          <Badge
            variant="outline"
            className="text-primary border-primary/40 font-mono text-xs rounded-sm"
          >
            {transfer.transferId}
          </Badge>
          <Badge
            variant="outline"
            className={`${badgeClass} text-xs font-medium ml-auto rounded-sm`}
          >
            {transfer.status}
          </Badge>
        </div>
      }
      className="sm:max-w-lg"
      bodyClassName="p-5 max-h-[80vh] overflow-y-auto"
    >
      <div className="space-y-4">
        {/* Logistics Route Banner */}
        <div className="p-3.5 rounded-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
          <div className="text-center flex-1">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block mb-0.5">
              Source Location
            </span>
            <span className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1 justify-center">
              <Building className="w-3.5 h-3.5 text-primary" />
              {transfer.fromLocation}
            </span>
          </div>

          <div className="px-3 shrink-0 flex items-center justify-center">
            <span className="w-7 h-7 rounded-full bg-slate-200/60 dark:bg-slate-800 flex items-center justify-center">
              <ArrowRight className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
            </span>
          </div>

          <div className="text-center flex-1">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block mb-0.5">
              Destination
            </span>
            <span className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1 justify-center">
              <Building className="w-3.5 h-3.5 text-emerald-600" />
              {transfer.toLocation}
            </span>
          </div>
        </div>

        {/* Transfer Information Block */}
        <div className="rounded-sm border border-slate-200 dark:border-slate-800 p-4 space-y-2.5 bg-white dark:bg-slate-900/50 text-xs">
          <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 pb-2 border-b border-slate-100 dark:border-slate-800">
            <Package className="w-3.5 h-3.5 text-primary" />
            Transfer Information
          </span>

          <div className="flex justify-between items-center py-1">
            <span className="text-slate-500 font-medium">Medicine</span>
            <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
              {transfer.medicineName}
            </span>
          </div>

          <div className="flex justify-between items-center py-1 border-t border-slate-100 dark:border-slate-800/60">
            <span className="text-slate-500 font-medium">From Location</span>
            <span className="text-slate-800 dark:text-slate-200 font-medium">
              {transfer.fromLocation}
            </span>
          </div>

          <div className="flex justify-between items-center py-1 border-t border-slate-100 dark:border-slate-800/60">
            <span className="text-slate-500 font-medium">To Destination</span>
            <span className="text-slate-800 dark:text-slate-200 font-medium">
              {transfer.toLocation}
            </span>
          </div>

          <div className="flex justify-between items-center py-1 border-t border-slate-100 dark:border-slate-800/60">
            <span className="text-slate-500 font-medium">Quantity Transferred</span>
            <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">
              {transfer.quantity} Units
            </span>
          </div>

          <div className="flex justify-between items-center py-1 border-t border-slate-100 dark:border-slate-800/60">
            <span className="text-slate-500 font-medium flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              Transfer Date
            </span>
            <span className="text-slate-800 dark:text-slate-200 font-medium">
              {transfer.date}
            </span>
          </div>

          {transfer.priority && (
            <div className="flex justify-between items-center py-1 border-t border-slate-100 dark:border-slate-800/60">
              <span className="text-slate-500 font-medium">Priority</span>
              <Badge variant="outline" className="text-xs">
                {transfer.priority}
              </Badge>
            </div>
          )}

          <div className="flex justify-between items-center py-1 border-t border-slate-100 dark:border-slate-800/60">
            <span className="text-slate-500 font-medium">Status</span>
            <Badge
              variant="outline"
              className={`${badgeClass} text-xs font-medium rounded-sm`}
            >
              {transfer.status}
            </Badge>
          </div>
        </div>

        {/* Transfer Notes Card matching user request */}
        <div className="p-3.5 rounded-sm border border-slate-200 dark:border-slate-800 text-xs bg-slate-50/50 dark:bg-slate-900/40">
          <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 mb-1.5">
            <FileText className="w-3.5 h-3.5 text-primary" />
            Transfer Notes:
          </span>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
            {transfer.notes || "Weekly floor stock transfer."}
          </p>
        </div>

        {/* Transfer Timeline Section matching transfers.html */}
        <div className="rounded-sm border border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-white dark:bg-slate-900/40 text-xs">
          <span className="font-semibold text-slate-700 dark:text-slate-200 block mb-1">
            Transfer Timeline
          </span>

          <div className="space-y-3">
            {/* Step 1: Initiated */}
            <div className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                <CheckCircle2 className="w-3 h-3" />
              </span>
              <div className="flex-1">
                <p className="text-slate-800 dark:text-slate-200 font-medium mb-0">
                  Transfer initiated &middot; {transfer.date}, 09:15 AM
                </p>
                <p className="text-slate-400 text-[11px] mb-0">
                  Requested by Pharmacy Operations
                </p>
              </div>
            </div>

            {/* Step 2: Dispatched */}
            <div className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                <CheckCircle2 className="w-3 h-3" />
              </span>
              <div className="flex-1">
                <p className="text-slate-800 dark:text-slate-200 font-medium mb-0">
                  Dispatched from {transfer.fromLocation} &middot; 09:40 AM
                </p>
                <p className="text-slate-400 text-[11px] mb-0">
                  Dispatched via internal hospital transport
                </p>
              </div>
            </div>

            {/* Step 3: Destination confirmation */}
            <div className="flex items-start gap-2.5">
              <span
                className={`w-5 h-5 rounded-full ${
                  isCompleted
                    ? "bg-emerald-100 dark:bg-emerald-950 text-emerald-600"
                    : "bg-sky-100 dark:bg-sky-950 text-sky-600"
                } flex items-center justify-center shrink-0 mt-0.5`}
              >
                {isCompleted ? (
                  <CheckCircle2 className="w-3 h-3" />
                ) : (
                  <Truck className="w-3 h-3" />
                )}
              </span>
              <div className="flex-1">
                <p className="text-slate-800 dark:text-slate-200 font-medium mb-0">
                  {isCompleted
                    ? `Delivered & confirmed at ${transfer.toLocation}`
                    : `Awaiting receipt confirmation at ${transfer.toLocation}`}
                </p>
                <p className="text-slate-400 text-[11px] mb-0">
                  {isCompleted
                    ? "Stock updated in departmental storage"
                    : "Physical verification pending at destination unit"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Button: Confirm Receipt */}
        <div className="pt-1">
          <Button
            type="button"
            disabled={isCompleted}
            onClick={() => {
              onConfirmReceipt?.(transfer);
              onClose();
            }}
            className={`w-full rounded-sm text-xs font-medium py-2.5 shadow-xs ${
              isCompleted
                ? "bg-emerald-600 text-white opacity-90 cursor-default"
                : "bg-primary hover:bg-primary-hover text-white"
            }`}
          >
            <CheckSquare className="w-4 h-4 mr-2" />
            {isCompleted ? "Receipt Confirmed" : "Confirm Receipt"}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
