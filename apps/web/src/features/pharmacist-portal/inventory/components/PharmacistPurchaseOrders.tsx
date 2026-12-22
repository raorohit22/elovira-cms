/**
 * @file PharmacistPurchaseOrders.tsx
 * @description Pharmacist purchase order workflow wired to `/clinic/pharmacy/purchase-orders`.
 *
 * @module features/pharmacist-portal/inventory/components/PharmacistPurchaseOrders
 */

import React, { useState } from "react";
import { CheckCircle2, Clock, Plus, Search, Truck } from "lucide-react";
import { Button, Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, Input, Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, toast } from "@elovira/ui";
import {
  usePharmacyInventory,
  usePharmacyPurchaseOrders,
  usePharmacySuppliers,
  usePurchaseOrderMutations,
} from "@/lib/hooks/use-pharmacy";
import { formatStatusText } from "@/lib/display-labels";

export const PharmacistPurchaseOrders: React.FC = () => {
  const { data: orders = [], isLoading } = usePharmacyPurchaseOrders();
  const { data: suppliers = [] } = usePharmacySuppliers();
  const { data: inventory = [] } = usePharmacyInventory();
  const { createPurchaseOrder, updatePurchaseOrderStatus } = usePurchaseOrderMutations();

  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [supplierId, setSupplierId] = useState("");
  const [itemName, setItemName] = useState("");
  const [qty, setQty] = useState("100");
  const [unitPrice, setUnitPrice] = useState("1.50");

  const filtered = orders.filter(
    (o) => !search || o.orderId.toLowerCase().includes(search.toLowerCase()) || o.supplier.toLowerCase().includes(search.toLowerCase()),
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const sid = supplierId || suppliers[0]?.id;
    const med = inventory.find((m) => m.name === itemName) || inventory[0];
    if (!sid || !med) {
      toast.error("Please select supplier and medication");
      return;
    }
    try {
      await createPurchaseOrder.mutateAsync({
        supplierId: sid,
        lines: [{ itemCode: med.sku || med.id, itemName: med.name, qty: Number(qty) || 1, unitPrice: Number(unitPrice) || med.unitPrice || 1 }],
      });
      toast.success("Purchase order created");
      setIsOpen(false);
    } catch {
      toast.error("Failed to create purchase order");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">Purchase Orders</h1>
          <p className="text-xs text-slate-500">Vendor procurement and delivery verification</p>
        </div>
        <Button onClick={() => setIsOpen(true)} size="sm" className="h-8 text-xs font-semibold rounded-sm bg-primary text-white">
          <Plus className="w-3.5 h-3.5 mr-1" /> New Purchase Order
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs p-4 flex items-center justify-between">
          <div><p className="text-slate-500 mb-1">Pending</p><h2 className="text-2xl font-bold">{orders.filter((o) => o.status.includes("Pending")).length}</h2></div>
          <Clock className="w-6 h-6 text-amber-600" />
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs p-4 flex items-center justify-between">
          <div><p className="text-slate-500 mb-1">In Transit</p><h2 className="text-2xl font-bold">{orders.filter((o) => o.status.includes("Transit")).length}</h2></div>
          <Truck className="w-6 h-6 text-blue-600" />
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs p-4 flex items-center justify-between">
          <div><p className="text-slate-500 mb-1">Delivered</p><h2 className="text-2xl font-bold">{orders.filter((o) => o.status === "Delivered").length}</h2></div>
          <CheckCircle2 className="w-6 h-6 text-emerald-600" />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs shadow-xs">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800">
          <div className="relative max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search PO # or supplier..." className="pl-8 h-8 text-xs rounded-xs" />
          </div>
        </div>
        <Table className="text-xs">
          <TableHeader className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
            <TableRow className="hover:bg-transparent">
              <TableHead className="px-4 py-3 h-auto font-semibold">PO #</TableHead>
              <TableHead className="px-4 py-3 h-auto font-semibold">Supplier</TableHead>
              <TableHead className="px-4 py-3 h-auto font-semibold">Items</TableHead>
              <TableHead className="px-4 py-3 h-auto font-semibold">Amount</TableHead>
              <TableHead className="px-4 py-3 h-auto font-semibold">Status</TableHead>
              <TableHead className="px-4 py-3 h-auto font-semibold text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="px-4 py-6 text-center text-slate-400">{isLoading ? "Loading POs..." : "No purchase orders found."}</TableCell></TableRow>
            ) : (
              filtered.map((o) => (
                <TableRow key={o.id}>
                  <TableCell className="px-4 py-3 font-mono font-semibold">{o.orderId}</TableCell>
                  <TableCell className="px-4 py-3">{o.supplier}</TableCell>
                  <TableCell className="px-4 py-3">{o.items}</TableCell>
                  <TableCell className="px-4 py-3 font-semibold">${Number(o.amount || 0).toFixed(2)}</TableCell>
                  <TableCell className="px-4 py-3"><span className="px-2 py-0.5 rounded-xs text-[10px] font-semibold bg-primary/10 text-primary">{formatStatusText(o.status)}</span></TableCell>
                  <TableCell className="px-4 py-3 text-right">
                    {o.status !== "Delivered" && (
                      <Button size="sm" variant="outline" onClick={() => updatePurchaseOrderStatus.mutate({ id: o.id, status: "DELIVERED" })} className="h-7 text-xs">
                        Mark Delivered
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle className="text-base font-bold">New Purchase Order</DialogTitle></DialogHeader>
          <form onSubmit={handleCreate} className="space-y-3 text-xs">
            <div>
              <Label>Supplier</Label>
              <Select value={supplierId || suppliers[0]?.id || ""} onValueChange={setSupplierId}>
                <SelectTrigger className="h-8 text-xs mt-1"><SelectValue placeholder="Select supplier" /></SelectTrigger>
                <SelectContent>{suppliers.map((s) => (<SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>))}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>Medication</Label>
              <Select value={itemName || inventory[0]?.name || ""} onValueChange={setItemName}>
                <SelectTrigger className="h-8 text-xs mt-1"><SelectValue placeholder="Select medication" /></SelectTrigger>
                <SelectContent>{inventory.map((m) => (<SelectItem key={m.id} value={m.name}>{m.name}</SelectItem>))}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Quantity</Label><Input type="number" min="1" value={qty} onChange={(e) => setQty(e.target.value)} className="h-8 text-xs mt-1" required /></div>
              <div><Label>Unit Cost ($)</Label><Input type="number" step="0.01" value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} className="h-8 text-xs mt-1" required /></div>
            </div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsOpen(false)}>Cancel</Button>
              <Button type="submit" size="sm" disabled={createPurchaseOrder.isPending} className="bg-primary text-white">Submit PO</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
