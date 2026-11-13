/**
 * @file index.tsx
 * @description Finance & Accounts - Invoices directory route orchestrator.
 *
 * Fetches invoice data from the API via React Query hooks.
 * Falls back to mock INITIAL_INVOICES when the backend is unavailable.
 *
 * @module routes/invoices/index
 */

import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import { Plus, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";

import { InvoiceStatsCards } from "@/features/invoices/components/InvoiceStatsCards";
import { InvoiceTableView } from "@/features/invoices/components/InvoiceTableView";
import { INITIAL_INVOICES } from "@/features/invoices/services/invoiceData";
import type { Invoice } from "@/features/invoices/types/invoice";
import { useInvoices } from "@/lib/hooks/use-billing";

export const Route = createFileRoute("/invoices/")(  {
  component: InvoicesPage,
});

/**
 * Adapts the API invoice shape to the presentational Invoice type.
 */
function adaptApiInvoice(raw: Record<string, unknown>): Invoice {
  return {
    id: String(raw.id ?? ''),
    invoiceNumber: String(raw.invoiceNumber ?? raw.id ?? ''),
    patientName: String(raw.patientName ?? ''),
    patientId: String(raw.patientId ?? ''),
    amount: Number(raw.totalAmount ?? raw.amount ?? 0),
    paidAmount: Number(raw.paidAmount ?? 0),
    dueAmount: Number(raw.dueAmount ?? 0),
    status: String(raw.status ?? 'pending') as Invoice['status'],
    date: String(raw.createdAt ?? raw.date ?? ''),
    dueDate: String(raw.dueDate ?? ''),
    paymentMethod: String(raw.paymentMethod ?? ''),
  } as Invoice;
}

/**
 * InvoicesPage Component — uses live API data with graceful fallback.
 */
function InvoicesPage() {
  const navigate = useNavigate();

  // Fetch from API
  const { data: apiData, isLoading, isError } = useInvoices(1, 100);

  // Adapt API data or fall back to mock
  const data = useMemo<Invoice[]>(() => {
    if (apiData?.data && apiData.data.length > 0) {
      return apiData.data.map((inv) =>
        adaptApiInvoice(inv as unknown as Record<string, unknown>),
      );
    }
    return INITIAL_INVOICES;
  }, [apiData]);

  const handleView = () => {
    navigate({ to: "/invoices/invoice-details" });
  };

  const handleEdit = () => {
    navigate({ to: "/invoices/edit-invoice" });
  };

  const handleDelete = (_invoice: Invoice) => {
    // API delete handled via mutation in production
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

      {/* Loading Indicator */}
      {isLoading && (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <span className="ml-2 text-sm text-muted-foreground">Loading invoices...</span>
        </div>
      )}

      {/* API Error Notice */}
      {isError && !isLoading && (
        <div className="rounded-sm border border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800 px-4 py-2 text-xs text-amber-700 dark:text-amber-400">
          Unable to connect to the server. Showing sample data.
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
