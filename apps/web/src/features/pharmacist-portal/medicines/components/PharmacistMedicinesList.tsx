/**
 * @file PharmacistMedicinesList.tsx
 * @description Pharmacist medicines catalogue wired to PostgreSQL `/clinic/pharmacy/medicines`.
 *
 * @module features/pharmacist-portal/medicines/components/PharmacistMedicinesList
 */

import React, { useMemo, useState } from "react";
import { Search, Plus, Pill, CheckCircle, AlertTriangle, Clock, Edit, Trash2 } from "lucide-react";
import {
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  toast,
} from "@elovira/ui";
import { formatCategoryLabel } from "@/lib/display-labels";
import {
  useCreateMedicine,
  useDeleteMedicine,
  usePharmacyInventory,
  useUpdateMedicine,
  type PharmacyItem,
} from "@/lib/hooks/use-pharmacy";
import { mergeCurrentOption, useDosageFormOptions } from "@/lib/hooks/use-master-options";

export const PharmacistMedicinesList: React.FC = () => {
  const { data: medicines = [], isLoading } = usePharmacyInventory();
  const { options: dosageMasterOpts } = useDosageFormOptions();
  const createMed = useCreateMedicine();
  const updateMed = useUpdateMedicine();
  const deleteMed = useDeleteMedicine();

  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [isOpen, setIsOpen] = useState(false);
  const [editing, setEditing] = useState<PharmacyItem | null>(null);

  const [name, setName] = useState("");
  const [genericName, setGenericName] = useState("");
  const [category, setCategory] = useState("");
  const resolvedCategory = category || dosageMasterOpts[0]?.value || "Tablet";
  const categoryOptions = mergeCurrentOption(dosageMasterOpts, resolvedCategory);
  const [stock, setStock] = useState("0");
  const [unitPrice, setUnitPrice] = useState("0");
  const [reorderLevel, setReorderLevel] = useState("10");
  const [expiryDate, setExpiryDate] = useState("");

  const filtered = useMemo(
    () =>
      medicines.filter((m) => {
        const q = search.toLowerCase();
        const matchesSearch =
          !q ||
          m.name.toLowerCase().includes(q) ||
          (m.genericName || "").toLowerCase().includes(q) ||
          (m.sku || "").toLowerCase().includes(q);
        const matchesCat = catFilter === "All" || (m.category || "").toLowerCase() === catFilter.toLowerCase();
        return matchesSearch && matchesCat;
      }),
    [medicines, search, catFilter],
  );

  const inStockCount = medicines.filter((m) => m.stock > m.reorderLevel).length;
  const lowStockCount = medicines.filter((m) => m.stock > 0 && m.stock <= m.reorderLevel).length;
  const outCount = medicines.filter((m) => m.stock <= 0).length;

  const openAdd = () => {
    setEditing(null);
    setName("");
    setGenericName("");
    setCategory("Tablet");
    setStock("0");
    setUnitPrice("0");
    setReorderLevel("10");
    setExpiryDate("");
    setIsOpen(true);
  };

  const openEdit = (m: PharmacyItem) => {
    setEditing(m);
    setName(m.name);
    setGenericName(m.genericName || "");
    setCategory(m.category || "Tablet");
    setStock(String(m.stock));
    setUnitPrice(String(m.unitPrice));
    setReorderLevel(String(m.reorderLevel));
    setExpiryDate(m.expiryDate || "");
    setIsOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      if (editing) {
        await updateMed.mutateAsync({
          id: editing.id,
          name: name.trim(),
          genericName: genericName.trim() || undefined,
          dosageForm: category.toUpperCase(),
          stock: Number(stock) || 0,
          unitPrice: Number(unitPrice) || 0,
          reorderLevel: Number(reorderLevel) || 10,
        });
        toast.success("Medicine updated");
      } else {
        await createMed.mutateAsync({
          name: name.trim(),
          genericName: genericName.trim() || undefined,
          dosageForm: category.toUpperCase(),
          stock: Number(stock) || 0,
          unitPrice: Number(unitPrice) || 0,
          reorderLevel: Number(reorderLevel) || 10,
          expiryDate: expiryDate || undefined,
        });
        toast.success("Medicine added to formulary");
      }
      setIsOpen(false);
    } catch {
      toast.error("Failed to save medicine");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">Medicines</h1>
          <p className="text-xs text-slate-500">Clinical pharmacy formulary and stock inventory</p>
        </div>
        <Button onClick={openAdd} size="sm" className="h-8 text-xs font-semibold rounded-sm bg-primary text-white">
          <Plus className="w-3.5 h-3.5 mr-1" /> New Medicine
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs p-4 flex items-center justify-between">
          <div><p className="text-slate-500 mb-1">Total SKUs</p><h2 className="text-2xl font-bold">{medicines.length}</h2></div>
          <Pill className="w-6 h-6 text-primary" />
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs p-4 flex items-center justify-between">
          <div><p className="text-slate-500 mb-1">In Stock</p><h2 className="text-2xl font-bold">{inStockCount}</h2></div>
          <CheckCircle className="w-6 h-6 text-emerald-600" />
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs p-4 flex items-center justify-between">
          <div><p className="text-slate-500 mb-1">Low Stock</p><h2 className="text-2xl font-bold">{lowStockCount}</h2></div>
          <AlertTriangle className="w-6 h-6 text-amber-600" />
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs p-4 flex items-center justify-between">
          <div><p className="text-slate-500 mb-1">Out of Stock</p><h2 className="text-2xl font-bold">{outCount}</h2></div>
          <Clock className="w-6 h-6 text-rose-600" />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs shadow-xs">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search medication or SKU..." className="pl-8 h-8 text-xs rounded-xs" />
          </div>
          <Select value={catFilter} onValueChange={setCatFilter}>
            <SelectTrigger className="w-40 h-8 text-xs rounded-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Categories</SelectItem>
              {dosageMasterOpts.map((c) => (<SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>))}
            </SelectContent>
          </Select>
        </div>

        <Table className="text-xs">
          <TableHeader className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
            <TableRow className="hover:bg-transparent">
              <TableHead className="px-4 py-3 h-auto font-semibold">SKU</TableHead>
              <TableHead className="px-4 py-3 h-auto font-semibold">Medication</TableHead>
              <TableHead className="px-4 py-3 h-auto font-semibold">Category</TableHead>
              <TableHead className="px-4 py-3 h-auto font-semibold">Stock</TableHead>
              <TableHead className="px-4 py-3 h-auto font-semibold">Unit Price</TableHead>
              <TableHead className="px-4 py-3 h-auto font-semibold">Status</TableHead>
              <TableHead className="px-4 py-3 h-auto font-semibold text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="px-4 py-6 text-center text-slate-400">{isLoading ? "Loading medicines..." : "No medicines found."}</TableCell></TableRow>
            ) : (
              filtered.map((m) => (
                <TableRow key={m.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <TableCell className="px-4 py-3 font-mono text-slate-500">{m.sku || m.id}</TableCell>
                  <TableCell className="px-4 py-3">
                    <div className="font-semibold text-foreground">{m.name}</div>
                    {m.genericName && <div className="text-[11px] text-slate-400">{m.genericName}</div>}
                  </TableCell>
                  <TableCell className="px-4 py-3">{formatCategoryLabel(m.category)}</TableCell>
                  <TableCell className="px-4 py-3 font-semibold">{m.stock}</TableCell>
                  <TableCell className="px-4 py-3">${Number(m.unitPrice || 0).toFixed(2)}</TableCell>
                  <TableCell className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded-xs text-[10px] font-semibold bg-primary/10 text-primary">
                      {m.stock <= 0 ? "Out of Stock" : m.stock <= m.reorderLevel ? "Low Stock" : "In Stock"}
                    </span>
                  </TableCell>
                  <TableCell className="px-4 py-3 text-right space-x-1">
                    <Button variant="ghost" size="icon-xs" onClick={() => openEdit(m)}><Edit className="w-3.5 h-3.5" /></Button>
                    <Button variant="ghost" size="icon-xs" className="text-rose-500" onClick={() => deleteMed.mutate(m.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle className="text-base font-bold">{editing ? "Edit Medicine" : "Add Medicine"}</DialogTitle></DialogHeader>
          <form onSubmit={handleSave} className="space-y-3 text-xs">
            <div>
              <Label>Name *</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} required className="h-8 text-xs mt-1" />
            </div>
            <div>
              <Label>Generic Name</Label>
              <Input value={genericName} onChange={(e) => setGenericName(e.target.value)} className="h-8 text-xs mt-1" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Category</Label>
                <Select value={resolvedCategory} onValueChange={setCategory}>
                  <SelectTrigger className="h-8 text-xs mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>{categoryOptions.map((c) => (<SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>))}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Unit Price ($)</Label>
                <Input type="number" step="0.01" value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} className="h-8 text-xs mt-1" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Stock Qty</Label>
                <Input type="number" value={stock} onChange={(e) => setStock(e.target.value)} className="h-8 text-xs mt-1" />
              </div>
              <div>
                <Label>Reorder Level</Label>
                <Input type="number" value={reorderLevel} onChange={(e) => setReorderLevel(e.target.value)} className="h-8 text-xs mt-1" />
              </div>
            </div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsOpen(false)}>Cancel</Button>
              <Button type="submit" size="sm" disabled={createMed.isPending || updateMed.isPending} className="bg-primary text-white">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
