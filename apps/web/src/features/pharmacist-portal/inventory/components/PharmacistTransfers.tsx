/**
 * @file PharmacistTransfers.tsx
 * @description Internal pharmacy stock transfers wired cleanly to `/clinic/pharmacy/transfers`.
 *
 * @module features/pharmacist-portal/inventory/components/PharmacistTransfers
 */

import React, { useState } from "react";
import { ArrowRightLeft, Plus, Search } from "lucide-react";
import { Button, Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, Input, Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, toast } from "@elovira/ui";
import {
  useCreateTransfer,
  usePharmacyInventory,
  usePharmacyTransfers,
} from "@/lib/hooks/use-pharmacy";
import { mergeCurrentOption, usePharmacyStoreOptions } from "@/lib/hooks/use-master-options";
import { formatStatusText } from "@/lib/display-labels";

export const PharmacistTransfers: React.FC = () => {
  const { data: transfers = [], isLoading } = usePharmacyTransfers();
  const { data: inventory = [] } = usePharmacyInventory();
  const { options: storeMasterOpts } = usePharmacyStoreOptions();
  const createTransfer = useCreateTransfer();

  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [medicineName, setMedicineName] = useState("");
  const [fromLocation, setFromLocation] = useState("");
  const [toLocation, setToLocation] = useState("");
  const resolvedFrom = fromLocation || storeMasterOpts[0]?.value || "";
  const resolvedTo = toLocation || storeMasterOpts[1]?.value || storeMasterOpts[0]?.value || "";
  const fromOpts = mergeCurrentOption(storeMasterOpts, resolvedFrom);
  const toOpts = mergeCurrentOption(storeMasterOpts, resolvedTo);
  const [qty, setQty] = useState("10");

  const filtered = transfers.filter(
    (t) => !search || t.transferId.toLowerCase().includes(search.toLowerCase()) || t.medicineName.toLowerCase().includes(search.toLowerCase()),
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const med = inventory.find((m) => m.name === medicineName) || inventory[0];
    if (!med) return;
    try {
      await createTransfer.mutateAsync({
        sourceStoreId: resolvedFrom,
        targetStoreId: resolvedTo,
        itemCode: med.sku || med.name,
        requestedQty: Number(qty) || 1,
      });
      toast.success("Stock transfer created");
      setIsOpen(false);
    } catch {
      toast.error("Failed to create transfer");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">Stock Transfers</h1>
          <p className="text-xs text-slate-500">Inter-unit medication requisitions across clinical stores</p>
        </div>
        <Button onClick={() => setIsOpen(true)} size="sm" className="h-8 text-xs font-semibold rounded-sm bg-primary text-white">
          <Plus className="w-3.5 h-3.5 mr-1" /> New Transfer
        </Button>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs shadow-xs">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800">
          <div className="relative max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search transfer # or medication..." className="pl-8 h-8 text-xs rounded-xs" />
          </div>
        </div>
        <Table className="text-xs">
          <TableHeader className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
            <TableRow className="hover:bg-transparent">
              <TableHead className="px-4 py-3 h-auto font-semibold">Transfer #</TableHead>
              <TableHead className="px-4 py-3 h-auto font-semibold">Medication</TableHead>
              <TableHead className="px-4 py-3 h-auto font-semibold">Route</TableHead>
              <TableHead className="px-4 py-3 h-auto font-semibold">Qty</TableHead>
              <TableHead className="px-4 py-3 h-auto font-semibold">Date</TableHead>
              <TableHead className="px-4 py-3 h-auto font-semibold">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="px-4 py-6 text-center text-slate-400">{isLoading ? "Loading transfers..." : "No stock transfers recorded."}</TableCell></TableRow>
            ) : (
              filtered.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="px-4 py-3 font-mono font-semibold">{t.transferId}</TableCell>
                  <TableCell className="px-4 py-3 font-semibold">{t.medicineName}</TableCell>
                  <TableCell className="px-4 py-3 flex items-center gap-1.5">{t.fromLocation} <ArrowRightLeft className="w-3 h-3 text-slate-400" /> {t.toLocation}</TableCell>
                  <TableCell className="px-4 py-3">{t.quantity}</TableCell>
                  <TableCell className="px-4 py-3 text-slate-500">{t.date}</TableCell>
                  <TableCell className="px-4 py-3"><span className="px-2 py-0.5 rounded-xs text-[10px] font-semibold bg-primary/10 text-primary">{formatStatusText(t.status)}</span></TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle className="text-base font-bold">New Stock Transfer</DialogTitle></DialogHeader>
          <form onSubmit={handleCreate} className="space-y-3 text-xs">
            <div>
              <Label>Medication</Label>
              <Select value={medicineName || inventory[0]?.name || ""} onValueChange={setMedicineName}>
                <SelectTrigger className="h-8 text-xs mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>{inventory.map((m) => (<SelectItem key={m.id} value={m.name}>{m.name}</SelectItem>))}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>From</Label>
                <Select value={resolvedFrom} onValueChange={setFromLocation}>
                  <SelectTrigger className="h-8 text-xs mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>{fromOpts.map((l) => (<SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>))}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>To</Label>
                <Select value={resolvedTo} onValueChange={setToLocation}>
                  <SelectTrigger className="h-8 text-xs mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>{toOpts.map((l) => (<SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>))}</SelectContent>
                </Select>
              </div>
            </div>
            <div><Label>Quantity</Label><Input type="number" min="1" value={qty} onChange={(e) => setQty(e.target.value)} className="h-8 text-xs mt-1" required /></div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsOpen(false)}>Cancel</Button>
              <Button type="submit" size="sm" disabled={createTransfer.isPending} className="bg-primary text-white">Create Transfer</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
