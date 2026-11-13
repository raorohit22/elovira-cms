/**
 * @file index.tsx
 * @description Pharmacy Inventory - Purchase Orders route component matching purchase-orders.html.
 *
 * Implements:
 * - Enterprise PageHeader with New Purchase Order action
 * - 4 Metric KPI overview cards (Pending Approval, In Transit, Delivered This Month, Total Spend)
 * - TanStack DataTable view with multi-select checkboxes (w-[50px] pl-5)
 * - NewPurchaseOrderModal dialog (replaces #new_purchase_order drawer)
 * - ViewPurchaseOrderModal dialog (replaces #view_purchase_order drawer)
 *
 * @module routes/pharmacy/purchase-orders/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Plus,
  Clock,
  Truck,
  CheckCircle2,
  DollarSign,
} from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";

import { PurchaseOrderTableView } from "@/features/inventory/components/PurchaseOrderTableView";
import { NewPurchaseOrderModal } from "@/features/inventory/components/NewPurchaseOrderModal";
import { ViewPurchaseOrderModal } from "@/features/inventory/components/ViewPurchaseOrderModal";
import { INITIAL_PURCHASE_ORDERS } from "@/features/inventory/data/mock-inventory";
import type {
  PurchaseOrder,
  NewPurchaseOrderFormData,
} from "@/features/inventory/types/inventory";

export const Route = createFileRoute("/pharmacy/inventory/purchase-orders/")({
  component: PurchaseOrdersPage,
});

function PurchaseOrdersPage() {
  const [orders, setOrders] =
    useState<PurchaseOrder[]>(INITIAL_PURCHASE_ORDERS);
  const [isNewOpen, setIsNewOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<PurchaseOrder | null>(null);

  // Compute live metrics
  const pendingCount = orders.filter((o) => o.status === "Pending Approval").length;
  const inTransitCount = orders.filter((o) => o.status === "In Transit").length;
  const deliveredCount = orders.filter((o) => o.status === "Delivered").length;
  const totalSpend = orders.reduce((acc, curr) => acc + curr.amount, 18420);

  // Handle New Purchase Order
  const handleCreatePO = (data: NewPurchaseOrderFormData) => {
    const nextNumber = orders.length + 3402;
    const today = new Date().toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

    const newPO: PurchaseOrder = {
      id: `po-${Date.now()}`,
      orderId: `#PO-${nextNumber}`,
      supplier: data.supplier,
      items: data.items,
      orderDate: today,
      expectedDate: data.expectedDate,
      amount: data.amount,
      status: "Pending Approval",
      notes: data.notes,
    };

    setOrders((prev) => [newPO, ...prev]);
  };

  const handleTriggerView = (order: PurchaseOrder) => {
    setSelectedOrder(order);
    setIsViewOpen(true);
  };

  return (
    <div className="w-full space-y-4">
      {/* Page Header */}
      <PageHeader
        title=""
        breadcrumb={[
          { title: "Pharmacy & Inventory", path: "#" },
          { title: "Inventory", path: "#" },
          { title: "Purchase Orders" },
        ]}
        actions={
          <Button
            size="sm"
            onClick={() => setIsNewOpen(true)}
            className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            New Purchase Order
          </Button>
        }
      />

      {/* 4 Metric KPI Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Pending Approval */}
        <div className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">
              Pending Approval
            </p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {pendingCount}
            </h2>
          </div>
          <div className="w-10 h-10 rounded-xs border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        {/* In Transit */}
        <div className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">In Transit</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {inTransitCount}
            </h2>
          </div>
          <div className="w-10 h-10 rounded-xs border border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
            <Truck className="w-5 h-5" />
          </div>
        </div>

        {/* Delivered This Month */}
        <div className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">
              Delivered This Month
            </p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {34 + deliveredCount}
            </h2>
          </div>
          <div className="w-10 h-10 rounded-xs border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        {/* Total Spend (MTD) */}
        <div className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">
              Total Spend (MTD)
            </p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              ${totalSpend.toLocaleString("en-US", { maximumFractionDigits: 0 })}
            </h2>
          </div>
          <div className="w-10 h-10 rounded-xs border border-primary/30 bg-primary/5 text-primary flex items-center justify-center shrink-0">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Table */}
      <PurchaseOrderTableView
        orders={orders}
        onView={handleTriggerView}
      />

      {/* Modals */}
      <NewPurchaseOrderModal
        isOpen={isNewOpen}
        onClose={() => setIsNewOpen(false)}
        onSubmit={handleCreatePO}
      />

      <ViewPurchaseOrderModal
        isOpen={isViewOpen}
        order={selectedOrder}
        onClose={() => {
          setIsViewOpen(false);
          setSelectedOrder(null);
        }}
      />
    </div>
  );
}

export default PurchaseOrdersPage;
