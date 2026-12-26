/**
 * @file index.tsx
 * @description Pharmacy & Inventory - Live Medicines registry backed by PostgreSQL `/clinic/pharmacy/medicines`.
 * @module routes/pharmacy/medicines/index
 */

import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { AnimatedIcon } from "@elovira/ui/icons";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { PageHeader } from "@/components/common/PageHeader";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { Button, toast } from "@elovira/ui";
import { AddMedicineModal } from "@/features/pharmacy/components/AddMedicineModal";
import { EditMedicineModal } from "@/features/pharmacy/components/EditMedicineModal";
import { MedicineTableView } from "@/features/pharmacy/components/MedicineTableView";
import { ViewMedicineModal } from "@/features/pharmacy/components/ViewMedicineModal";
import type {
  Medicine,
  MedicineCategory,
  MedicineFormData,
  MedicineStatus,
} from "@/features/pharmacy/types/medicine";
import { apiClient } from "@/lib/api-client";
import { usePharmacyInventory } from "@/lib/hooks/use-pharmacy";

function adaptApiPharmacyStock(item: Record<string, unknown>): Medicine {
  const stock = Number(item.currentStock ?? item.stock ?? item.quantity ?? 0);
  const reorderLevel = Number(item.reorderLevel ?? 10);
  const status: MedicineStatus =
    stock <= 0 ? "Out of Stock" : stock <= reorderLevel ? "Low Stock" : "In Stock";

  const categories: MedicineCategory[] = [
    "Tablet", "Capsule", "Syrup", "Injectable", "Ointment", "Drops", "Inhaler",
  ];
  const catRaw = String(item.category ?? item.dosageForm ?? "Tablet");
  const category = (categories.find((c) => c.toLowerCase() === catRaw.toLowerCase()) ?? "Tablet") as MedicineCategory;

  const batches = Array.isArray(item.batches)
    ? (item.batches as Array<Record<string, unknown>>).map((b) => ({
        id: String(b.id ?? `b-${String(item.id)}`),
        batchNumber: String(b.batchNumber ?? "LOT-DEFAULT"),
        quantity: Number(b.quantity ?? stock),
        expiryDate: String(b.expiryDate ?? "2028-12-31"),
        status: "Good" as const,
      }))
    : [];

  return {
    id: String(item.id),
    sku: String(item.sku ?? item.itemCode ?? ""),
    name: String(item.name ?? item.itemName ?? "Medication"),
    category,
    manufacturer: String(item.manufacturer ?? "Registered Pharma"),
    unitPrice: Number(item.unitPrice ?? item.price ?? 0),
    stock,
    reorderLevel,
    expiryDate: String(item.expiryDate ?? "2028-12-31"),
    description: String(item.description ?? item.genericName ?? ""),
    status,
    batches,
  };
}

function MedicinesPage() {
  const qc = useQueryClient();
  const { data: apiData = [] } = usePharmacyInventory();

  const medicines = useMemo<Medicine[]>(
    () =>
      Array.isArray(apiData)
        ? apiData.map((m) => adaptApiPharmacyStock(m as unknown as Record<string, unknown>))
        : [],
    [apiData],
  );

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);

  const createMutation = useMutation({
    mutationFn: (formData: MedicineFormData) =>
      apiClient.post("/clinic/pharmacy/medicines", {
        name: formData.name,
        dosageForm: formData.category,
        genericName: formData.description || undefined,
        unitPrice: Number(formData.unitPrice) || 0,
        stock: Number(formData.stock) || 0,
        reorderLevel: Number(formData.reorderLevel) || 10,
        expiryDate: formData.expiryDate,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pharmacy"] });
      toast.success("Medicine added to formulary");
    },
    onError: () => toast.error("Failed to create medicine"),
  });

  const updateMutation = useMutation({
    mutationFn: (updated: Medicine) =>
      apiClient.patch(`/clinic/pharmacy/medicines/${updated.id}`, {
        name: updated.name,
        dosageForm: updated.category,
        unitPrice: Number(updated.unitPrice),
        stock: Number(updated.stock),
        reorderLevel: Number(updated.reorderLevel),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pharmacy"] });
      toast.success("Medicine updated");
    },
    onError: () => toast.error("Failed to update medicine"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/clinic/pharmacy/medicines/${id}`),
    onSuccess: () => {
      setIsDeleteModalOpen(false);
      setSelectedMedicine(null);
      qc.invalidateQueries({ queryKey: ["pharmacy"] });
      toast.success("Medicine removed from active formulary");
    },
    onError: () => toast.error("Failed to remove medicine"),
  });

  const activeCount = medicines.length;
  const inStockCount = medicines.filter((m) => m.status === "In Stock").length;
  const lowStockCount = medicines.filter((m) => m.status === "Low Stock").length;
  const outOfStockCount = medicines.filter((m) => m.status === "Out of Stock").length;

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title=""
        breadcrumb={[{ title: "Pharmacy & Inventory", path: "#" }, { title: "Medicines" }]}
        actions={
          <PermissionGate permission="clinic:pharmacy:write">
            <Button size="sm" onClick={() => setIsAddModalOpen(true)} className="rounded-sm bg-primary text-white text-xs">
              <Plus className="w-4 h-4 mr-1.5" /> Add Medicine
            </Button>
          </PermissionGate>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div data-icon-trigger="true" className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Total Medicines</p>
            <h2 className="text-2xl font-bold">{activeCount}</h2>
          </div>
          <div className="w-10 h-10 rounded-xs border border-primary/30 bg-primary/5 flex items-center justify-center"><AnimatedIcon name="pharmacy" size={22} /></div>
        </div>
        <div data-icon-trigger="true" className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">In Stock</p>
            <h2 className="text-2xl font-bold">{inStockCount}</h2>
          </div>
          <div className="w-10 h-10 rounded-xs border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center"><AnimatedIcon name="inventory" size={22} /></div>
        </div>
        <div data-icon-trigger="true" className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Low Stock</p>
            <h2 className="text-2xl font-bold">{lowStockCount}</h2>
          </div>
          <div className="w-10 h-10 rounded-xs border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center"><AnimatedIcon name="expiry_alerts" size={22} /></div>
        </div>
        <div data-icon-trigger="true" className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Out of Stock</p>
            <h2 className="text-2xl font-bold">{outOfStockCount}</h2>
          </div>
          <div className="w-10 h-10 rounded-xs border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 flex items-center justify-center"><AnimatedIcon name="critical_alerts" size={22} /></div>
        </div>
      </div>

      <MedicineTableView
        medicines={medicines}
        onView={(m) => { setSelectedMedicine(m); setIsViewModalOpen(true); }}
        onEdit={(m) => { setSelectedMedicine(m); setIsEditModalOpen(true); }}
        onDelete={(m) => { setSelectedMedicine(m); setIsDeleteModalOpen(true); }}
      />

      <AddMedicineModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} onAdd={(d) => createMutation.mutate(d)} />
      <EditMedicineModal isOpen={isEditModalOpen} medicine={selectedMedicine} onClose={() => { setIsEditModalOpen(false); setSelectedMedicine(null); }} onSave={(m) => updateMutation.mutate(m)} />
      <ViewMedicineModal isOpen={isViewModalOpen} medicine={selectedMedicine} onClose={() => { setIsViewModalOpen(false); setSelectedMedicine(null); }} onEdit={(m) => { setSelectedMedicine(m); setIsEditModalOpen(true); }} />
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => { setIsDeleteModalOpen(false); setSelectedMedicine(null); }}
        onConfirm={() => selectedMedicine && deleteMutation.mutate(selectedMedicine.id)}
        title="Delete Medicine"
        description="Are you sure you want to remove this medication from the active formulary?"
      />
    </div>
  );
}

export default MedicinesPage;
