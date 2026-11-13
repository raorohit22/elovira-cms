/**
 * @file PharmacistExpiryAlerts.tsx
 * @description Drug expiration alert tracker with quarantine and disposal triggers matching pharmacist-expiry-alerts.html.
 *
 * @module features/pharmacist-portal/inventory/components/PharmacistExpiryAlerts
 */

import React, { useState } from "react";
import { AlertCircle, Clock, Search, ShieldAlert, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

interface DrugExpiryRecord {
  id: string;
  drugName: string;
  batchNumber: string;
  category: string;
  supplier: string;
  expiryDate: string;
  daysRemaining: number;
  stockQty: number;
  quarantined: boolean;
}

const INITIAL_EXPIRIES: DrugExpiryRecord[] = [
  {
    id: "EXP-101",
    drugName: "Amoxicillin 250mg",
    batchNumber: "AX-2201",
    category: "Capsule",
    supplier: "PharmaCare Ltd.",
    expiryDate: "10 May 2025",
    daysRemaining: 5,
    stockQty: 12,
    quarantined: false,
  },
  {
    id: "EXP-102",
    drugName: "Ibuprofen 400mg",
    batchNumber: "IN-0042",
    category: "Tablet",
    supplier: "MedSupply Co.",
    expiryDate: "17 May 2025",
    daysRemaining: 12,
    stockQty: 8,
    quarantined: false,
  },
  {
    id: "EXP-103",
    drugName: "Cough Syrup 100ml",
    batchNumber: "CS-0091",
    category: "Syrup",
    supplier: "Wellness Distributors",
    expiryDate: "19 May 2025",
    daysRemaining: 14,
    stockQty: 24,
    quarantined: false,
  },
  {
    id: "EXP-104",
    drugName: "Insulin Regular 100IU",
    batchNumber: "IN-0045",
    category: "Injectable",
    supplier: "Pharma Distributors",
    expiryDate: "02 Jun 2025",
    daysRemaining: 28,
    stockQty: 15,
    quarantined: false,
  },
  {
    id: "EXP-105",
    drugName: "Doxycycline 100mg",
    batchNumber: "DX-1102",
    category: "Capsule",
    supplier: "MedSupply Co.",
    expiryDate: "28 Apr 2025",
    daysRemaining: -7,
    stockQty: 6,
    quarantined: true,
  },
];

export const PharmacistExpiryAlerts: React.FC = () => {
  const [records, setRecords] = useState<DrugExpiryRecord[]>(INITIAL_EXPIRIES);
  const [search, setSearch] = useState("");

  const handleQuarantine = (id: string) => {
    setRecords((prev) =>
      prev.map((r) => (r.id === id ? { ...r, quarantined: !r.quarantined } : r))
    );
    toast.info("Stock quarantine status toggled and logged.");
  };

  const handleDispose = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
    toast.success("Expired batch removed from inventory for biomedical disposal.");
  };

  const filtered = records.filter(
    (r) =>
      r.drugName.toLowerCase().includes(search.toLowerCase()) ||
      r.batchNumber.toLowerCase().includes(search.toLowerCase()) ||
      r.supplier.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">&le; 7 Days Remaining</p>
            <h2 className="text-2xl font-bold text-rose-600 dark:text-rose-400 mb-0">1</h2>
          </div>
          <div className="w-10 h-10 rounded-xs bg-rose-50 dark:bg-rose-950/40 text-rose-600 flex items-center justify-center">
            <AlertCircle className="w-5 h-5" />
          </div>
        </div>
        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">&le; 15 Days Remaining</p>
            <h2 className="text-2xl font-bold text-amber-600 dark:text-amber-400 mb-0">2</h2>
          </div>
          <div className="w-10 h-10 rounded-xs bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>
        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">&le; 30 Days Remaining</p>
            <h2 className="text-2xl font-bold text-sky-600 dark:text-sky-400 mb-0">1</h2>
          </div>
          <div className="w-10 h-10 rounded-xs bg-sky-50 dark:bg-sky-950/40 text-sky-600 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>
        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Quarantined Stock</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-0">1</h2>
          </div>
          <div className="w-10 h-10 rounded-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center">
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex items-center justify-between">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <Input
            type="text"
            placeholder="Search drug, batch, or vendor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-8 pl-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 bg-transparent"
          />
        </div>
      </div>

      {/* Expiry Alerts Table */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Medicine &amp; Batch</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Supplier</th>
                <th className="py-3 px-4">Expiry Date</th>
                <th className="py-3 px-4">Remaining</th>
                <th className="py-3 px-4">Units in Stock</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4">
                    <p className="font-semibold text-slate-900 dark:text-slate-100 mb-0">
                      {item.drugName}
                    </p>
                    <p className="text-[11px] text-slate-400 font-mono mb-0">{item.batchNumber}</p>
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                    {item.category}
                  </td>
                  <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
                    {item.supplier}
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-200">
                    {item.expiryDate}
                  </td>
                  <td className="py-3 px-4">
                    {item.daysRemaining < 0 ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300">
                        Expired
                      </span>
                    ) : item.daysRemaining <= 7 ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200">
                        {item.daysRemaining} Days
                      </span>
                    ) : item.daysRemaining <= 15 ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200">
                        {item.daysRemaining} Days
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 border border-sky-200">
                        {item.daysRemaining} Days
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-slate-100">
                    {item.stockQty}
                  </td>
                  <td className="py-3 px-4">
                    {item.quarantined ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-xs text-[11px] bg-rose-50 text-rose-600 font-semibold border border-rose-200">
                        Quarantined
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-xs text-[11px] bg-slate-100 text-slate-600 font-medium">
                        Active Stock
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuarantine(item.id)}
                        className="h-7 px-2 text-xs rounded-xs border-slate-200 dark:border-slate-700"
                      >
                        {item.quarantined ? "Unquarantine" : "Quarantine"}
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDispose(item.id)}
                        className="h-7 px-2 text-xs rounded-xs"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
