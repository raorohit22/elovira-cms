/**
 * Invoice Details & Print Preview Route Orchestrator
 *
 * Route endpoint (`/applications/invoices/invoice-details`):
 * - Displays formatted receipt document via `InvoiceDetailCard`.
 * - Bridges browser printing (`window.print()`) and PDF generation triggers.
 *
 * @module routes/applications/invoices/invoice-details
 */

import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { InvoiceDetailCard } from "@/features/invoices/components/InvoiceDetailCard";

export const Route = createFileRoute("/applications/invoices/invoice-details")({
  component: InvoiceDetailsPage,
});

/**
 * InvoiceDetailsPage Component
 *
 * Thin route orchestrator displaying detailed invoice view.
 */
function InvoiceDetailsPage() {
  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    console.log("Download invoice PDF");
  };

  return (
    <div className="w-full pb-0">
      <div className="flex justify-center mx-auto">
        <div className="w-full lg:w-10/12">
          <PageHeader
            title={
              <Link
                to="/applications/invoices"
                className="flex items-center text-slate-900 dark:text-white hover:text-primary transition-colors text-base font-bold m-0 p-0"
              >
                <ChevronLeft className="w-4 h-4 me-1" />
                Invoices
              </Link>
            }
            className="mb-1"
          />

          <InvoiceDetailCard
            onPrint={handlePrint}
            onDownload={handleDownload}
          />
        </div>
      </div>
    </div>
  );
}

export default InvoiceDetailsPage;
