/**
 * @file index.tsx
 * @description Finance & Accounts - Invoices directory route orchestrator matching invoices.html.
 *
 * Implements:
 * - Enterprise PageHeader with breadcrumbs "Finance & Accounts / Invoices" and "+ New Invoices" action button
 * - Summary metric progress cards (InvoiceStatsCards) for total, paid, unpaid, and pending amounts
 * - TanStack DataTable view (InvoiceTableView) with search, filtering, and row actions
 * - Seamless navigation to /invoices/add-invoice, /invoices/edit-invoice, and /invoices/invoice-details
 *
 * @module routes/invoices/index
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

export const Route = createFileRoute("/invoices/")({
  component: InvoicesPage,
});

/**
 * InvoicesPage Component
 *
 * Route orchestrator for Invoices under Finance & Accounts adhering to enterprise separation of concerns.
 */
function InvoicesPage() {
  const navigate = useNavigate();
  const [data, setData] = useState<Invoice[]>(INITIAL_INVOICES);

  const handleView = () => {
    navigate({ to: "/invoices/invoice-details" });
  };

  const handleEdit = () => {
    navigate({ to: "/invoices/edit-invoice" });
  };

  const handleDelete = (invoice: Invoice) => {
    setData((prev) => prev.filter((item) => item.id !== invoice.id));
  };

  const handleDownload = (_invoice: Invoice) => {
    window.print();
  };

  return (
    <div className="w-full space-y-4">
      {/* Page Header */}
      <PageHeader
        title=""
        breadcrumb={[
          { title: "Finance & Accounts", path: "#" },
          { title: "Invoices" },
        ]}
        actions={
          <Button
            size="sm"
            className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium"
            onClick={() => navigate({ to: "/invoices/add-invoice" })}
          >
            <Plus className="w-4 h-4 mr-1.5" />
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

export default InvoicesPage;
