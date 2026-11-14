/**
 * @file index.tsx
 * @description Pharmacy Inventory - Suppliers directory route component matching data table standard across Preclinic.
 *
 * Implements:
 * - Enterprise PageHeader with Add Supplier primary action
 * - 4 Metric KPI overview cards (Total Suppliers, Active, Inactive, Total Orders MTD)
 * - TanStack DataTable view with multi-select checkboxes (w-[50px] pl-5), custom company avatars, and row actions
 * - AddSupplierModal dialog with DatePicker (replaces #add_supplier drawer)
 * - EditSupplierModal dialog with DatePicker
 * - ViewSupplierModal dialog (replaces #view_supplier drawer)
 * - DeleteConfirmModal dialog
 *
 * @module routes/pharmacy/suppliers/index
 */

import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import {
  Plus,
  Truck,
  CheckCircle2,
  XCircle,
  ShoppingBag,
} from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";

import { SuppliersTableView } from "@/features/inventory/components/SuppliersTableView";
import { AddSupplierModal } from "@/features/inventory/components/AddSupplierModal";
import { EditSupplierModal } from "@/features/inventory/components/EditSupplierModal";
import { ViewSupplierModal } from "@/features/inventory/components/ViewSupplierModal";
import { INITIAL_SUPPLIERS } from "@/features/inventory/data/mock-inventory";
import type {
  Supplier,
  SupplierStatus,
  SupplierFormData,
} from "@/features/inventory/types/inventory";

export const Route = createFileRoute("/pharmacy/inventory/suppliers/")({
  component: SuppliersPage,
});

function adaptApiSupplier(r: Record<string, unknown>): Supplier {
  const statusRaw = String(r.status ?? "Active");
  const status: SupplierStatus = statusRaw.toLowerCase() === "inactive" ? "Inactive" : "Active";

  return {
    id: String(r.id ?? `sup-${Math.random()}`),
    name: String(r.name ?? "Supplier"),
    category: String(r.category ?? "Pharmaceuticals"),
    phone: String(r.phone ?? "+1 (555) 000-0000"),
    email: String(r.email ?? "orders@supplier.com"),
    address: String(r.address ?? "Medical Center Blvd"),
    city: String(r.city ?? "Springfield"),
    country: String(r.country ?? "USA"),
    contactPerson: r.contactPerson ? String(r.contactPerson) : undefined,
    contractDate: r.contractDate ? String(r.contractDate) : undefined,
    status,
    ordersThisMonth: Number(r.ordersThisMonth ?? 2),
    onTimeRate: Number(r.onTimeRate ?? 95),
    notes: r.notes ? String(r.notes) : undefined,
  };
}

function SuppliersPage() {
  const navigate = useNavigate();
  const { data: apiData } = useQuery({
    queryKey: ['pharmacy', 'suppliers'],
    queryFn: () => apiClient.get<Record<string, unknown>[]>('/clinic/pharmacy/suppliers'),
  });

  const [localList, setLocalList] = useState<Supplier[] | null>(null);

  const suppliers = useMemo<Supplier[]>(() => {
    if (localList !== null) return localList;
    if (Array.isArray(apiData) && apiData.length > 0) {
      return apiData.map(adaptApiSupplier);
    }
    return INITIAL_SUPPLIERS;
  }, [apiData, localList]);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);

  // Live KPI metrics
  const totalCount = suppliers.length;
  const activeCount = suppliers.filter((s) => s.status === "Active").length;
  const inactiveCount = suppliers.filter((s) => s.status === "Inactive").length;
  const totalOrdersMTD = suppliers.reduce((acc, curr) => acc + curr.ordersThisMonth, 0);

  // Handle Add Supplier
  const handleAddSupplier = (data: SupplierFormData) => {
    const newSup: Supplier = {
      id: `sup-${Date.now()}`,
      name: data.name,
      category: data.category,
      phone: data.phone,
      email: data.email,
      address: data.address,
      city: data.city || "Ohio",
      country: data.country || "USA",
      contactPerson: data.contactPerson,
      contractDate: data.contractDate,
      status: data.status,
      ordersThisMonth: 0,
      onTimeRate: 100,
      notes: data.notes,
    };
    setLocalList([newSup, ...suppliers]);
  };

  // Handle Edit Supplier
  const handleSaveSupplier = (updated: Supplier) => {
    setLocalList(
      suppliers.map((s) => (s.id === updated.id ? updated : s))
    );
  };

  // Handle Delete Supplier
  const handleDeleteSupplier = () => {
    if (!selectedSupplier) return;
    setLocalList(suppliers.filter((s) => s.id !== selectedSupplier.id));
    setIsDeleteOpen(false);
    setSelectedSupplier(null);
  };

  const handleTriggerView = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setIsViewOpen(true);
  };

  const handleTriggerEdit = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setIsEditOpen(true);
  };

  const handleTriggerDelete = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setIsDeleteOpen(true);
  };

  const handleCreatePOFromSupplier = (_supplier: Supplier) => {
    navigate({ to: "/pharmacy/inventory/purchase-orders" });
  };

  return (
    <div className="w-full space-y-4">
      {/* Page Header */}
      <PageHeader
        title=""
        breadcrumb={[
          { title: "Pharmacy & Inventory", path: "#" },
          { title: "Inventory", path: "#" },
          { title: "Suppliers" },
        ]}
        actions={
          <Button
            size="sm"
            onClick={() => setIsAddOpen(true)}
            className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add Supplier
          </Button>
        }
      />

      {/* 4 Metric KPI Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Suppliers */}
        <div className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">
              Total Suppliers
            </p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {totalCount}
            </h2>
          </div>
          <div className="w-10 h-10 rounded-xs border border-primary/30 bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Truck className="w-5 h-5" />
          </div>
        </div>

        {/* Active Suppliers */}
        <div className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">
              Active Suppliers
            </p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {activeCount}
            </h2>
          </div>
          <div className="w-10 h-10 rounded-xs border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        {/* Inactive Suppliers */}
        <div className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">
              Inactive Suppliers
            </p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {inactiveCount}
            </h2>
          </div>
          <div className="w-10 h-10 rounded-xs border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500 flex items-center justify-center shrink-0">
            <XCircle className="w-5 h-5" />
          </div>
        </div>

        {/* Total Orders This Month */}
        <div className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">
              Orders Placed (MTD)
            </p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {totalOrdersMTD}
            </h2>
          </div>
          <div className="w-10 h-10 rounded-xs border border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
            <ShoppingBag className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Suppliers TanStack Data Table */}
      <SuppliersTableView
        suppliers={suppliers}
        onView={handleTriggerView}
        onEdit={handleTriggerEdit}
        onDelete={handleTriggerDelete}
      />

      {/* Modals */}
      <AddSupplierModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdd={handleAddSupplier}
      />

      <EditSupplierModal
        isOpen={isEditOpen}
        supplier={selectedSupplier}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedSupplier(null);
        }}
        onSave={handleSaveSupplier}
      />

      <ViewSupplierModal
        isOpen={isViewOpen}
        supplier={selectedSupplier}
        onClose={() => {
          setIsViewOpen(false);
          setSelectedSupplier(null);
        }}
        onCreatePO={handleCreatePOFromSupplier}
      />

      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        onClose={() => {
          setIsDeleteOpen(false);
          setSelectedSupplier(null);
        }}
        onConfirm={handleDeleteSupplier}
        title="Delete Supplier"
        description="Are you sure want to remove this supplier from the directory?"
      />
    </div>
  );
}

export default SuppliersPage;
