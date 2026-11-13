/**
 * @file invoice-details.tsx
 * @description Finance & Accounts - Invoice Details & Print Preview route orchestrator matching invoices-details.html.
 *
 * Implements:
 * - Back-navigation to /invoices
 * - Formatted receipt document via InvoiceDetailCard
 * - Browser printing (window.print())
 *
 * @module routes/invoices/invoice-details
 */

import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { InvoiceDetailCard } from "@/features/invoices/components/InvoiceDetailCard";

export const Route = createFileRoute("/invoices/invoice-details")({
  component: InvoiceDetailsPage,
});

export default function InvoiceDetailsPage() {
  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    window.print();
  };

  return (
    <div className="w-full pb-0">
      <div className="flex justify-center mx-auto">
        <div className="w-full lg:w-10/12">
          <PageHeader
            title={
              <Link
                to="/invoices"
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
