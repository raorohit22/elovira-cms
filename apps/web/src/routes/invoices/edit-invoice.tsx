/**
 * @file edit-invoice.tsx
 * @description Finance & Accounts - Edit Invoice route orchestrator matching edit-invoices.html.
 *
 * Implements:
 * - Back-navigation to /invoices
 * - Reusable InvoiceForm in "edit" mode
 *
 * @module routes/invoices/edit-invoice
 */

import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import { InvoiceForm } from "@/features/invoices/components/InvoiceForm";

export const Route = createFileRoute("/invoices/edit-invoice")({
  component: EditInvoicePage,
});

export default function EditInvoicePage() {
  const navigate = useNavigate();

  const handleCancel = () => {
    navigate({ to: "/invoices" });
  };

  const handleSave = () => {
    navigate({ to: "/invoices" });
  };

  return (
    <div className="w-full space-y-4">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
        <div className="flex-1">
          <h6 className="font-bold mb-0 flex items-center text-slate-900 dark:text-white text-lg">
            <Link
              to="/invoices"
              className="flex items-center text-slate-900 dark:text-white hover:text-primary transition-colors text-sm font-semibold"
            >
              <ChevronLeft className="w-4 h-4 me-1" />
              Back to Invoices
            </Link>
          </h6>
        </div>
      </div>

      {/* Reusable Form */}
      <InvoiceForm
        mode="edit"
        onSave={handleSave}
        onCancel={handleCancel}
      />
    </div>
  );
}
