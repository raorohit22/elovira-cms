/**
 * Hospital Payments Ledger Route Orchestrator
 *
 * Route endpoint (`/finance-accounts/payments/`):
 * - Displays 4-card metric overview for received transactions.
 * - Mounts the `PaymentTableView` data grid.
 * - Coordinates modal lifecycle for adding, editing, and deleting payment records.
 * - Reconciles transactions against invoices.
 *
 * @module routes/finance-accounts/payments/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";

import { PaymentStatsCards } from "@/features/payments/components/PaymentStatsCards";
import { PaymentTableView } from "@/features/payments/components/PaymentTableView";
import { PaymentModal } from "@/features/payments/components/PaymentModal";
import { INITIAL_PAYMENTS } from "@/features/payments/services/paymentData";
import type { Payment, PaymentFormData } from "@/features/payments/types/payment";

export const Route = createFileRoute("/finance-accounts/payments/")({
  component: PaymentsPage,
});

const DEFAULT_FORM_DATA: PaymentFormData & { otherInfo?: string } = {
  invoiceId: "",
  patient: "",
  doctor: "",
  paidDate: "",
  amount: "",
  paymentMethod: "",
  status: "",
  otherInfo: "",
};

/**
 * PaymentsPage Component
 *
 * Enterprise orchestrator route for Payments feature adhering to clean separation of concerns.
 */
function PaymentsPage() {
  const [data, setData] = useState<Payment[]>(INITIAL_PAYMENTS);

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);

  // Form State
  const [formData, setFormData] = useState<PaymentFormData & { otherInfo?: string }>(
    DEFAULT_FORM_DATA
  );

  const resetForm = () => {
    setFormData(DEFAULT_FORM_DATA);
  };

  const handleView = (payment: Payment) => {
    console.log("View payment:", payment.paymentId);
  };

  const handleEdit = (payment: Payment) => {
    setSelectedPayment(payment);
    setFormData({
      invoiceId: payment.paymentId,
      patient: payment.patient.name.toLowerCase().split(" ")[0] || "alberto",
      doctor: "dr_smith",
      paidDate: new Date().toISOString().split("T")[0],
      amount: payment.amount.replace("$", ""),
      paymentMethod: "paypal",
      status: payment.status.toLowerCase(),
      otherInfo: "",
    });
    setIsEditModalOpen(true);
  };

  const handleDeletePrompt = (payment: Payment) => {
    setSelectedPayment(payment);
    setIsDeleteModalOpen(true);
  };

  const handleDownload = (payment: Payment) => {
    console.log("Download invoice receipt for:", payment.paymentId);
  };

  const handleAddPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = (data.length + 1).toString();
    const paymentId = `INV${(1000 + data.length).toString()}`;

    const newPayment: Payment = {
      id: newId,
      paymentId,
      patient: {
        name: formData.patient.charAt(0).toUpperCase() + formData.patient.slice(1),
        avatar: "/src/assets/img/profiles/avatar-02.jpg",
        email: `${formData.patient.toLowerCase().replace(/\s+/g, ".")}@example.com`,
      },
      doctor: formData.doctor === "dr_smith" ? "Dr. Mick Thompson" : "Dr. Sarah Johnson",
      amount: `$${formData.amount}`,
      createdDate: formData.paidDate || new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      status: (formData.status === "paid" ? "Paid" : formData.status === "partially" ? "Partially Paid" : "Unpaid") as Payment["status"],
    };

    setData([newPayment, ...data]);
    setIsAddModalOpen(false);
    resetForm();
  };

  const handleEditPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPayment) return;

    setData(
      data.map((item) =>
        item.id === selectedPayment.id
          ? {
              ...item,
              amount: `$${formData.amount}`,
              status: (formData.status === "paid"
                ? "Paid"
                : formData.status === "partially"
                ? "Partially Paid"
                : "Unpaid") as Payment["status"],
            }
          : item
      )
    );
    setIsEditModalOpen(false);
    resetForm();
  };

  const handleConfirmDelete = () => {
    if (selectedPayment) {
      setData(data.filter((item) => item.id !== selectedPayment.id));
      setIsDeleteModalOpen(false);
      setSelectedPayment(null);
    }
  };

  return (
    <div className="w-full">
      <PageHeader
        title="Payments"
        breadcrumb={[{ title: "Finance & Accounts", path: "#" }, { title: "Payments" }]}
        actions={
          <Button
            size="sm"
            className="p-2! bg-primary hover:bg-primary-hover text-white rounded-sm"
            onClick={() => {
              resetForm();
              setIsAddModalOpen(true);
            }}
          >
            <Plus className="w-4 h-4 mr-1" />
            New Payment
          </Button>
        }
      />

      {/* Overview Stat Cards */}
      <PaymentStatsCards />

      {/* Main Payment Data Table */}
      <PaymentTableView
        payments={data}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDeletePrompt}
        onDownload={handleDownload}
      />

      {/* Add Payment Modal */}
      <PaymentModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          resetForm();
        }}
        isEdit={false}
        formData={formData}
        setFormData={setFormData}
        onSubmit={handleAddPayment}
      />

      {/* Edit Payment Modal */}
      <PaymentModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          resetForm();
        }}
        isEdit={true}
        formData={formData}
        setFormData={setFormData}
        onSubmit={handleEditPayment}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Payment Record"
        description={
          selectedPayment
            ? `Are you sure you want to permanently delete payment record "${selectedPayment.paymentId}"? This action cannot be undone.`
            : "Are you sure you want to delete this payment record?"
        }
      />
    </div>
  );
}

export default PaymentsPage;
