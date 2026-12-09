/**
 * Edit Invoice Route Orchestrator
 *
 * Route endpoint (`/applications/invoices/edit-invoice`):
 * - Hydrates the invoice form in "edit" mode with existing record data.
 * - Handles mutation submission and list view navigation redirects.
 *
 * @module routes/applications/invoices/edit-invoice
 */

import { Link, useNavigate } from "react-router";
import { ChevronLeft } from "lucide-react";
import { InvoiceForm } from "@/features/invoices/components/InvoiceForm";

/**
 * EditInvoicePage Component
 *
 * Thin route orchestrator for editing an existing invoice.
 */
export default function EditInvoicePage() {
  const navigate = useNavigate();

  const handleCancel = () => {
    navigate("/applications/invoices");
  };

  const handleSave = () => {
    navigate("/applications/invoices");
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
        mode="edit"
        onSave={handleSave}
        onCancel={handleCancel}
      />
    </div>
  );
}
