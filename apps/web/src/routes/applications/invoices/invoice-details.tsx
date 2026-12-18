/**
 * @file invoice-details.tsx
 * @description Live Invoice Details & Print/PDF export route under Applications namespace.
 * @module routes/applications/invoices/invoice-details
 */

import { Link, useSearchParams } from "react-router";
import { ChevronLeft } from "lucide-react";
import { toast } from "@elovira/ui";
import { PageHeader } from "@/components/common/PageHeader";
import { InvoiceDetailCard } from "@/features/invoices/components/InvoiceDetailCard";
import { downloadProtectedFile } from "@/lib/api-client";
import { useInvoice, useInvoices, type Invoice } from "@/lib/hooks/use-billing";

export default function InvoiceDetailsPage() {
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id") || undefined;
  const { data: selectedInvoice } = useInvoice(id || "");
  const { data: listData } = useInvoices(1, 1);

  const fallbackList = Array.isArray(listData)
    ? listData
    : (listData as { data?: Invoice[] } | undefined)?.data || [];
  const invoice = selectedInvoice || (!id ? fallbackList[0] : undefined);

  const handlePrint = () => {
    window.print();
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
        </div>
      </div>
    </div>
  );
}
