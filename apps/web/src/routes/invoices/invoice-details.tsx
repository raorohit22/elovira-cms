/**
 * @file invoice-details.tsx
 * @description Live Finance & Accounts Invoice Details, Print Preview, and PDF Download route.
 * @module routes/invoices/invoice-details
 */

import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { ChevronLeft } from "lucide-react";
import { toast } from "@elovira/ui";
import { PageHeader } from "@/components/common/PageHeader";
import { InvoiceDetailCard } from "@/features/invoices/components/InvoiceDetailCard";
import { PrintPreviewDialog } from "@/features/documents/components/PrintPreviewDialog";
import { useRecordVisitTracker } from "@/features/global-search/hooks/useRecordVisitTracker";
import { downloadProtectedFile } from "@/lib/api-client";
import { useInvoice, useInvoices, type Invoice } from "@/lib/hooks/use-billing";

export default function InvoiceDetailsPage() {
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id") || undefined;
  const { data: selectedInvoice } = useInvoice(id || "");
  const { data: listData } = useInvoices(1, 1);
  const [isPrintOpen, setIsPrintOpen] = useState(false);

  const fallbackList = Array.isArray(listData)
    ? listData
    : (listData as { data?: Invoice[] } | undefined)?.data || [];
  const invoice = selectedInvoice || (!id ? fallbackList[0] : undefined);

  const visitPayload = useMemo(
    () =>
      invoice
        ? {
            entityType: "invoice" as const,
            entityId: invoice.id,
            category: "finance" as const,
            title: `${invoice.patientName || "Patient"} — ${invoice.invoiceNumber}`,
            subtitle: `Total: $${Number(invoice.totalAmount ?? 0).toFixed(2)}`,
            code: invoice.invoiceNumber,
            status: invoice.status,
            href: `/invoices/invoice-details?id=${encodeURIComponent(invoice.id)}`,
            requiredPermissions: ["clinic:invoices:read"],
          }
        : null,
    [invoice],
  );
  useRecordVisitTracker(visitPayload, Boolean(invoice));

  const handlePrint = () => {
    setIsPrintOpen(true);
  };

  const handleDownload = async () => {
    if (!invoice) return;
    try {
      await downloadProtectedFile(
        `/clinic/invoices/${invoice.id}/pdf`,
        `${invoice.invoiceNumber || invoice.id}.pdf`,
      );
      toast.success(`Downloaded ${invoice.invoiceNumber}.pdf`);
    } catch {
      toast.error("Unable to download invoice PDF");
    }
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
            invoice={invoice}
            onPrint={handlePrint}
            onDownload={handleDownload}
          />

          {invoice && isPrintOpen && (
            <PrintPreviewDialog
              isOpen={isPrintOpen}
              onClose={() => setIsPrintOpen(false)}
              title={`Invoice #${invoice.invoiceNumber} — Print & Export`}
              renderRequest={{
                documentType: "clinical_invoice",
                templateCode: "CLINICAL_INVOICE",
                entityId: invoice.id,
                context: {
                  invoiceNumber: invoice.invoiceNumber,
                  status: invoice.status,
                  subtotal: invoice.subtotal,
                  discountAmount: invoice.discountAmount,
                  taxAmount: invoice.taxAmount,
                  totalAmount: invoice.totalAmount,
                  paidAmount: invoice.paidAmount,
                  balanceAmount: invoice.balanceAmount,
                  items: invoice.items || [],
                  patient: { id: invoice.patientId, name: invoice.patientName || invoice.patientId },
                  document: {
                    number: invoice.invoiceNumber,
                    date: invoice.createdAt || new Date().toISOString(),
                    title: `Tax Invoice #${invoice.invoiceNumber}`,
                  },
                },
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
