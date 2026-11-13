/**
 * @file PharmacistStockManagement.tsx
 * @description Pharmacist stock inventory management with adjustment modal matching pharmacist-stock-management.html.
 *
 * @module features/pharmacist-portal/inventory/components/PharmacistStockManagement
 */

import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Package,
  Barcode,
  AlertTriangle,
  XCircle,
  ArrowRightLeft,
  SlidersHorizontal,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

interface StockRecord {
  sku: string;
  name: string;
  batch: string;
  category: string;
  currentStock: number;
  reorderPoint: number;
  unitCost: number;
  totalValue: number;
  status: "Adequate" | "Low Stock" | "Out of Stock";
}

const STOCK_ITEMS: StockRecord[] = [
  {
    sku: "SKU-9921",
    name: "Paracetamol 500mg",
    batch: "PCM-2025-A",
    category: "Tablet",
    currentStock: 340,
    reorderPoint: 50,
    unitCost: 5.5,
    totalValue: 1870.0,
    status: "Adequate",
  },
  {
    sku: "SKU-9844",
    name: "Amoxicillin 250mg",
    batch: "AX-2201",
    category: "Capsule",
    currentStock: 12,
    reorderPoint: 40,
    unitCost: 12.0,
    totalValue: 144.0,
    status: "Low Stock",
  },
  {
    sku: "SKU-9710",
    name: "Cough Syrup 100ml",
    batch: "CS-0091",
    category: "Syrup",
    currentStock: 198,
    reorderPoint: 30,
    unitCost: 8.25,
    totalValue: 1633.5,
    status: "Adequate",
  },
  {
    sku: "SKU-9635",
    name: "Ibuprofen 400mg",
    batch: "IB-0042",
    category: "Tablet",
    currentStock: 8,
    reorderPoint: 30,
    unitCost: 6.0,
    totalValue: 48.0,
    status: "Low Stock",
  },
  {
    sku: "SKU-9502",
    name: "Insulin Regular 100IU",
    batch: "IN-0045",
    category: "Injectable",
    currentStock: 96,
    reorderPoint: 20,
    unitCost: 45.0,
    totalValue: 4320.0,
    status: "Adequate",
  },
  {
    sku: "SKU-9411",
    name: "Ceftriaxone 1g",
    batch: "CF-8821",
    category: "Injectable",
    currentStock: 0,
    reorderPoint: 25,
    unitCost: 22.0,
    totalValue: 0.0,
    status: "Out of Stock",
  },
];

export const PharmacistStockManagement: React.FC = () => {
  const [stock, setStock] = useState<StockRecord[]>(STOCK_ITEMS);
  const [search, setSearch] = useState("");
  const [adjustingItem, setAdjustingItem] = useState<StockRecord | null>(null);
  const [adjustedQty, setAdjustedQty] = useState("");
  const [reason, setReason] = useState("Damaged Goods");

  const filtered = stock.filter(
    (item) =>
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.sku.toLowerCase().includes(search.toLowerCase()) ||
      item.batch.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustingItem) return;
    const newQty = parseInt(adjustedQty) || 0;
    setStock((prev) =>
      prev.map((s) =>
        s.sku === adjustingItem.sku
          ? {
              ...s,
              currentStock: newQty,
              totalValue: newQty * s.unitCost,
              status:
                newQty > s.reorderPoint
                  ? "Adequate"
                  : newQty > 0
                    ? "Low Stock"
                    : "Out of Stock",
            }
          : s
      )
    );
    toast.success(`Stock level for ${adjustingItem.name} adjusted to ${newQty} (${reason})`);
    setAdjustingItem(null);
  };

  const getStatusBadge = (status: StockRecord["status"]) => {
    switch (status) {
      case "Adequate":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            Adequate
          </span>
        );
      case "Low Stock":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
            Low Stock
          </span>
        );
      case "Out of Stock":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800">
            Out of Stock
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Total Stock Value</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-0">$86,420</h2>
          </div>
          <div className="w-10 h-10 rounded-xs bg-primary/10 text-primary flex items-center justify-center">
            <Package className="w-5 h-5" />
          </div>
        </div>
        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Total SKUs</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-0">1,248</h2>
          </div>
          <div className="w-10 h-10 rounded-xs bg-sky-50 dark:bg-sky-950/40 text-sky-600 flex items-center justify-center">
            <Barcode className="w-5 h-5" />
          </div>
        </div>
        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Low Stock Items</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-0">18</h2>
          </div>
          <div className="w-10 h-10 rounded-xs bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Out of Stock</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-0">6</h2>
          </div>
          <div className="w-10 h-10 rounded-xs bg-rose-50 dark:bg-rose-950/40 text-rose-600 flex items-center justify-center">
            <XCircle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Search and Action Bar */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <Input
              type="text"
              placeholder="Search SKU, medicine, batch..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8 pl-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 bg-transparent"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
            >
              <Link to="/pharmacist-transfers">
                <ArrowRightLeft className="w-3.5 h-3.5 mr-1" /> Transfer Stock
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Stock Table */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">SKU &amp; Medicine</th>
                <th className="py-3 px-4">Batch No.</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Unit Cost</th>
                <th className="py-3 px-4">Current Stock</th>
                <th className="py-3 px-4">Reorder Point</th>
                <th className="py-3 px-4">Total Value</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((item) => (
                <tr key={item.sku} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4">
                    <p className="font-semibold text-slate-900 dark:text-slate-100 mb-0">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-slate-400 font-mono mb-0">{item.sku}</p>
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-700 dark:text-slate-300">
                    {item.batch}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                    {item.category}
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100">
                    ${item.unitCost.toFixed(2)}
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-slate-100">
                    {item.currentStock}
                  </td>
                  <td className="py-3 px-4 text-slate-500">
                    {item.reorderPoint}
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100">
                    ${item.totalValue.toFixed(2)}
                  </td>
                  <td className="py-3 px-4">{getStatusBadge(item.status)}</td>
                  <td className="py-3 px-4 text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setAdjustingItem(item);
                        setAdjustedQty(String(item.currentStock));
                      }}
                      className="h-7 px-2.5 text-xs rounded-xs border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5 mr-1" /> Adjust
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Adjust Stock Dialog */}
      <Dialog open={!!adjustingItem} onOpenChange={() => setAdjustingItem(null)}>
        <DialogContent className="max-w-md rounded-xs p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
              Adjust Stock: {adjustingItem?.name}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleAdjustSubmit} className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xs border border-slate-200 dark:border-slate-700">
              <div>
                <span className="text-slate-400 block">SKU:</span>
                <span className="font-semibold text-slate-900 dark:text-slate-100">{adjustingItem?.sku}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Batch:</span>
                <span className="font-semibold text-slate-900 dark:text-slate-100">{adjustingItem?.batch}</span>
              </div>
            </div>

            <div>
              <Label className="text-xs">Physical Count / New Quantity *</Label>
              <Input
                type="number"
                value={adjustedQty}
                onChange={(e) => setAdjustedQty(e.target.value)}
                required
                className="h-8 text-xs rounded-xs mt-1"
              />
            </div>

            <div>
              <Label className="text-xs">Reason for Adjustment</Label>
              <Select value={reason} onValueChange={setReason}>
                <SelectTrigger className="h-8 text-xs rounded-xs mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xs">
                  <SelectItem value="Physical Audit Discrepancy">Physical Audit Discrepancy</SelectItem>
                  <SelectItem value="Damaged Goods">Damaged Goods</SelectItem>
                  <SelectItem value="Internal Clinic Transfer">Internal Clinic Transfer</SelectItem>
                  <SelectItem value="Supplier Return">Supplier Return</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <DialogFooter className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setAdjustingItem(null)}
                className="h-8 text-xs rounded-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="h-8 text-xs rounded-xs bg-primary text-white"
              >
                Save Adjustment
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
