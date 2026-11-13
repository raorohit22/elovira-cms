/**
 * Invoices List Route Orchestrator
 *
 * Route endpoint (`/applications/invoices/`):
 * - Displays summary metric progress cards for billing volumes.
 * - Mounts the headless `InvoiceTableView` supporting sorting, filtering, and pagination.
 * - Navigates to `/applications/invoices/add-invoice` for creation and `/applications/invoices/invoice-details` for preview.
 *
 * @module routes/applications/invoices/index
 */

import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";

import { InvoiceStatsCards } from "@/features/invoices/components/InvoiceStatsCards";
import { InvoiceTableView } from "@/features/invoices/components/InvoiceTableView";
import { INITIAL_INVOICES } from "@/features/invoices/services/invoiceData";
import type { Invoice } from "@/features/invoices/types/invoice";

export const Route = createFileRoute("/applications/invoices/")({
  component: InvoicePage,
});

/**
 * InvoicePage Component
 *
 * Clean orchestrator route for Invoices feature adhering to enterprise separation of concerns.
 */
function InvoicePage() {
  const navigate = useNavigate();
  const [data] = useState<Invoice[]>(INITIAL_INVOICES);

  const handleView = () => {
    navigate({ to: "/applications/invoices/invoice-details" });
  };

  const handleEdit = () => {
    navigate({ to: "/applications/invoices/edit-invoice" });
  };

  const handleDelete = (invoice: Invoice) => {
    console.log("Delete invoice:", invoice.id);
  };

  const handleDownload = (invoice: Invoice) => {
    console.log("Download invoice:", invoice.id);
  };

  return (
    <div className="w-full">
      <PageHeader
        title="Invoices"
        breadcrumb={[{ title: "Home", path: "#" }, { title: "Invoices" }]}
        actions={
          <Button
            size="sm"
            className="p-2! bg-primary hover:bg-primary-hover text-white"
            onClick={() => navigate({ to: "/applications/invoices/add-invoice" })}
          >
            <Plus className="w-4 h-4" />
            New Invoices
          </Button>
        }
      />

      {/* Top 4 Metric Progress Cards */}
      <InvoiceStatsCards />

      {/* Invoices DataTable */}
      <InvoiceTableView
        invoices={data}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onDownload={handleDownload}
      />
    </div>
  );
}

export default InvoicePage;
