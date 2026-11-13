/**
 * Create Invoice Route Orchestrator
 *
 * Route endpoint (`/applications/invoices/add-invoice`):
 * - Presents the invoice creation form in "add" mode.
 * - Handles back-navigation and persistence redirects.
 *
 * @module routes/applications/invoices/add-invoice
 */

import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import { InvoiceForm } from "@/features/invoices/components/InvoiceForm";

export const Route = createFileRoute("/applications/invoices/add-invoice")({
  component: AddInvoicePage,
});

/**
 * AddInvoicePage Component
 *
 * Thin route orchestrator for creating a new invoice.
 */
export default function AddInvoicePage() {
  const navigate = useNavigate();

  const handleCancel = () => {
    navigate({ to: "/applications/invoices" });
  };

  const handleSave = () => {
    navigate({ to: "/applications/invoices" });
  };

  return (
    <div className="w-full">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-4">
        <div className="flex-1">
          <h6 className="font-bold mb-0 flex items-center text-slate-900 dark:text-white text-lg">
            <Link
              to="/applications/invoices"
              className="flex items-center text-slate-900 dark:text-white hover:text-primary transition-colors"
            >
              <ChevronLeft className="w-4 h-4 me-1" />
              Invoices
            </Link>
          </h6>
        </div>
      </div>

      {/* Reusable Form */}
      <InvoiceForm
        mode="add"
        onSave={handleSave}
        onCancel={handleCancel}
      />
    </div>
  );
}
