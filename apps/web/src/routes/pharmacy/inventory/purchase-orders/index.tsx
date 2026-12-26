/**
 * @file index.tsx
 * @description Pharmacy Inventory - Live Purchase Orders wired to PostgreSQL `/clinic/pharmacy/purchase-orders`.
 * @module routes/pharmacy/purchase-orders/index
 */

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { AnimatedIcon } from "@elovira/ui/icons";
import { PageHeader } from "@/components/common/PageHeader";
import { Button, toast } from "@elovira/ui";
import { NewPurchaseOrderModal } from "@/features/inventory/components/NewPurchaseOrderModal";
import { PurchaseOrderTableView } from "@/features/inventory/components/PurchaseOrderTableView";
import { ViewPurchaseOrderModal } from "@/features/inventory/components/ViewPurchaseOrderModal";
import type {
  NewPurchaseOrderFormData,
  PurchaseOrder,
  PurchaseOrderStatus,
} from "@/features/inventory/types/inventory";
import { apiClient } from "@/lib/api-client";

function adaptApiPurchaseOrder(r: Record<string, unknown>): PurchaseOrder {
  const statusRaw = String(r.status ?? "Pending Approval");
  const status: PurchaseOrderStatus =
    statusRaw.includes("Transit") ? "In Transit" :
    statusRaw.includes("Deliver") ? "Delivered" :
    statusRaw.includes("Cancel") ? "Cancelled" : "Pending Approval";
  return {
    id: String(r.id),
    orderId: String(r.orderId ?? r.po_number ?? r.id),
    supplier: String(r.supplier ?? "Supplier"),
    items: String(r.items ?? "Medical Supplies"),
    amount: Number(r.amount ?? 0),
    orderDate: String(r.orderDate ?? "-"),
    expectedDate: r.expectedDate ? String(r.expectedDate) : undefined,
    status,
    notes: String(r.notes ?? ""),
  };
}

function PurchaseOrdersPage() {
  const qc = useQueryClient();
  const { data: apiData = [] } = useQuery<Record<string, unknown>[]>({
    queryKey: ["pharmacy", "purchase-orders"],
    queryFn: () => apiClient.get("/clinic/pharmacy/purchase-orders"),
  });
  const { data: suppliers = [] } = useQuery<Array<{ id: string; name: string }>>({
    queryKey: ["pharmacy", "suppliers"],
    queryFn: () => apiClient.get("/clinic/pharmacy/suppliers"),
  });

  const orders = useMemo<PurchaseOrder[]>(
    () => (Array.isArray(apiData) ? apiData.map(adaptApiPurchaseOrder) : []),
    [apiData],
  );

  const [isNewOpen, setIsNewOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<PurchaseOrder | null>(null);

  const createPO = useMutation({
    mutationFn: (data: NewPurchaseOrderFormData) => {
      const matched = suppliers.find((s) => s.name === data.supplier) || suppliers[0];
      if (!matched) {
        throw new Error("Register at least one supplier before creating a purchase order");
      }
      return apiClient.post("/clinic/pharmacy/purchase-orders", {
        supplierId: matched.id,
        deliveryDeadline: data.expectedDate,
        lines: [
          {
            itemCode: `MED-${Date.now().toString().slice(-4)}`,
            itemName: data.medicineName || data.items,
            qty: Number(data.quantity || 1),
            unitPrice: Number(data.unitCost || data.amount || 0),
          },
        ],
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pharmacy", "purchase-orders"] });
      toast.success("Purchase order created");
    },
    onError: (err) => toast.error((err as Error).message || "Failed to create purchase order"),
  });

  const pendingCount = orders.filter((o) => o.status === "Pending Approval").length;
  const inTransitCount = orders.filter((o) => o.status === "In Transit").length;
  const deliveredCount = orders.filter((o) => o.status === "Delivered").length;
  const totalSpend = orders.reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title=""
        breadcrumb={[{ title: "Pharmacy & Inventory", path: "#" }, { title: "Inventory", path: "#" }, { title: "Purchase Orders" }]}
        actions={
          <Button size="sm" onClick={() => setIsNewOpen(true)} className="rounded-sm bg-primary text-white text-xs">
            <Plus className="w-4 h-4 mr-1.5" /> New Purchase Order
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div data-icon-trigger="true" className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between">
          <div><p className="text-xs text-slate-500 mb-1">Pending Approval</p><h2 className="text-2xl font-bold">{pendingCount}</h2></div>
          <div className="w-10 h-10 rounded-xs border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center"><AnimatedIcon name="inbox_requests" size={22} /></div>
        </div>
        <div data-icon-trigger="true" className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between">
          <div><p className="text-xs text-slate-500 mb-1">In Transit</p><h2 className="text-2xl font-bold">{inTransitCount}</h2></div>
          <div className="w-10 h-10 rounded-xs border border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 flex items-center justify-center"><AnimatedIcon name="suppliers" size={22} /></div>
        </div>
        <div data-icon-trigger="true" className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between">
          <div><p className="text-xs text-slate-500 mb-1">Delivered</p><h2 className="text-2xl font-bold">{deliveredCount}</h2></div>
          <div className="w-10 h-10 rounded-xs border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center"><AnimatedIcon name="purchase" size={22} /></div>
        </div>
        <div data-icon-trigger="true" className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between">
          <div><p className="text-xs text-slate-500 mb-1">Total Spend</p><h2 className="text-2xl font-bold">${totalSpend.toLocaleString("en-US", { maximumFractionDigits: 0 })}</h2></div>
          <div className="w-10 h-10 rounded-xs border border-primary/30 bg-primary/5 flex items-center justify-center"><AnimatedIcon name="accounts" size={22} /></div>
        </div>
      </div>

      <PurchaseOrderTableView orders={orders} onView={(o) => { setSelectedOrder(o); setIsViewOpen(true); }} />
      <NewPurchaseOrderModal isOpen={isNewOpen} onClose={() => setIsNewOpen(false)} onSubmit={(d) => createPO.mutate(d)} suppliers={suppliers} />
      <ViewPurchaseOrderModal isOpen={isViewOpen} order={selectedOrder} onClose={() => { setIsViewOpen(false); setSelectedOrder(null); }} />
    </div>
  );
}

export default PurchaseOrdersPage;
