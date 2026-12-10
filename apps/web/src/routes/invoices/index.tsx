/**
 * @file index.tsx
 * @description Finance & Accounts - Invoices directory route orchestrator.
 *
 * Fetches invoice data from PostgreSQL via React Query hooks and streams official PDFs.
 *
 * @module routes/invoices/index
 */

import { useNavigate } from "react-router";
import { withSearch } from "@/router/navigation";
import { useMemo } from "react";
import { Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { Button } from "@elovira/ui";
import { downloadProtectedFile } from "@/lib/api-client";

import { InvoiceStatsCards } from "@/features/invoices/components/InvoiceStatsCards";
import { InvoiceTableView } from "@/features/invoices/components/InvoiceTableView";
import type { Invoice } from "@/features/invoices/types/invoice";
import { useInvoices } from "@/lib/hooks/use-billing";

/**
 * Adapts the API invoice shape to the presentational Invoice type.
 */
function adaptApiInvoice(raw: Record<string, unknown>): Invoice {
  const statusRaw = String(raw.status ?? "Unpaid").toLowerCase();
  const status: Invoice["status"] =
    statusRaw.includes("paid") && !statusRaw.includes("un")
      ? statusRaw.includes("part")
        ? "Partially Paid"
        : "Paid"
      : "Unpaid";

  return {
    id: String(raw.id ?? ""),
    invoiceId: String(raw.invoiceNumber ?? raw.invoiceId ?? `#INV-${String(raw.id ?? '').slice(0, 4)}`),
    patient: {
      name: String(raw.patientName ?? "Patient"),
      avatar: String(raw.patientAvatar ?? ""),
      email: String(raw.patientEmail ?? ""),
    },
    createdDate: raw.createdAt || raw.date ? String(raw.createdAt ?? raw.date).slice(0, 10) : "—",
    dueDate: raw.dueDate ? String(raw.dueDate).slice(0, 10) : "—",
    amount: `$${Number(raw.totalAmount ?? raw.amount ?? 0).toLocaleString()}`,
    status,
  };
}

/**
 * InvoicesPage Component — uses live API data with graceful fallback.
 */
function InvoicesPage() {
  const navigate = useNavigate();

  // Fetch from API
  const { data: apiData, isLoading, isError } = useInvoices(1, 100);

  // Adapt PostgreSQL invoice rows
  const data = useMemo<Invoice[]>(() => {
    const rawList = Array.isArray(apiData) ? apiData : (apiData as { data?: unknown[] })?.data;
    if (Array.isArray(rawList) && rawList.length > 0) {
      return rawList.map((inv) =>
        adaptApiInvoice(inv as unknown as Record<string, unknown>),
      );
    }
    return [];
  }, [apiData]);

  const handleView = (invoice: Invoice) => {
    navigate(withSearch("/invoices/invoice-details", { id: invoice.id }));
  };

  const handleEdit = (invoice: Invoice) => {
    navigate(withSearch("/invoices/edit-invoice", { id: invoice.id }));
  };

  const handleDelete = () => {
    // API delete handled via mutation in production
  };

  const handleDownload = async (invoice: Invoice) => {
    try {
      await downloadProtectedFile(
        `/clinic/invoices/${invoice.id}/pdf`,
        `${invoice.invoiceId}.pdf`,
      );
      toast.success(`Downloaded ${invoice.invoiceId}.pdf`);
    } catch {
      toast.error("Unable to generate PDF for this invoice");
    }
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
          <PermissionGate permission="clinic:invoices:write">
            <Button
              size="sm"
              className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium"
              onClick={() => navigate("/invoices/add-invoice")}
            >
              <Plus className="w-4 h-4 mr-1.5" />
              New Invoices
            </Button>
          </PermissionGate>
        }
      />

      {/* Loading Indicator */}
      {isLoading && (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <span className="ml-2 text-sm text-muted-foreground">Loading invoices...</span>
        </div>
      )}

      {/* API Error Notice */}
      {isError && !isLoading && (
        <div className="rounded-sm border border-rose-200 bg-rose-50 dark:bg-rose-950/20 dark:border-rose-800 px-4 py-2 text-xs text-rose-700 dark:text-rose-400">
          Unable to load clinic invoices from server.
        </div>
      )}

      {/* Top 4 Metric Progress Cards */}
      <InvoiceStatsCards />

      {/* Invoices DataTable */}
      {!isLoading && (
        <InvoiceTableView
          invoices={data}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onDownload={handleDownload}
        />
      )}
    </div>
  );
}

export default InvoicesPage;
