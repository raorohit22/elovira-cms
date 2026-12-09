/**
 * @file index.tsx
 * @description Pharmacy Inventory - Expiry Alerts route component wired to PostgreSQL `/clinic/pharmacy/expiry-alerts`.
 *
 * @module routes/pharmacy/expiry-alerts/index
 */

import { useNavigate } from "react-router";
import { useState, useMemo } from "react";
import { Package, XCircle, AlertTriangle, CalendarClock, DollarSign } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@elovira/ui";
import { ExpiryAlertsTableView } from "@/features/inventory/components/ExpiryAlertsTableView";
import { WriteOffModal } from "@/features/inventory/components/WriteOffModal";
import {
  useAdjustPharmacyStock,
  usePharmacyExpiryAlerts,
  usePharmacyInventory,
} from "@/lib/hooks/use-pharmacy";
import type { ExpiryAlertItem, ExpiryStatus } from "@/features/inventory/types/inventory";

function toExpiryStatus(days: number): ExpiryStatus {
  if (days <= 0) return "Expired";
  if (days <= 5) return "Expiring in 5 Days";
  if (days <= 14) return "Expiring in 14 Days";
  if (days <= 28) return "Expiring in 28 Days";
  return "Good";
}

function ExpiryAlertsPage() {
  const navigate = useNavigate();
  const { data: apiData = [] } = usePharmacyExpiryAlerts();
  const { data: inventory = [] } = usePharmacyInventory();
  const adjustStock = useAdjustPharmacyStock();

  const expiryItems = useMemo<ExpiryAlertItem[]>(
    () =>
      apiData.map((r) => ({
        id: r.id,
        medicineName: r.medicineName,
        batchNumber: r.batchNumber,
        location: (r.location || "Main Pharmacy") as ExpiryAlertItem["location"],
        quantity: Number(r.quantity ?? 0),
        expiryDate: r.expiryDate,
        daysRemaining: Number(r.daysRemaining ?? 0),
        status: toExpiryStatus(Number(r.daysRemaining ?? 0)),
        unitPrice: Number(r.unitPrice ?? 0),
      })),
    [apiData],
  );

  const [isWriteOffOpen, setIsWriteOffOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<ExpiryAlertItem | null>(null);

  const expiredCount = expiryItems.filter((i) => i.daysRemaining <= 0).length;
  const expiring7Days = expiryItems.filter((i) => i.daysRemaining > 0 && i.daysRemaining <= 7).length;
  const expiring30Days = expiryItems.filter((i) => i.daysRemaining > 7 && i.daysRemaining <= 30).length;
  const totalValueAtRisk = expiryItems.reduce((acc, curr) => acc + curr.quantity * curr.unitPrice, 0);

  const handleConfirmWriteOff = async (item: ExpiryAlertItem, writtenOffQty: number) => {
    const matched = inventory.find((m) => m.name === item.medicineName);
    if (!matched) {
      toast.error("Medication record not found for stock adjustment");
      return;
    }
    try {
      await adjustStock.mutateAsync({
        itemId: matched.id,
        quantity: writtenOffQty,
        adjustmentType: "remove",
        reason: `Expired batch write-off (${item.batchNumber})`,
      });
      toast.success("Batch write-off posted to inventory");
    } catch {
      toast.error("Failed to record batch write-off");
    }
  };

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title=""
        breadcrumb={[
          { title: "Pharmacy & Inventory", path: "#" },
          { title: "Inventory", path: "#" },
          { title: "Expiry Alerts" },
        ]}
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/pharmacy/inventory/stock-management")}
            className="rounded-sm bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 text-xs font-medium"
          >
            <Package className="w-3.5 h-3.5 mr-1.5 text-primary" />
            Manage Stock
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Expired</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{expiredCount}</h2>
          </div>
          <div className="w-10 h-10 rounded-xs border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <XCircle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Expiring in 7 Days</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{expiring7Days}</h2>
          </div>
          <div className="w-10 h-10 rounded-xs border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Expiring in 30 Days</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{expiring30Days}</h2>
          </div>
          <div className="w-10 h-10 rounded-xs border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <CalendarClock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Value at Risk</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              ${totalValueAtRisk.toLocaleString("en-US", { maximumFractionDigits: 0 })}
            </h2>
          </div>
          <div className="w-10 h-10 rounded-xs border border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>
      </div>

      <ExpiryAlertsTableView
        items={expiryItems}
        onWriteOff={(item) => {
          setSelectedItem(item);
          setIsWriteOffOpen(true);
        }}
        onReorder={() => navigate("/pharmacy/inventory/purchase-orders")}
      />

      <WriteOffModal
        isOpen={isWriteOffOpen}
        item={selectedItem}
        onClose={() => {
          setIsWriteOffOpen(false);
          setSelectedItem(null);
        }}
        onConfirmWriteOff={handleConfirmWriteOff}
      />
    </div>
  );
}

export default ExpiryAlertsPage;
