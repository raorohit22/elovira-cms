/**
 * Payment Creation & Editing Modal Dialog Component
 *
 * Implements a controlled modal dialog supporting:
 * - Invoice ID association input.
 * - Patient payer and attending physician text inputs.
 * - Payment date selector and received amount.
 * - Payment instrument method select (Cash, Cheque, Credit Card).
 * - Settlement status select (Paid, Partially Paid, Unpaid).
 * - Narrative notes textarea.
 *
 * @module features/payments/components/PaymentModal
 */

import React from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { PaymentFormData } from "../types/payment";

export interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  isEdit?: boolean;
  formData: PaymentFormData & { otherInfo?: string };
  setFormData: React.Dispatch<
    React.SetStateAction<PaymentFormData & { otherInfo?: string }>
  >;
  onSubmit: (e: React.FormEvent) => void;
}

/**
 * PaymentModal Component
 *
 * Reusable modal dialog for creating and modifying payments.
 */
export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  isEdit,
  formData,
  setFormData,
  onSubmit,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? "Edit Payment" : "New Payment"}
      className="sm:max-w-3xl"
    >
      <form onSubmit={onSubmit} className="bg-white dark:bg-slate-900 h-full">
        <div className="p-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
            {/* Invoice ID */}
            <div>
              <label className="text-sm font-normal text-slate-700 dark:text-slate-300 mb-2 block">
                Invoice ID <span className="text-red-500">*</span>
              </label>
              <Input
                value={formData.invoiceId}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, invoiceId: e.target.value }))
                }
                className="border-slate-200 dark:border-slate-700 h-10 rounded-md shadow-xs w-full"
                required
              />
            </div>

            {/* Paid Date */}
            <div>
              <label className="text-sm font-normal text-slate-700 dark:text-slate-300 mb-2 block">
                Paid Date <span className="text-red-500">*</span>
              </label>
              <Input
                type="date"
                value={formData.paidDate}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, paidDate: e.target.value }))
                }
                className="border-slate-200 dark:border-slate-700 h-10 rounded-md shadow-xs w-full"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
            {/* Patient Name */}
            <div>
              <label className="text-sm font-normal text-slate-700 dark:text-slate-300 mb-2 block">
                Patient Name <span className="text-red-500">*</span>
              </label>
              <Select
                value={formData.patient}
                onValueChange={(val) =>
                  setFormData((prev) => ({ ...prev, patient: val }))
                }
              >
                <SelectTrigger className="border-slate-200 dark:border-slate-700 h-10 rounded-md shadow-xs w-full">
                  <SelectValue placeholder="Select patient" />
                </SelectTrigger>
                <SelectContent className="z-[1100]">
                  <SelectItem value="alberto">Alberto Ripley</SelectItem>
                  <SelectItem value="susan">Susan Babin</SelectItem>
                  <SelectItem value="martin">Martin Lisa</SelectItem>
                  <SelectItem value="james">James Adair</SelectItem>
                  <SelectItem value="emily">Emily Johnson</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Doctor Name */}
            <div>
              <label className="text-sm font-normal text-slate-700 dark:text-slate-300 mb-2 block">
                Doctor Name <span className="text-red-500">*</span>
              </label>
              <Select
                value={formData.doctor}
                onValueChange={(val) =>
                  setFormData((prev) => ({ ...prev, doctor: val }))
                }
              >
                <SelectTrigger className="border-slate-200 dark:border-slate-700 h-10 rounded-md shadow-xs w-full">
                  <SelectValue placeholder="Select doctor" />
                </SelectTrigger>
                <SelectContent className="z-[1100]">
                  <SelectItem value="mick">Dr. Mick Thompson</SelectItem>
                  <SelectItem value="sarah">Dr. Sarah Johnson</SelectItem>
                  <SelectItem value="emily">Dr. Emily Carter</SelectItem>
                  <SelectItem value="dr_smith">Dr. Smith</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
            {/* Total Amount */}
            <div>
              <label className="text-sm font-normal text-slate-700 dark:text-slate-300 mb-2 block">
                Total Amount <span className="text-red-500">*</span>
              </label>
              <Input
                type="number"
                value={formData.amount}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, amount: e.target.value }))
                }
                placeholder="$0.00"
                className="border-slate-200 dark:border-slate-700 h-10 rounded-md shadow-xs w-full"
                required
              />
            </div>

            {/* Payment Method */}
            <div>
              <label className="text-sm font-normal text-slate-700 dark:text-slate-300 mb-2 block">
                Payment Method <span className="text-red-500">*</span>
              </label>
              <Select
                value={formData.paymentMethod}
                onValueChange={(val) =>
                  setFormData((prev) => ({ ...prev, paymentMethod: val }))
                }
              >
                <SelectTrigger className="border-slate-200 dark:border-slate-700 h-10 rounded-md shadow-xs w-full">
                  <SelectValue placeholder="Select method" />
                </SelectTrigger>
                <SelectContent className="z-[1100]">
                  <SelectItem value="paypal">PayPal</SelectItem>
                  <SelectItem value="options">Options Enhanced</SelectItem>
                  <SelectItem value="cheque">Cheque</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mb-3">
            {/* Payment Status */}
            <div>
              <label className="text-sm font-normal text-slate-700 dark:text-slate-300 mb-2 block">
                Payment Status <span className="text-red-500">*</span>
              </label>
              <Select
                value={formData.status}
                onValueChange={(val) =>
                  setFormData((prev) => ({ ...prev, status: val }))
                }
              >
                <SelectTrigger className="border-slate-200 dark:border-slate-700 h-10 rounded-md shadow-xs w-full">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent className="z-[1100]">
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="partially">Partially Paid</SelectItem>
                  <SelectItem value="unpaid">Unpaid</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mb-3">
            {/* Other Information */}
            <div>
              <label className="text-sm font-normal text-slate-700 dark:text-slate-300 mb-2 block">
                Other Information
              </label>
              <Textarea
                value={formData.otherInfo ?? ""}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, otherInfo: e.target.value }))
                }
                className="border-slate-200 dark:border-slate-700 rounded-md shadow-xs resize-none w-full"
                rows={4}
              />
            </div>
          </div>
        </div>

        <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="mr-2"
          >
            Cancel
          </Button>
          <Button type="submit" size="sm" className="text-white">
            {isEdit ? "Save Changes" : "Add New Payment"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
