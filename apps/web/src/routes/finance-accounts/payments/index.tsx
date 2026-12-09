/**
 * @file index.tsx
 * @description Clinic Payments Ledger Route Orchestrator wired to `/clinic/finance/transactions` and `/clinic/invoices/:id/payments`.
 * @module routes/finance-accounts/payments/index
 */

import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { PaymentModal } from "@/features/payments/components/PaymentModal";
import { PaymentStatsCards } from "@/features/payments/components/PaymentStatsCards";
import { PaymentTableView } from "@/features/payments/components/PaymentTableView";
import type { Payment, PaymentFormData } from "@/features/payments/types/payment";
import { apiClient, downloadProtectedFile } from "@/lib/api-client";
import { useInvoices, useRecordPayment } from "@/lib/hooks/use-billing";

export const Route = createFileRoute("/finance-accounts/payments/")({
  component: PaymentsPage,
});

const DEFAULT_FORM: PaymentFormData & { otherInfo?: string } = {
  invoiceId: "",
  patient: "",
  doctor: "",
  paidDate: new Date().toISOString().slice(0, 10),
  amount: "",
  paymentMethod: "CASH",
  status: "paid",
  otherInfo: "",
};

function PaymentsPage() {
  const { data: apiTx = [], refetch } = useQuery<
    Array<{
      id: string;
      transactionId: string;
      patient: { name: string; email?: string };
      description: string;
      paidDate: string;
      paymentMethod: string;
      amount: number;
      status: string;
    }>
  >({
    queryKey: ["clinic", "finance", "transactions"],
    queryFn: () => apiClient.get("/clinic/finance/transactions"),
  });
  const { data: invoicesData } = useInvoices(1, 100);
  const recordPayment = useRecordPayment();

  const invoicesList = Array.isArray(invoicesData)
    ? invoicesData
    : (invoicesData as { data?: Array<{ id: string; invoiceNumber: string }> })?.data || [];

  const payments: Payment[] = useMemo(
    () =>
      apiTx.map((t) => ({
        id: t.id,
        paymentId: t.transactionId,
        patient: {
          name: t.patient?.name || "Patient",
          avatar: "",
          email: t.patient?.email || "",
        },
        doctor: t.description || "Clinical Settlement",
        amount: `$${Number(t.amount || 0).toFixed(2)}`,
        createdDate: t.paidDate,
        paymentMethod: t.paymentMethod,
        status: "Paid",
      })),
    [apiTx],
  );

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [formData, setFormData] = useState<PaymentFormData & { otherInfo?: string }>(DEFAULT_FORM);

  const handleAddPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetInvoiceId = formData.invoiceId || invoicesList[0]?.id;
    if (!targetInvoiceId) {
      toast.error("Please select a valid Invoice ID to settle");
      return;
    }

    const methodMap: Record<string, "CASH" | "CREDIT_CARD" | "DEBIT_CARD" | "UPI" | "INSURANCE" | "OTHER"> = {
      cash: "CASH",
      debit: "DEBIT_CARD",
      credit: "CREDIT_CARD",
      upi: "UPI",
      insurance: "INSURANCE",
    };

    try {
      await recordPayment.mutateAsync({
        invoiceId: targetInvoiceId,
        amount: Number(formData.amount) || 0,
        paymentMethod: methodMap[formData.paymentMethod.toLowerCase()] || "CASH",
        notes: formData.otherInfo || undefined,
      });
      toast.success("Payment recorded and posted to General Ledger");
      setIsAddModalOpen(false);
      setFormData(DEFAULT_FORM);
      refetch();
    } catch {
      toast.error("Failed to record payment");
    }
  };

  const handleDownload = async () => {
    const firstInv = invoicesList[0];
    if (!firstInv) {
      toast.error("No linked invoice PDF found");
      return;
    }
    await downloadProtectedFile(`/clinic/invoices/${firstInv.id}/pdf`, `${firstInv.invoiceNumber}.pdf`);
  };

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title="Payments"
        breadcrumb={[{ title: "Finance & Accounts", path: "#" }, { title: "Payments" }]}
        actions={
          <Button
            size="sm"
            className="p-2! bg-primary hover:bg-primary-hover text-white rounded-sm"
            onClick={() => {
              setFormData({ ...DEFAULT_FORM, invoiceId: invoicesList[0]?.id || "" });
              setIsAddModalOpen(true);
            }}
          >
            <Plus className="w-4 h-4 mr-1" />
            Record Payment
          </Button>
        }
      />

      <PaymentStatsCards />

      <PaymentTableView
        payments={payments}
        onView={() => toast.info("Payment settlement reconciled in General Ledger")}
        onEdit={() => toast.info("Settled GL payment entries are immutable; issue adjustment via Invoice")}
        onDelete={() => setIsDeleteModalOpen(true)}
        onDownload={handleDownload}
      />

      <PaymentModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        isEdit={false}
        formData={formData}
        setFormData={setFormData}
        onSubmit={handleAddPayment}
      />

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={() => {
          toast.info("Ledger-posted payment entries cannot be deleted; issue a reversal voucher");
          setIsDeleteModalOpen(false);
        }}
        title="Immutable Financial Entry"
        description="Double-entry GL payment receipts are immutable for audit compliance."
      />
    </div>
  );
}

export default PaymentsPage;
