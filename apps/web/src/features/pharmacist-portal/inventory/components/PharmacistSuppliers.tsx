/**
 * @file PharmacistSuppliers.tsx
 * @description Pharmacist suppliers management view matching pharmacist-suppliers.html.
 *
 * @module features/pharmacist-portal/inventory/components/PharmacistSuppliers
 */

import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Building2,
  Mail,
  MapPin,
  Phone,
  Plus,
  Search,
  ShoppingCart,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

export interface SupplierItem {
  id: string;
  name: string;
  type: string;
  phone: string;
  email: string;
  address: string;
  ordersThisMonth: number;
  onTimeRate: string;
  status: "Active" | "Inactive";
}

const INITIAL_SUPPLIERS: SupplierItem[] = [
  {
    id: "SUP-01",
    name: "MedSupply Co.",
    type: "Pharmaceutical Distributor",
    phone: "+1 205 555 0176",
    email: "contact@medsupply.com",
    address: "Ohio, USA",
    ordersThisMonth: 18,
    onTimeRate: "96%",
    status: "Active",
  },
  {
    id: "SUP-02",
    name: "PharmaCare Ltd.",
    type: "Generic Medicine Supplier",
    phone: "+1 312 555 0142",
    email: "sales@pharmacare.com",
    address: "Illinois, USA",
    ordersThisMonth: 11,
    onTimeRate: "78%",
    status: "Active",
  },
  {
    id: "SUP-03",
    name: "Northgate Biotech",
    type: "Injectables & Vaccines",
    phone: "+1 720 555 0133",
    email: "support@northgatebio.com",
    address: "Colorado, USA",
    ordersThisMonth: 0,
    onTimeRate: "-",
    status: "Inactive",
  },
  {
    id: "SUP-04",
    name: "Alpine Surgical Supplies",
    type: "Consumables & Devices",
    phone: "+1 617 555 0164",
    email: "orders@alpinesurgical.com",
    address: "Massachusetts, USA",
    ordersThisMonth: 9,
    onTimeRate: "88%",
    status: "Active",
  },
  {
    id: "SUP-05",
    name: "Apex Pharma Solutions",
    type: "Specialty Therapeutics",
    phone: "+1 415 555 0188",
    email: "info@apexpharma.com",
    address: "California, USA",
    ordersThisMonth: 14,
    onTimeRate: "94%",
    status: "Active",
  },
  {
    id: "SUP-06",
    name: "BioVita Laboratories",
    type: "Nutraceuticals & Vitamins",
    phone: "+1 212 555 0192",
    email: "orders@biovita.com",
    address: "New York, USA",
    ordersThisMonth: 6,
    onTimeRate: "91%",
    status: "Active",
  },
];

export const PharmacistSuppliers: React.FC = () => {
  const [suppliers, setSuppliers] = useState<SupplierItem[]>(INITIAL_SUPPLIERS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [selectedSupplier, setSelectedSupplier] = useState<SupplierItem | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);

  // New Supplier Form State
  const [newName, setNewName] = useState("");
  const [newType, setNewType] = useState("Pharmaceutical Distributor");
  const [newPhone, setNewPhone] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [newStatus, setNewStatus] = useState<"Active" | "Inactive">("Active");

  const filteredSuppliers = suppliers.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.type.toLowerCase().includes(search.toLowerCase()) ||
      s.address.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All" || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCreateSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim() || !newEmail.trim()) {
      toast.error("Please fill in required fields.");
      return;
    }

    const created: SupplierItem = {
      id: `SUP-${Date.now().toString().slice(-4)}`,
      name: newName,
      type: newType,
      phone: newPhone,
      email: newEmail,
      address: newAddress || "USA",
      ordersThisMonth: 0,
      onTimeRate: "100%",
      status: newStatus,
    };

    setSuppliers([created, ...suppliers]);
    setIsAddOpen(false);
    setNewName("");
    setNewPhone("");
    setNewEmail("");
    setNewAddress("");
    toast.success(`Supplier "${created.name}" created successfully.`);
  };

  return (
    <div className="space-y-6">
      {/* Search & Filter Bar */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <Input
            type="text"
            placeholder="Search suppliers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-8 pl-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 bg-transparent"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 w-32">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent className="rounded-xs">
              <SelectItem value="All" className="text-xs">All Status</SelectItem>
              <SelectItem value="Active" className="text-xs">Active</SelectItem>
              <SelectItem value="Inactive" className="text-xs">Inactive</SelectItem>
            </SelectContent>
          </Select>

          <Button
            onClick={() => setIsAddOpen(true)}
            size="sm"
            className="h-8 px-3 text-xs font-semibold rounded-sm bg-primary text-white hover:bg-primary/90"
          >
            <Plus className="w-3.5 h-3.5 mr-1" />
            Add Supplier
          </Button>
        </div>
      </div>

      {/* Supplier Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredSuppliers.map((supplier) => (
          <div
            key={supplier.id}
            className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xs bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-tight">
                      {supplier.name}
                    </h3>
                    <p className="text-xs text-slate-500">{supplier.type}</p>
                  </div>
                </div>
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-sm border ${
                    supplier.status === "Active"
                      ? "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800"
                      : "bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700"
                  }`}
                >
                  {supplier.status}
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 mb-4">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>{supplier.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span className="truncate">{supplier.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{supplier.address}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <div>
                <p className="text-[11px] text-slate-400">Orders this month</p>
                <p className="font-semibold text-slate-800 dark:text-slate-200">
                  {supplier.ordersThisMonth}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-400">On-Time Rate</p>
                <p
                  className={`font-semibold ${
                    supplier.onTimeRate === "-"
                      ? "text-slate-400"
                      : parseInt(supplier.onTimeRate) >= 90
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-amber-600 dark:text-amber-400"
                  }`}
                >
                  {supplier.onTimeRate}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedSupplier(supplier)}
                className="h-7 px-2.5 text-xs font-semibold rounded-sm border-slate-200 dark:border-slate-800"
              >
                View
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* View Supplier Details Modal */}
      <Dialog
        open={!!selectedSupplier}
        onOpenChange={(open) => !open && setSelectedSupplier(null)}
      >
        <DialogContent className="max-w-md rounded-xs">
          <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <DialogTitle className="text-base font-semibold">
              Supplier Details
            </DialogTitle>
          </DialogHeader>

          {selectedSupplier && (
            <div className="space-y-4 pt-2 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xs bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    {selectedSupplier.name}
                  </h3>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-sm border ${
                      selectedSupplier.status === "Active"
                        ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                        : "bg-slate-50 text-slate-500 border-slate-200"
                    }`}
                  >
                    {selectedSupplier.status}
                  </span>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xs space-y-2">
                <h4 className="font-semibold text-slate-800 dark:text-slate-200 text-xs">
                  Contact Information
                </h4>
                <div className="flex justify-between">
                  <span className="text-slate-500">Phone:</span>
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {selectedSupplier.phone}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Email:</span>
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {selectedSupplier.email}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Address:</span>
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {selectedSupplier.address}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold text-slate-800 dark:text-slate-200 text-xs">
                  Recent Purchase Orders
                </h4>
                <div className="border border-slate-200 dark:border-slate-800 rounded-xs p-2.5 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-slate-900 dark:text-slate-100">#PO-3401</p>
                    <p className="text-[11px] text-slate-500">27 May 2025 &bull; $1,240</p>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-sm bg-emerald-50 text-emerald-600 border border-emerald-200">
                    Delivered
                  </span>
                </div>
                <div className="border border-slate-200 dark:border-slate-800 rounded-xs p-2.5 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-slate-900 dark:text-slate-100">#PO-3390</p>
                    <p className="text-[11px] text-slate-500">18 May 2025 &bull; $860</p>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-sm bg-emerald-50 text-emerald-600 border border-emerald-200">
                    Delivered
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <Button
                  asChild
                  className="w-full text-xs h-9 rounded-sm bg-primary text-white hover:bg-primary/90"
                >
                  <Link to="/pharmacist-purchase-orders">
                    <ShoppingCart className="w-3.5 h-3.5 mr-1" />
                    Create New Purchase Order
                  </Link>
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Add Supplier Modal */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="max-w-md rounded-xs">
          <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <DialogTitle className="text-base font-semibold">
              Add Supplier
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleCreateSupplier} className="space-y-3.5 pt-2 text-xs">
            <div>
              <Label className="text-xs font-medium">
                Supplier Name <span className="text-rose-500">*</span>
              </Label>
              <Input
                required
                placeholder="e.g. MedSupply Co."
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="h-8 text-xs rounded-xs mt-1 border-slate-200 dark:border-slate-800"
              />
            </div>

            <div>
              <Label className="text-xs font-medium">
                Supplier Type <span className="text-rose-500">*</span>
              </Label>
              <Select value={newType} onValueChange={setNewType}>
                <SelectTrigger className="h-8 text-xs rounded-xs mt-1 border-slate-200 dark:border-slate-800">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xs">
                  <SelectItem value="Pharmaceutical Distributor" className="text-xs">
                    Pharmaceutical Distributor
                  </SelectItem>
                  <SelectItem value="Generic Medicine Supplier" className="text-xs">
                    Generic Medicine Supplier
                  </SelectItem>
                  <SelectItem value="Manufacturer" className="text-xs">
                    Manufacturer
                  </SelectItem>
                  <SelectItem value="Injectables & Vaccines" className="text-xs">
                    Injectables &amp; Vaccines
                  </SelectItem>
                  <SelectItem value="Consumables & Devices" className="text-xs">
                    Consumables &amp; Devices
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-medium">
                  Phone <span className="text-rose-500">*</span>
                </Label>
                <Input
                  required
                  placeholder="+1 000 000 0000"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="h-8 text-xs rounded-xs mt-1 border-slate-200 dark:border-slate-800"
                />
              </div>
              <div>
                <Label className="text-xs font-medium">
                  Email <span className="text-rose-500">*</span>
                </Label>
                <Input
                  type="email"
                  required
                  placeholder="contact@company.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="h-8 text-xs rounded-xs mt-1 border-slate-200 dark:border-slate-800"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs font-medium">Address</Label>
              <Input
                placeholder="City, State / Country"
                value={newAddress}
                onChange={(e) => setNewAddress(e.target.value)}
                className="h-8 text-xs rounded-xs mt-1 border-slate-200 dark:border-slate-800"
              />
            </div>

            <div>
              <Label className="text-xs font-medium">
                Status <span className="text-rose-500">*</span>
              </Label>
              <Select
                value={newStatus}
                onValueChange={(val) => setNewStatus(val as "Active" | "Inactive")}
              >
                <SelectTrigger className="h-8 text-xs rounded-xs mt-1 border-slate-200 dark:border-slate-800">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xs">
                  <SelectItem value="Active" className="text-xs">Active</SelectItem>
                  <SelectItem value="Inactive" className="text-xs">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsAddOpen(false)}
                className="text-xs h-8 rounded-sm border-slate-200 dark:border-slate-800"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="text-xs h-8 rounded-sm bg-primary text-white hover:bg-primary/90"
              >
                Add Supplier
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
