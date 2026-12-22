/**
 * @file PharmacistStockManagement.tsx
 * @description Pharmacist stock inventory view wired cleanly to PostgreSQL `/clinic/pharmacy/*`.
 *
 * @module features/pharmacist-portal/inventory/components/PharmacistStockManagement
 */

import React, { useState } from "react";
import { Package, Barcode, AlertTriangle, XCircle, SlidersHorizontal, Search } from "lucide-react";
import { Button, Input, Label, Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, toast } from "@elovira/ui";
import { useAdjustPharmacyStock, usePharmacyInventory, type PharmacyItem } from "@/lib/hooks/use-pharmacy";
import { formatCategoryLabel } from "@/lib/display-labels";

export const PharmacistStockManagement: React.FC = () => {
  const { data: items = [], isLoading } = usePharmacyInventory();
  const adjustStock = useAdjustPharmacyStock();
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<PharmacyItem | null>(null);
  const [adjType, setAdjType] = useState<"add" | "remove" | "set">("add");
  const [qty, setQty] = useState("10");
  const [reason, setReason] = useState("");

  const filtered = items.filter(
    (i) => !search || i.name.toLowerCase().includes(search.toLowerCase()) || (i.sku || "").toLowerCase().includes(search.toLowerCase()),
  );

  const totalValue = items.reduce((s, i) => s + Number(i.stock || 0) * Number(i.unitPrice || 0), 0);
  const lowCount = items.filter((i) => i.stock > 0 && i.stock <= i.reorderLevel).length;
  const outCount = items.filter((i) => i.stock <= 0).length;

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    try {
      await adjustStock.mutateAsync({ itemId: selected.id, quantity: Number(qty) || 0, adjustmentType: adjType, reason });
      toast.success("Stock adjusted");
      setSelected(null);
      setReason("");
    } catch {
      toast.error("Failed to adjust stock");
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">Stock Management</h1>
        <p className="text-xs text-slate-500">Live pharmacy inventory balances and adjustments</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs p-4 flex items-center justify-between">
          <div><p className="text-slate-500 mb-1">Total Value</p><h2 className="text-2xl font-bold">${totalValue.toLocaleString("en-US", { maximumFractionDigits: 2 })}</h2></div>
          <Package className="w-6 h-6 text-primary" />
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs p-4 flex items-center justify-between">
          <div><p className="text-slate-500 mb-1">Total SKUs</p><h2 className="text-2xl font-bold">{items.length}</h2></div>
          <Barcode className="w-6 h-6 text-sky-600" />
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs p-4 flex items-center justify-between">
          <div><p className="text-slate-500 mb-1">Low Stock</p><h2 className="text-2xl font-bold">{lowCount}</h2></div>
          <AlertTriangle className="w-6 h-6 text-amber-600" />
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs p-4 flex items-center justify-between">
          <div><p className="text-slate-500 mb-1">Out of Stock</p><h2 className="text-2xl font-bold">{outCount}</h2></div>
          <XCircle className="w-6 h-6 text-rose-600" />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs shadow-xs">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800">
          <div className="relative max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search medication or SKU..." className="pl-8 h-8 text-xs rounded-xs" />
          </div>
        </div>
        <Table className="text-xs">
          <TableHeader className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
            <TableRow className="hover:bg-transparent">
              <TableHead className="px-4 py-3 h-auto font-semibold">SKU</TableHead>
              <TableHead className="px-4 py-3 h-auto font-semibold">Medication</TableHead>
              <TableHead className="px-4 py-3 h-auto font-semibold">Category</TableHead>
              <TableHead className="px-4 py-3 h-auto font-semibold">Stock</TableHead>
              <TableHead className="px-4 py-3 h-auto font-semibold">Reorder</TableHead>
              <TableHead className="px-4 py-3 h-auto font-semibold text-right">Adjust</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="px-4 py-6 text-center text-slate-400">{isLoading ? "Loading stock..." : "No inventory items found."}</TableCell></TableRow>
            ) : (
              filtered.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="px-4 py-3 font-mono text-slate-500">{item.sku || item.id}</TableCell>
                  <TableCell className="px-4 py-3 font-semibold">{item.name}</TableCell>
                  <TableCell className="px-4 py-3">{formatCategoryLabel(item.category)}</TableCell>
                  <TableCell className="px-4 py-3 font-semibold">{item.stock}</TableCell>
                  <TableCell className="px-4 py-3">{item.reorderLevel}</TableCell>
                  <TableCell className="px-4 py-3 text-right">
                    <Button size="sm" variant="outline" onClick={() => setSelected(item)} className="h-7 text-xs">
                      <SlidersHorizontal className="w-3 h-3 mr-1" /> Adjust
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle className="text-base font-bold">Adjust Stock — {selected?.name}</DialogTitle></DialogHeader>
          <form onSubmit={handleAdjust} className="space-y-3 text-xs">
            <div>
              <Label>Type</Label>
              <Select value={adjType} onValueChange={(v) => setAdjType(v as "add" | "remove" | "set")}>
                <SelectTrigger className="h-8 text-xs mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="add">Stock In (+)</SelectItem>
                  <SelectItem value="remove">Stock Out (-)</SelectItem>
                  <SelectItem value="set">Set Balance</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Quantity</Label><Input type="number" min="0" value={qty} onChange={(e) => setQty(e.target.value)} className="h-8 text-xs mt-1" required /></div>
            <div><Label>Reason</Label><Input value={reason} onChange={(e) => setReason(e.target.value)} className="h-8 text-xs mt-1" /></div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setSelected(null)}>Cancel</Button>
              <Button type="submit" size="sm" disabled={adjustStock.isPending} className="bg-primary text-white">Apply</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
