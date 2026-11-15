/**
 * @file PatientInvoiceDetailModal.tsx
 * @description Dialog modal displaying itemized invoice breakdown and payment receipt actions.
 *
 * @module features/patient-portal/invoices/components/PatientInvoiceDetailModal
 */

import React from "react";
import { Download, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";

export interface InvoiceRecord {
  id: string;
  dbId: string;
  description: string;
  doctor: string;
  createdDate: string;
  dueDate: string;
  amount: number;
  paidAmount: number;
  balanceAmount: number;
  status: "Paid" | "Pending" | "Overdue";
  items?: Array<{
    id: string;
    description: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }>;
}

interface PatientInvoiceDetailModalProps {
  invoice: InvoiceRecord | null;
  isOpen: boolean;
  onClose: () => void;
  statusBadge: (status: InvoiceRecord["status"]) => React.ReactNode;
  onPayNow: (invoice: InvoiceRecord) => void;
}

export const PatientInvoiceDetailModal: React.FC<PatientInvoiceDetailModalProps> = ({
  invoice,
  isOpen,
  onClose,
  statusBadge,
  onPayNow,
}) => {
  if (!invoice) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md rounded-xs p-6">
        <DialogHeader>
          <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center justify-between">
            <span>Invoice {invoice.id}</span>
            {statusBadge(invoice.status)}
          </DialogTitle>
        </DialogHeader>

        <div className="py-3 text-xs space-y-4">
          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xs border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Service:</span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {invoice.description}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Provider:</span>
              <span className="text-slate-800 dark:text-slate-200">{invoice.doctor}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Created:</span>
              <span className="text-slate-800 dark:text-slate-200">{invoice.createdDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Due Date:</span>
              <span className="text-slate-800 dark:text-slate-200">{invoice.dueDate}</span>
            </div>

            {invoice.items && invoice.items.length > 0 && (
              <div className="pt-2 border-t border-slate-200 dark:border-slate-700 space-y-1">
                <span className="text-slate-400 block font-medium">Itemized Breakdown:</span>
                {invoice.items.map((it) => (
                  <div key={it.id} className="flex justify-between text-[11px]">
                    <span className="text-slate-600 dark:text-slate-400">
                      {it.description} (x{it.quantity})
                    </span>
                    <span className="font-mono text-slate-800 dark:text-slate-200">
                      ${it.totalPrice}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="border-t border-slate-200 dark:border-slate-700 pt-2 flex justify-between font-bold text-sm">
              <span>Total Due:</span>
              <span className="text-primary">${invoice.amount}</span>
            </div>
          </div>
        </div>

        <DialogFooter className="flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={onClose} className="h-8 text-xs rounded-xs">
            Close
          </Button>
          <Button
            size="sm"
            onClick={() => {
              toast.success(`Receipt downloaded for ${invoice.id}`);
              onClose();
            }}
            className="h-8 text-xs rounded-xs bg-slate-800 hover:bg-slate-700 text-white"
          >
            <Download className="w-3.5 h-3.5 mr-1" /> Download Receipt
          </Button>
          {invoice.status !== "Paid" && (
            <Button
              size="sm"
              onClick={() => {
                onClose();
                onPayNow(invoice);
              }}
              className="h-8 text-xs rounded-xs bg-primary hover:bg-primary/95 text-white"
            >
              <CreditCard className="w-3.5 h-3.5 mr-1" /> Pay Now
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
