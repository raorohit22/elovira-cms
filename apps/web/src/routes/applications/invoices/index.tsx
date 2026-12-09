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
import { useMemo } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";

import { InvoiceStatsCards } from "@/features/invoices/components/InvoiceStatsCards";
import { InvoiceTableView } from "@/features/invoices/components/InvoiceTableView";
import { useInvoices, type Invoice as BillingInvoice } from "@/lib/hooks/use-billing";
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
  const { data: apiInvoices } = useInvoices();

  const data: Invoice[] = useMemo(() => {
    const rawList: BillingInvoice[] = Array.isArray(apiInvoices)
      ? apiInvoices
      : (apiInvoices?.data ?? []);

    if (rawList.length === 0) return [];
    return rawList.map((inv: BillingInvoice) => {
      let status: Invoice["status"] = "Unpaid";
      if (inv.status === "paid") status = "Paid";
      else if (inv.status === "partially-paid") status = "Partially Paid";

      return {
        id: inv.id,
        invoiceId: inv.invoiceNumber ? `#${inv.invoiceNumber}` : `#INV-${inv.id.slice(0, 4)}`,
        patient: {
          name: inv.patientName || `Patient #${inv.patientId.slice(0, 6)}`,
          avatar: "/assets/img/profiles/avatar-01.jpg",
          email: `${inv.patientId}@patient.elovira.dev`,
        },
        createdDate: new Date(inv.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
        dueDate: inv.dueDate ? new Date(inv.dueDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "30 Days Net",
        amount: `$${Number(inv.totalAmount ?? 0).toFixed(2)}`,
        status,
      };
    });
  }, [apiInvoices]);

  const handleView = (invoice: Invoice) => {
    navigate({ to: "/applications/invoices/invoice-details", search: { id: invoice.id } as never });
  };

  const handleEdit = (invoice: Invoice) => {
    navigate({ to: "/applications/invoices/edit-invoice", search: { id: invoice.id } as never });
  };

  const handleDelete = (_invoice: Invoice) => {
    // Soft deletion handled via billing hooks
  };

  const handleDownload = (_invoice: Invoice) => {
    window.print();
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
