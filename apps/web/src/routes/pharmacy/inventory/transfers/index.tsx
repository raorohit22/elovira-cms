/**
 * @file index.tsx
 * @description Pharmacy Inventory - Live Stock Transfers wired to PostgreSQL `/clinic/pharmacy/transfers`.
 * @module routes/pharmacy/transfers/index
 */

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { AnimatedIcon } from "@elovira/ui/icons";
import { PageHeader } from "@/components/common/PageHeader";
import { Button, toast } from "@elovira/ui";
import { TransferStockModal } from "@/features/inventory/components/TransferStockModal";
import { TransfersTableView } from "@/features/inventory/components/TransfersTableView";
import { ViewTransferModal } from "@/features/inventory/components/ViewTransferModal";
import type {
  NewTransferFormData,
  StockLocation,
  StockTransfer,
  TransferStatus,
} from "@/features/inventory/types/inventory";
import { apiClient } from "@/lib/api-client";

function adaptApiTransfer(r: Record<string, unknown>): StockTransfer {
  const locMap: Record<string, StockLocation> = {
    "wh-central": "Main Pharmacy",
    "wh-emergency": "Ward Store",
    "wh-opd-disp": "Ward Store",
    "wh-icu-station": "ICU Store",
    "wh-surgical": "OT Store",
  };
  const fromRaw = String(r.fromLocation ?? "Main Pharmacy");
  const toRaw = String(r.toLocation ?? "Ward Store");
  const statusRaw = String(r.status ?? "Pending");
  const status: TransferStatus =
    statusRaw.includes("Transit") ? "In Transit" :
    statusRaw.includes("Complet") ? "Completed" :
    statusRaw.includes("Cancel") ? "Cancelled" : "Pending";
  return {
    id: String(r.id),
    transferId: String(r.transferId ?? r.id),
    medicineName: String(r.medicineName ?? "Medication"),
    fromLocation: locMap[fromRaw.toLowerCase()] || (fromRaw as StockLocation),
    toLocation: locMap[toRaw.toLowerCase()] || (toRaw as StockLocation),
    quantity: Number(r.quantity ?? 0),
    date: String(r.date ?? "-"),
    priority: "Routine",
    status,
    notes: String(r.notes ?? ""),
  };
}

function TransfersPage() {
  const qc = useQueryClient();
  const { data: apiData = [] } = useQuery<Record<string, unknown>[]>({
    queryKey: ["pharmacy", "transfers"],
    queryFn: () => apiClient.get("/clinic/pharmacy/transfers"),
  });

  const transfers = useMemo<StockTransfer[]>(
    () => (Array.isArray(apiData) ? apiData.map(adaptApiTransfer) : []),
    [apiData],
  );

  const [isNewOpen, setIsNewOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedTransfer, setSelectedTransfer] = useState<StockTransfer | null>(null);

  const createTransfer = useMutation({
    mutationFn: (d: NewTransferFormData) =>
      apiClient.post("/clinic/pharmacy/transfers", {
        sourceStoreId: d.fromLocation,
        targetStoreId: d.toLocation,
        itemCode: d.medicineName,
        requestedQty: Number(d.quantity || 1),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pharmacy", "transfers"] });
      toast.success("Stock transfer created");
    },
    onError: () => toast.error("Failed to initiate stock transfer"),
  });

  const pendingCount = transfers.filter((t) => t.status === "Pending").length;
  const inTransitCount = transfers.filter((t) => t.status === "In Transit").length;
  const deliveredCount = transfers.filter((t) => t.status === "Completed").length;

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title=""
        breadcrumb={[{ title: "Pharmacy & Inventory", path: "#" }, { title: "Inventory", path: "#" }, { title: "Stock Transfers" }]}
        actions={
          <Button size="sm" onClick={() => setIsNewOpen(true)} className="rounded-sm bg-primary text-white text-xs">
            <Plus className="w-4 h-4 mr-1.5" /> New Transfer
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div data-icon-trigger="true" className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between">
          <div><p className="text-xs text-slate-500 mb-1">Pending Transfer</p><h2 className="text-2xl font-bold">{pendingCount}</h2></div>
          <div className="w-10 h-10 rounded-xs border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center"><AnimatedIcon name="inbox_requests" size={22} /></div>
        </div>
        <div data-icon-trigger="true" className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between">
          <div><p className="text-xs text-slate-500 mb-1">In Transit</p><h2 className="text-2xl font-bold">{inTransitCount}</h2></div>
          <div className="w-10 h-10 rounded-xs border border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 flex items-center justify-center"><AnimatedIcon name="transfers" size={22} /></div>
        </div>
        <div data-icon-trigger="true" className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between">
          <div><p className="text-xs text-slate-500 mb-1">Delivered</p><h2 className="text-2xl font-bold">{deliveredCount}</h2></div>
          <div className="w-10 h-10 rounded-xs border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center"><AnimatedIcon name="inventory" size={22} /></div>
        </div>
        <div data-icon-trigger="true" className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between">
          <div><p className="text-xs text-slate-500 mb-1">Locations</p><h2 className="text-2xl font-bold">4</h2></div>
          <div className="w-10 h-10 rounded-xs border border-primary/30 bg-primary/10 flex items-center justify-center"><AnimatedIcon name="branches" size={22} /></div>
        </div>
      </div>

      <TransfersTableView transfers={transfers} onView={(t) => { setSelectedTransfer(t); setIsViewOpen(true); }} />
      <TransferStockModal isOpen={isNewOpen} onClose={() => setIsNewOpen(false)} onTransfer={(d) => createTransfer.mutate(d)} />
      <ViewTransferModal
        isOpen={isViewOpen}
        transfer={selectedTransfer}
        onClose={() => { setIsViewOpen(false); setSelectedTransfer(null); }}
      />
    </div>
  );
}

export default TransfersPage;
