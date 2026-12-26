/**
 * @file index.tsx
 * @description Pharmacy Inventory - Stock Management route component wired to PostgreSQL `/clinic/pharmacy/*`.
 *
 * @module routes/pharmacy/stock-management/index
 */

import { useState, useMemo } from "react";
import { ArrowRightLeft, SlidersHorizontal } from "lucide-react";
import { AnimatedIcon } from "@elovira/ui/icons";
import { PageHeader } from "@/components/common/PageHeader";
import { Button, toast } from "@elovira/ui";
import { StockLevelsChart } from "@/features/inventory/components/StockLevelsChart";
import { StockTableView } from "@/features/inventory/components/StockTableView";
import { AdjustStockModal } from "@/features/inventory/components/AdjustStockModal";
import { TransferStockModal } from "@/features/inventory/components/TransferStockModal";
import {
  useAdjustPharmacyStock,
  useCreateTransfer,
  usePharmacyInventory,
} from "@/lib/hooks/use-pharmacy";
import type {
  StockItem,
  StockStatus,
  AdjustStockFormData,
  NewTransferFormData,
} from "@/features/inventory/types/inventory";

function StockManagementPage() {
  const { data: apiData = [] } = usePharmacyInventory();
  const adjustStock = useAdjustPharmacyStock();
  const createTransfer = useCreateTransfer();

  const stockItems = useMemo<StockItem[]>(
    () =>
      apiData.map((item) => {
        const availableQty = Number(item.stock ?? 0);
        const reorderLevel = Number(item.reorderLevel ?? 10);
        const status: StockStatus =
          availableQty <= 0 ? "Out of Stock" : availableQty <= reorderLevel ? "Low Stock" : "In Stock";
        return {
          id: item.id,
          medicineName: item.name,
          category: item.category || "General",
          location: "Main Pharmacy",
          availableQty,
          reorderLevel,
          lastUpdated: item.expiryDate || "Active",
          status,
          sku: item.sku || item.id,
          unitPrice: Number(item.unitPrice ?? 0),
        };
      }),
    [apiData],
  );

  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [selectedStockItem, setSelectedStockItem] = useState<StockItem | null>(null);

  const totalStockValue = stockItems.reduce(
    (sum, item) => sum + item.availableQty * (item.unitPrice ?? 0),
    0,
  );
  const totalSKUs = stockItems.length;
  const lowStockCount = stockItems.filter((i) => i.status === "Low Stock").length;
  const outOfStockCount = stockItems.filter((i) => i.status === "Out of Stock").length;

  const handleAdjustStock = async (data: AdjustStockFormData) => {
    const matched = stockItems.find((i) => i.medicineName === data.medicineName);
    if (!matched) {
      toast.error("Medication item not found in inventory");
      return;
    }
    try {
      await adjustStock.mutateAsync({
        itemId: matched.id,
        quantity: Number(data.quantity) || 0,
        adjustmentType: data.adjustmentType === "Stock In" ? "add" : "remove",
        reason: data.notes || `${data.adjustmentType} (${data.batchNumber || "Standard"})`,
      });
      toast.success("Stock level adjusted in PostgreSQL");
    } catch {
      toast.error("Failed to adjust stock");
    }
  };

  const handleTransferStock = async (data: NewTransferFormData) => {
    const matched = stockItems.find((i) => i.medicineName === data.medicineName);
    try {
      await createTransfer.mutateAsync({
        sourceStoreId: data.fromLocation,
        targetStoreId: data.toLocation,
        itemCode: matched?.sku || data.medicineName,
        requestedQty: Number(data.quantity) || 1,
      });
      toast.success("Stock transfer recorded");
    } catch {
      toast.error("Failed to create stock transfer");
    }
  };

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title=""
        breadcrumb={[
          { title: "Pharmacy & Inventory", path: "#" },
          { title: "Inventory", path: "#" },
          { title: "Stock Management" },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsTransferModalOpen(true)}
              className="rounded-sm bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 text-xs font-medium"
            >
              <ArrowRightLeft className="w-3.5 h-3.5 mr-1.5 text-primary" />
              Transfer Stock
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setSelectedStockItem(null);
                setIsAdjustModalOpen(true);
              }}
              className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 mr-1.5" />
              Adjust Stock
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div data-icon-trigger="true" className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Total Stock Value</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              ${totalStockValue.toLocaleString("en-US", { maximumFractionDigits: 2 })}
            </h2>
          </div>
          <div className="w-10 h-10 rounded-xs border border-primary/30 bg-primary/5 flex items-center justify-center shrink-0">
            <AnimatedIcon name="accounts" size={22} />
          </div>
        </div>

        <div data-icon-trigger="true" className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Total SKUs</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {totalSKUs.toLocaleString("en-US")}
            </h2>
          </div>
          <div className="w-10 h-10 rounded-xs border border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 flex items-center justify-center shrink-0">
            <AnimatedIcon name="inventory" size={22} />
          </div>
        </div>

        <div data-icon-trigger="true" className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Low Stock Items</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{lowStockCount}</h2>
          </div>
          <div className="w-10 h-10 rounded-xs border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center shrink-0">
            <AnimatedIcon name="expiry_alerts" size={22} />
          </div>
        </div>

        <div data-icon-trigger="true" className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Out of Stock</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{outOfStockCount}</h2>
          </div>
          <div className="w-10 h-10 rounded-xs border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 flex items-center justify-center shrink-0">
            <AnimatedIcon name="critical_alerts" size={22} />
          </div>
        </div>
      </div>

      <StockLevelsChart />

      <StockTableView
        items={stockItems}
        onAdjust={(item) => {
          setSelectedStockItem(item);
          setIsAdjustModalOpen(true);
        }}
      />

      <AdjustStockModal
        isOpen={isAdjustModalOpen}
        stockItem={selectedStockItem}
        availableMedicines={stockItems.map((s) => s.medicineName)}
        onClose={() => {
          setIsAdjustModalOpen(false);
          setSelectedStockItem(null);
        }}
        onAdjust={handleAdjustStock}
      />

      <TransferStockModal
        isOpen={isTransferModalOpen}
        availableMedicines={stockItems.map((s) => s.medicineName)}
        onClose={() => setIsTransferModalOpen(false)}
        onTransfer={handleTransferStock}
      />
    </div>
  );
}

export default StockManagementPage;
