/**
 * @file index.tsx
 * @description Pharmacy Inventory - Live Suppliers directory wired to PostgreSQL `/clinic/pharmacy/suppliers`.
 * @module routes/pharmacy/suppliers/index
 */

import { useNavigate } from "react-router";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { AnimatedIcon } from "@elovira/ui/icons";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { PageHeader } from "@/components/common/PageHeader";
import { Button, toast } from "@elovira/ui";
import { AddSupplierModal } from "@/features/inventory/components/AddSupplierModal";
import { EditSupplierModal } from "@/features/inventory/components/EditSupplierModal";
import { SuppliersTableView } from "@/features/inventory/components/SuppliersTableView";
import { ViewSupplierModal } from "@/features/inventory/components/ViewSupplierModal";
import type { Supplier, SupplierFormData, SupplierStatus } from "@/features/inventory/types/inventory";
import { apiClient } from "@/lib/api-client";

function adaptApiSupplier(r: Record<string, unknown>): Supplier {
  const statusRaw = String(r.status ?? "Active");
  const status: SupplierStatus = statusRaw.toLowerCase() === "inactive" ? "Inactive" : "Active";
  return {
    id: String(r.id),
    name: String(r.name ?? "Supplier"),
    category: String(r.category ?? "Pharmaceuticals"),
    phone: String(r.phone ?? ""),
    email: String(r.email ?? ""),
    address: String(r.address ?? ""),
    city: String(r.city ?? ""),
    country: String(r.country ?? ""),
    contactPerson: r.contactPerson ? String(r.contactPerson) : undefined,
    contractDate: r.contractDate ? String(r.contractDate) : undefined,
    status,
    ordersThisMonth: Number(r.ordersThisMonth ?? 0),
    onTimeRate: Number(r.onTimeRate ?? 100),
    notes: r.notes ? String(r.notes) : undefined,
  };
}

function SuppliersPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: apiData = [] } = useQuery<Record<string, unknown>[]>({
    queryKey: ["pharmacy", "suppliers"],
    queryFn: () => apiClient.get("/clinic/pharmacy/suppliers"),
  });

  const suppliers = useMemo<Supplier[]>(
    () => (Array.isArray(apiData) ? apiData.map(adaptApiSupplier) : []),
    [apiData],
  );

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);

  const createMutation = useMutation({
    mutationFn: (d: SupplierFormData) =>
      apiClient.post("/clinic/pharmacy/suppliers", {
        name: d.name,
        category: d.category,
        contactPerson: d.contactPerson,
        email: d.email,
        phone: d.phone,
        isActive: d.status !== "Inactive",
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pharmacy", "suppliers"] });
      toast.success("Supplier added");
    },
    onError: () => toast.error("Failed to register supplier"),
  });

  const updateMutation = useMutation({
    mutationFn: (s: Supplier) =>
      apiClient.patch(`/clinic/pharmacy/suppliers/${s.id}`, {
        name: s.name,
        category: s.category,
        contactPerson: s.contactPerson,
        email: s.email,
        phone: s.phone,
        isActive: s.status === "Active",
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pharmacy", "suppliers"] });
      toast.success("Supplier updated");
    },
    onError: () => toast.error("Failed to update supplier"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/clinic/pharmacy/suppliers/${id}`),
    onSuccess: () => {
      setIsDeleteOpen(false);
      setSelectedSupplier(null);
      qc.invalidateQueries({ queryKey: ["pharmacy", "suppliers"] });
      toast.success("Supplier deleted");
    },
    onError: () => toast.error("Failed to delete supplier"),
  });

  const totalCount = suppliers.length;
  const activeCount = suppliers.filter((s) => s.status === "Active").length;
  const inactiveCount = suppliers.filter((s) => s.status === "Inactive").length;
  const totalOrdersMTD = suppliers.reduce((acc, curr) => acc + curr.ordersThisMonth, 0);

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title=""
        breadcrumb={[{ title: "Pharmacy & Inventory", path: "#" }, { title: "Inventory", path: "#" }, { title: "Suppliers" }]}
        actions={
          <Button size="sm" onClick={() => setIsAddOpen(true)} className="rounded-sm bg-primary text-white text-xs">
            <Plus className="w-4 h-4 mr-1.5" /> Add Supplier
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div data-icon-trigger="true" className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between">
          <div><p className="text-xs text-slate-500 mb-1">Total Suppliers</p><h2 className="text-2xl font-bold">{totalCount}</h2></div>
          <div className="w-10 h-10 rounded-xs border border-primary/30 bg-primary/10 flex items-center justify-center"><AnimatedIcon name="suppliers" size={22} /></div>
        </div>
        <div data-icon-trigger="true" className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between">
          <div><p className="text-xs text-slate-500 mb-1">Active Suppliers</p><h2 className="text-2xl font-bold">{activeCount}</h2></div>
          <div className="w-10 h-10 rounded-xs border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center"><AnimatedIcon name="attendance" size={22} /></div>
        </div>
        <div data-icon-trigger="true" className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between">
          <div><p className="text-xs text-slate-500 mb-1">Inactive Suppliers</p><h2 className="text-2xl font-bold">{inactiveCount}</h2></div>
          <div className="w-10 h-10 rounded-xs border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-center"><AnimatedIcon name="delete_requests" size={22} /></div>
        </div>
        <div data-icon-trigger="true" className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between">
          <div><p className="text-xs text-slate-500 mb-1">Orders Placed</p><h2 className="text-2xl font-bold">{totalOrdersMTD}</h2></div>
          <div className="w-10 h-10 rounded-xs border border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 flex items-center justify-center"><AnimatedIcon name="purchase" size={22} /></div>
        </div>
      </div>

      <SuppliersTableView
        suppliers={suppliers}
        onView={(s) => { setSelectedSupplier(s); setIsViewOpen(true); }}
        onEdit={(s) => { setSelectedSupplier(s); setIsEditOpen(true); }}
        onDelete={(s) => { setSelectedSupplier(s); setIsDeleteOpen(true); }}
      />

      <AddSupplierModal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} onAdd={(d) => createMutation.mutate(d)} />
      <EditSupplierModal isOpen={isEditOpen} supplier={selectedSupplier} onClose={() => { setIsEditOpen(false); setSelectedSupplier(null); }} onSave={(s) => updateMutation.mutate(s)} />
      <ViewSupplierModal isOpen={isViewOpen} supplier={selectedSupplier} onClose={() => { setIsViewOpen(false); setSelectedSupplier(null); }} onCreatePO={() => navigate("/pharmacy/inventory/purchase-orders")} />
      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        onClose={() => { setIsDeleteOpen(false); setSelectedSupplier(null); }}
        onConfirm={() => selectedSupplier && deleteMutation.mutate(selectedSupplier.id)}
        title="Delete Supplier"
        description="Are you sure you want to remove this supplier?"
      />
    </div>
  );
}

export default SuppliersPage;
