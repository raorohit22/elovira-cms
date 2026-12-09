/**
 * @file index.tsx
 * @description Finance & Accounts - Live Clinical Income Ledger sourced from `/clinic/invoices`.
 * @module routes/income/index
 */

import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import { format } from "date-fns";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { IncomeTableView } from "@/features/finance/income/components/IncomeTableView";
import type { IncomeItem } from "@/features/finance/income/types/income";
import { useInvoices, type Invoice } from "@/lib/hooks/use-billing";

export const Route = createFileRoute("/income/")({
  component: IncomePage,
});

function IncomePage() {
  const navigate = useNavigate();
  const { data: invoiceResp } = useInvoices(1, 100);

  const incomeRecords = useMemo<IncomeItem[]>(() => {
    const rawList: Invoice[] = Array.isArray(invoiceResp)
      ? invoiceResp
      : (invoiceResp as { data?: Invoice[] } | undefined)?.data || [];
    return rawList.map((inv) => ({
      id: inv.id,
      incomeName:
        inv.items && inv.items.length > 0
          ? inv.items.map((item) => item.description).join(", ")
          : `Clinical Invoice ${inv.invoiceNumber}`,
      receivedFrom: {
        id: inv.patientId,
        name: inv.patientName || "Clinical Patient",
        avatar: "",
      },
      date: inv.createdAt ? format(new Date(inv.createdAt), "dd MMM yyyy") : "-",
      amount: Number(inv.paidAmount || inv.totalAmount || 0),
      paymentMethod: "Bank Transfer",
      status: String(inv.status).toUpperCase() === "PAID" ? "Received" : "Pending",
    }));
  }, [invoiceResp]);

  const handleViewInvoice = (income: IncomeItem) => {
    navigate({ to: "/invoices/invoice-details", search: { id: income.id } as never });
  };

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title=""
        breadcrumb={[
          { title: "Finance & Accounts", path: "#" },
          { title: "Income" },
        ]}
        actions={
          <Button
            size="sm"
            onClick={() => navigate({ to: "/invoices/add-invoice" })}
            className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            New Income Invoice
          </Button>
        }
      />

      <IncomeTableView
        incomeRecords={incomeRecords}
        onEdit={handleViewInvoice}
        onDelete={() =>
          toast.info("Invoices & income entries are immutable in General Ledger; void from Invoices view.")
        }
      />
    </div>
  );
}

export default IncomePage;
