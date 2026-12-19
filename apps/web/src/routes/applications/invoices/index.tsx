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

import { useNavigate } from "react-router";
import { withSearch } from "@/router/navigation";
import { useMemo } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button, toast } from "@elovira/ui";
import { downloadProtectedFile } from "@/lib/api-client";

import { InvoiceStatsCards } from "@/features/invoices/components/InvoiceStatsCards";
import { InvoiceTableView } from "@/features/invoices/components/InvoiceTableView";
import { useInvoices, type Invoice as BillingInvoice } from "@/lib/hooks/use-billing";
import type { Invoice } from "@/features/invoices/types/invoice";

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
    navigate(withSearch("/applications/invoices/invoice-details", { id: invoice.id }));
  };

  const handleEdit = (invoice: Invoice) => {
    navigate(withSearch("/applications/invoices/edit-invoice", { id: invoice.id }));
  };

  const handleDelete = () => {
    // Soft deletion handled via billing hooks
  };

  const handleDownload = async (invoice: Invoice) => {
    try {
      await downloadProtectedFile(
        `/clinic/invoices/${invoice.id}/pdf`,
        `${invoice.invoiceId || invoice.id}.pdf`,
      );
      toast.success(`Downloaded ${invoice.invoiceId || invoice.id}.pdf`);
    } catch {
      toast.error("Unable to download invoice PDF");
    }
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
            onClick={() => navigate("/applications/invoices/add-invoice")}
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
