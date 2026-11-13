/**
 * @file PharmacistMedicinesList.tsx
 * @description Pharmacist medicines catalogue with inventory stat cards, category filters, and new drug creation dialog matching pharmacist-medicines.html.
 *
 * @module features/pharmacist-portal/medicines/components/PharmacistMedicinesList
 */

import React, { useState } from "react";
import {
  Search,
  Plus,
  Pill,
  CheckCircle,
  AlertTriangle,
  Clock,
  Edit,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";

interface MedicineRecord {
  id: string;
  name: string;
  genericName: string;
  category: "Tablet" | "Capsule" | "Syrup" | "Injectable" | "Others";
  stockQty: number;
  unitPrice: number;
  expiryDate: string;
  status: "In Stock" | "Low Stock" | "Out of Stock";
}

const INITIAL_MEDICINES: MedicineRecord[] = [
  {
    id: "MED-001",
    name: "Paracetamol 500mg",
    genericName: "Acetaminophen",
    category: "Tablet",
    stockQty: 340,
    unitPrice: 5.5,
    expiryDate: "12/2026",
    status: "In Stock",
  },
  {
    id: "MED-002",
    name: "Amoxicillin 250mg",
    genericName: "Amoxicillin Trihydrate",
    category: "Capsule",
    stockQty: 12,
    unitPrice: 12.0,
    expiryDate: "05/2025",
    status: "Low Stock",
  },
  {
    id: "MED-003",
    name: "Cough Syrup 100ml",
    genericName: "Dextromethorphan HBr",
    category: "Syrup",
    stockQty: 198,
    unitPrice: 8.25,
    expiryDate: "08/2026",
    status: "In Stock",
  },
  {
    id: "MED-004",
    name: "Ibuprofen 400mg",
    genericName: "Ibuprofen",
    category: "Tablet",
    stockQty: 8,
    unitPrice: 6.0,
    expiryDate: "06/2025",
    status: "Low Stock",
  },
  {
    id: "MED-005",
    name: "Insulin Regular 100IU",
    genericName: "Human Recombinant Insulin",
    category: "Injectable",
    stockQty: 96,
    unitPrice: 45.0,
    expiryDate: "03/2026",
    status: "In Stock",
  },
  {
    id: "MED-006",
    name: "Ceftriaxone 1g",
    genericName: "Ceftriaxone Sodium",
    category: "Injectable",
    stockQty: 0,
    unitPrice: 22.0,
    expiryDate: "11/2025",
    status: "Out of Stock",
  },
];

export const PharmacistMedicinesList: React.FC = () => {
  const [medicines, setMedicines] = useState<MedicineRecord[]>(INITIAL_MEDICINES);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [addModalOpen, setAddModalOpen] = useState(false);

  // Form states
  const [newName, setNewName] = useState("");
  const [newGeneric, setNewGeneric] = useState("");
  const [newCategory, setNewCategory] = useState<MedicineRecord["category"]>("Tablet");
  const [newQty, setNewQty] = useState("100");
  const [newPrice, setNewPrice] = useState("10.00");
  const [newExpiry, setNewExpiry] = useState("12/2026");

  const categories = ["All", "Tablet", "Capsule", "Syrup", "Injectable", "Others"];

  const filteredMedicines = medicines.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.genericName.toLowerCase().includes(search.toLowerCase()) ||
      m.id.toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;
    if (selectedCategory !== "All" && m.category !== selectedCategory) return false;
    return true;
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseInt(newQty) || 0;
    const newMed: MedicineRecord = {
      id: "MED-" + String(medicines.length + 1).padStart(3, "0"),
      name: newName,
      genericName: newGeneric,
      category: newCategory,
      stockQty: qty,
      unitPrice: parseFloat(newPrice) || 0,
      expiryDate: newExpiry,
      status: qty > 20 ? "In Stock" : qty > 0 ? "Low Stock" : "Out of Stock",
    };
    setMedicines((prev) => [newMed, ...prev]);
    toast.success(`${newName} added to inventory!`);
    setAddModalOpen(false);
    setNewName("");
    setNewGeneric("");
  };

  const handleDelete = (id: string) => {
    setMedicines((prev) => prev.filter((m) => m.id !== id));
    toast.success("Medicine removed from catalog");
  };

  const getStatusBadge = (status: MedicineRecord["status"]) => {
    switch (status) {
      case "In Stock":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            In Stock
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
            <p className="text-xs text-slate-500 font-medium mb-1">Total Medicines</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-0">1,248</h2>
          </div>
          <div className="w-10 h-10 rounded-xs bg-primary/10 text-primary flex items-center justify-center">
            <Pill className="w-5 h-5" />
          </div>
        </div>
        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">In Stock</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-0">1,096</h2>
          </div>
          <div className="w-10 h-10 rounded-xs bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>
        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Low Stock</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-0">18</h2>
          </div>
          <div className="w-10 h-10 rounded-xs bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Expiring Soon</p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-0">9</h2>
          </div>
          <div className="w-10 h-10 rounded-xs bg-sky-50 dark:bg-sky-950/40 text-sky-600 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
            {categories.map((cat) => (
              <Button
                key={cat}
                variant={selectedCategory === cat ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(cat)}
                className={`h-8 text-xs rounded-xs font-semibold ${
                  selectedCategory === cat
                    ? "bg-primary text-white"
                    : "border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                }`}
              >
                {cat}
              </Button>
            ))}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-60">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <Input
                type="text"
                placeholder="Search medicine or generic..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-8 pl-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 bg-transparent"
              />
            </div>
            <Button
              onClick={() => setAddModalOpen(true)}
              className="h-8 px-2.5 text-xs font-semibold rounded-xs bg-primary text-white shadow-xs shrink-0"
            >
              <Plus className="w-3.5 h-3.5 mr-1" /> Add Medicine
            </Button>
          </div>
        </div>
      </div>

      {/* Medicines Table */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Medicine Name</th>
                <th className="py-3 px-4">Generic Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Stock Qty</th>
                <th className="py-3 px-4">Unit Price</th>
                <th className="py-3 px-4">Expiry Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredMedicines.map((med) => (
                <tr key={med.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4">
                    <p className="font-semibold text-slate-900 dark:text-slate-100 mb-0">
                      {med.name}
                    </p>
                    <p className="text-[11px] text-slate-400 font-mono mb-0">{med.id}</p>
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                    {med.genericName}
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-xs text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {med.category}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-slate-100">
                    {med.stockQty}
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100">
                    ${med.unitPrice.toFixed(2)}
                  </td>
                  <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
                    {med.expiryDate}
                  </td>
                  <td className="py-3 px-4">{getStatusBadge(med.status)}</td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => toast.info(`Editing ${med.name}`)}
                        className="h-7 w-7 rounded-xs border-slate-200 dark:border-slate-700 text-slate-600"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleDelete(med.id)}
                        className="h-7 w-7 rounded-xs border-slate-200 dark:border-slate-700 text-rose-600"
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

      {/* Add Medicine Dialog */}
      <Dialog open={addModalOpen} onOpenChange={setAddModalOpen}>
        <DialogContent className="max-w-md rounded-xs p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
              Add New Medicine
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleAddSubmit} className="space-y-4 py-2">
            <div>
              <Label className="text-xs">Medicine Name *</Label>
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Paracetamol 500mg"
                required
                className="h-8 text-xs rounded-xs mt-1"
              />
            </div>
            <div>
              <Label className="text-xs">Generic Name *</Label>
              <Input
                value={newGeneric}
                onChange={(e) => setNewGeneric(e.target.value)}
                placeholder="e.g. Acetaminophen"
                required
                className="h-8 text-xs rounded-xs mt-1"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Category</Label>
                <Select
                  value={newCategory}
                  onValueChange={(val: any) => setNewCategory(val)}
                >
                  <SelectTrigger className="h-8 text-xs rounded-xs mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xs">
                    <SelectItem value="Tablet">Tablet</SelectItem>
                    <SelectItem value="Capsule">Capsule</SelectItem>
                    <SelectItem value="Syrup">Syrup</SelectItem>
                    <SelectItem value="Injectable">Injectable</SelectItem>
                    <SelectItem value="Others">Others</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Initial Qty</Label>
                <Input
                  type="number"
                  value={newQty}
                  onChange={(e) => setNewQty(e.target.value)}
                  className="h-8 text-xs rounded-xs mt-1"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Unit Price ($)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  className="h-8 text-xs rounded-xs mt-1"
                />
              </div>
              <div>
                <Label className="text-xs">Expiry Date</Label>
                <Input
                  value={newExpiry}
                  onChange={(e) => setNewExpiry(e.target.value)}
                  placeholder="MM/YYYY"
                  className="h-8 text-xs rounded-xs mt-1"
                />
              </div>
            </div>

            <DialogFooter className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setAddModalOpen(false)}
                className="h-8 text-xs rounded-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="h-8 text-xs rounded-xs bg-primary text-white"
              >
                Add Medicine
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
