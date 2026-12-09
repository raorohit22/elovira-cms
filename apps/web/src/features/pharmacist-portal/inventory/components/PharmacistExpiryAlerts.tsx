/**
 * @file PharmacistExpiryAlerts.tsx
 * @description Expiry alert tracker wired cleanly to PostgreSQL `/clinic/pharmacy/expiry-alerts`.
 *
 * @module features/pharmacist-portal/inventory/components/PharmacistExpiryAlerts
 */

import React, { useState } from "react";
import { AlertCircle, Clock, Search, ShieldAlert } from "lucide-react";
import { Button, Input } from "@elovira/ui";
import { toast } from "sonner";
import {
  useAdjustPharmacyStock,
  usePharmacyExpiryAlerts,
  usePharmacyInventory,
  type PharmacyExpiryAlertRecord,
} from "@/lib/hooks/use-pharmacy";

export const PharmacistExpiryAlerts: React.FC = () => {
  const { data: alerts = [], isLoading } = usePharmacyExpiryAlerts();
  const { data: inventory = [] } = usePharmacyInventory();
  const adjustStock = useAdjustPharmacyStock();
  const [search, setSearch] = useState("");

  const filtered = alerts.filter(
    (a) =>
      !search ||
      a.medicineName.toLowerCase().includes(search.toLowerCase()) ||
      a.batchNumber.toLowerCase().includes(search.toLowerCase()),
  );

  const handleWriteOff = async (item: PharmacyExpiryAlertRecord) => {
    const med = inventory.find((m) => m.name === item.medicineName);
    if (!med) {
      toast.error("Medication record not found");
      return;
    }
    try {
      await adjustStock.mutateAsync({
        itemId: med.id,
        quantity: item.quantity,
        adjustmentType: "remove",
        reason: `Disposed expired batch ${item.batchNumber}`,
      });
      toast.success("Batch disposed from active stock");
    } catch {
      toast.error("Failed to record disposal");
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">Expiry Alerts</h1>
        <p className="text-xs text-slate-500">Batch-level expiration monitoring across pharmacy stock</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs p-4 flex items-center justify-between">
          <div><p className="text-slate-500 mb-1">Expired</p><h2 className="text-2xl font-bold">{alerts.filter((a) => a.daysRemaining <= 0).length}</h2></div>
          <ShieldAlert className="w-6 h-6 text-rose-600" />
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs p-4 flex items-center justify-between">
          <div><p className="text-slate-500 mb-1">Within 30 Days</p><h2 className="text-2xl font-bold">{alerts.filter((a) => a.daysRemaining > 0 && a.daysRemaining <= 30).length}</h2></div>
          <Clock className="w-6 h-6 text-amber-600" />
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs p-4 flex items-center justify-between">
          <div><p className="text-slate-500 mb-1">Tracked Batches</p><h2 className="text-2xl font-bold">{alerts.length}</h2></div>
          <AlertCircle className="w-6 h-6 text-primary" />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs shadow-xs">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800">
          <div className="relative max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search batch or medication..." className="pl-8 h-8 text-xs rounded-xs" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Medication</th>
                <th className="px-4 py-3 font-semibold">Batch #</th>
                <th className="px-4 py-3 font-semibold">Expiry Date</th>
                <th className="px-4 py-3 font-semibold">Qty</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-6 text-center text-slate-400">{isLoading ? "Loading batches..." : "No expiring batches found."}</td></tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3 font-semibold">{item.medicineName}</td>
                    <td className="px-4 py-3 font-mono">{item.batchNumber}</td>
                    <td className="px-4 py-3">{item.expiryDate}</td>
                    <td className="px-4 py-3">{item.quantity}</td>
                    <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-xs text-[10px] font-semibold bg-amber-500/10 text-amber-600">{item.status}</span></td>
                    <td className="px-4 py-3 text-right">
                      <Button size="sm" variant="outline" onClick={() => handleWriteOff(item)} className="h-7 text-xs text-rose-600">Dispose</Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
