/**
 * @file PharmacistSuppliers.tsx
 * @description Pharmacist suppliers directory wired cleanly to `/clinic/pharmacy/suppliers`.
 *
 * @module features/pharmacist-portal/inventory/components/PharmacistSuppliers
 */

import React, { useState } from "react";
import { Building2, Mail, Phone, Plus, Search, Trash2 } from "lucide-react";
import { Button, Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, Input, Label, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, toast } from "@elovira/ui";
import { usePharmacySuppliers, useSupplierMutations } from "@/lib/hooks/use-pharmacy";
import { formatCategoryLabel, formatStatusText } from "@/lib/display-labels";

export const PharmacistSuppliers: React.FC = () => {
  const { data: suppliers = [], isLoading } = usePharmacySuppliers();
  const { createSupplier, deleteSupplier } = useSupplierMutations();
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("PHARMACEUTICALS");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const filtered = suppliers.filter(
    (s) => !search || s.name.toLowerCase().includes(search.toLowerCase()) || s.category.toLowerCase().includes(search.toLowerCase()),
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createSupplier.mutateAsync({ name, category, email, phone, isActive: true });
      toast.success("Supplier registered");
      setIsOpen(false);
      setName("");
      setEmail("");
      setPhone("");
    } catch {
      toast.error("Failed to create supplier");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">Suppliers</h1>
          <p className="text-xs text-slate-500">Registered pharmaceutical vendors and performance SLA</p>
        </div>
        <Button onClick={() => setIsOpen(true)} size="sm" className="h-8 text-xs font-semibold rounded-sm bg-primary text-white">
          <Plus className="w-3.5 h-3.5 mr-1" /> Add Supplier
        </Button>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs shadow-xs">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800">
          <div className="relative max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search suppliers..." className="pl-8 h-8 text-xs rounded-xs" />
          </div>
        </div>
        <Table className="text-xs">
          <TableHeader className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
            <TableRow className="hover:bg-transparent">
              <TableHead className="px-4 py-3 h-auto font-semibold">Company</TableHead>
              <TableHead className="px-4 py-3 h-auto font-semibold">Category</TableHead>
              <TableHead className="px-4 py-3 h-auto font-semibold">Contact</TableHead>
              <TableHead className="px-4 py-3 h-auto font-semibold">Status</TableHead>
              <TableHead className="px-4 py-3 h-auto font-semibold text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="px-4 py-6 text-center text-slate-400">{isLoading ? "Loading suppliers..." : "No suppliers found."}</TableCell></TableRow>
            ) : (
              filtered.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="px-4 py-3 font-semibold flex items-center gap-2"><Building2 className="w-4 h-4 text-primary" /> {s.name}</TableCell>
                  <TableCell className="px-4 py-3">{formatCategoryLabel(s.category)}</TableCell>
                  <TableCell className="px-4 py-3 text-slate-500">
                    <div className="flex items-center gap-1"><Mail className="w-3 h-3" /> {s.email}</div>
                    <div className="flex items-center gap-1"><Phone className="w-3 h-3" /> {s.phone}</div>
                  </TableCell>
                  <TableCell className="px-4 py-3"><span className="px-2 py-0.5 rounded-xs text-[10px] font-semibold bg-emerald-500/10 text-emerald-600">{formatStatusText(s.status)}</span></TableCell>
                  <TableCell className="px-4 py-3 text-right">
                    <Button variant="ghost" size="icon-xs" className="text-rose-500" onClick={() => deleteSupplier.mutate(s.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle className="text-base font-bold">Register Supplier</DialogTitle></DialogHeader>
          <form onSubmit={handleCreate} className="space-y-3 text-xs">
            <div><Label>Company Name *</Label><Input value={name} onChange={(e) => setName(e.target.value)} required className="h-8 text-xs mt-1" /></div>
            <div><Label>Category</Label><Input value={category} onChange={(e) => setCategory(e.target.value)} className="h-8 text-xs mt-1" /></div>
            <div><Label>Email *</Label><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="h-8 text-xs mt-1" /></div>
            <div><Label>Phone *</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} required className="h-8 text-xs mt-1" /></div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsOpen(false)}>Cancel</Button>
              <Button type="submit" size="sm" disabled={createSupplier.isPending} className="bg-primary text-white">Save Supplier</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
