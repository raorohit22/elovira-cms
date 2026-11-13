/**
 * @file PharmacistTransfers.tsx
 * @description Internal pharmacy inventory transfers view matching pharmacist-transfers.html.
 *
 * @module features/pharmacist-portal/inventory/components/PharmacistTransfers
 */

import React, { useState } from "react";
import {
  ArrowRightLeft,
  Building2,
  CheckCircle2,
  Clock,
  Eye,
  Plus,
  Search,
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
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export interface StockTransferItem {
  id: string;
  medicine: string;
  fromLocation: string;
  toLocation: string;
  quantity: number;
  date: string;
  status: "Pending" | "In Transit" | "Completed";
  notes?: string;
}

const INITIAL_TRANSFERS: StockTransferItem[] = [
  {
    id: "#TR-2201",
    medicine: "Paracetamol 500mg",
    fromLocation: "Main Pharmacy",
    toLocation: "Ward Store",
    quantity: 100,
    date: "27 May 2025",
    status: "In Transit",
  },
  {
    id: "#TR-2200",
    medicine: "Insulin Vials",
    fromLocation: "Main Pharmacy",
    toLocation: "OT Store",
    quantity: 20,
    date: "26 May 2025",
    status: "Pending",
  },
  {
    id: "#TR-2199",
    medicine: "Amoxicillin 250mg",
    fromLocation: "Ward Store",
    toLocation: "Main Pharmacy",
    quantity: 60,
    date: "25 May 2025",
    status: "Completed",
  },
  {
    id: "#TR-2198",
    medicine: "Cough Syrup 100ml",
    fromLocation: "Main Pharmacy",
    toLocation: "Ward Store",
    quantity: 40,
    date: "24 May 2025",
    status: "Completed",
  },
];

export const PharmacistTransfers: React.FC = () => {
  const [transfers, setTransfers] = useState<StockTransferItem[]>(INITIAL_TRANSFERS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedTransfer, setSelectedTransfer] = useState<StockTransferItem | null>(null);
  const [isNewTransferOpen, setIsNewTransferOpen] = useState(false);

  // Form State
  const [newMedicine, setNewMedicine] = useState("Paracetamol 500mg");
  const [newFrom, setNewFrom] = useState("Main Pharmacy");
  const [newTo, setNewTo] = useState("Ward Store");
  const [newQty, setNewQty] = useState("50");
  const [newDate, setNewDate] = useState("2025-06-01");
  const [newNotes, setNewNotes] = useState("");

  const filteredTransfers = transfers.filter((t) => {
    const matchesSearch =
      t.id.toLowerCase().includes(search.toLowerCase()) ||
      t.medicine.toLowerCase().includes(search.toLowerCase()) ||
      t.fromLocation.toLowerCase().includes(search.toLowerCase()) ||
      t.toLocation.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All" || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCreateTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (newFrom === newTo) {
      toast.error("Source and destination locations cannot be identical.");
      return;
    }

    const created: StockTransferItem = {
      id: `#TR-${Math.floor(2202 + Math.random() * 50)}`,
      medicine: newMedicine,
      fromLocation: newFrom,
      toLocation: newTo,
      quantity: parseInt(newQty) || 1,
      date: new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      status: "Pending",
      notes: newNotes,
    };

    setTransfers([created, ...transfers]);
    setIsNewTransferOpen(false);
    setNewNotes("");
    toast.success(`Transfer ${created.id} initiated from ${newFrom} to ${newTo}.`);
  };

  const handleConfirmReceipt = (id: string) => {
    setTransfers((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: "Completed" } : t))
    );
    if (selectedTransfer && selectedTransfer.id === id) {
      setSelectedTransfer({ ...selectedTransfer, status: "Completed" });
    }
    toast.success(`Transfer ${id} receipt confirmed & inventory credited.`);
  };

  const getStatusBadge = (status: StockTransferItem["status"]) => {
    switch (status) {
      case "Pending":
        return "bg-amber-50 text-amber-600 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800";
      case "In Transit":
        return "bg-sky-50 text-sky-600 border border-sky-200 dark:bg-sky-950/40 dark:text-sky-400 dark:border-sky-800";
      case "Completed":
        return "bg-emerald-50 text-emerald-600 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800";
    }
  };

  return (
    <div className="space-y-6">
      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Pending Transfer</p>
            <h2 className="text-2xl font-bold text-amber-600 dark:text-amber-400 mb-0">5</h2>
          </div>
          <div className="w-10 h-10 rounded-xs bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">In Transit</p>
            <h2 className="text-2xl font-bold text-sky-600 dark:text-sky-400 mb-0">3</h2>
          </div>
          <div className="w-10 h-10 rounded-xs bg-sky-50 dark:bg-sky-950/40 text-sky-600 flex items-center justify-center">
            <ArrowRightLeft className="w-5 h-5" />
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Delivered (MTD)</p>
            <h2 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mb-0">28</h2>
          </div>
          <div className="w-10 h-10 rounded-xs bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Active Locations</p>
            <h2 className="text-2xl font-bold text-primary mb-0">3</h2>
          </div>
          <div className="w-10 h-10 rounded-xs bg-primary/10 text-primary flex items-center justify-center">
            <Building2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Search & Actions Bar */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <Input
            type="text"
            placeholder="Search transfer, medicine, or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-8 pl-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 bg-transparent"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 w-36">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent className="rounded-xs">
              <SelectItem value="All" className="text-xs">All Status</SelectItem>
              <SelectItem value="Pending" className="text-xs">Pending</SelectItem>
              <SelectItem value="In Transit" className="text-xs">In Transit</SelectItem>
              <SelectItem value="Completed" className="text-xs">Completed</SelectItem>
            </SelectContent>
          </Select>

          <Button
            onClick={() => setIsNewTransferOpen(true)}
            size="sm"
            className="h-8 px-3 text-xs font-semibold rounded-sm bg-primary text-white hover:bg-primary/90"
          >
            <Plus className="w-3.5 h-3.5 mr-1" />
            New Transfer
          </Button>
        </div>
      </div>

      {/* Transfers Table */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Transfer ID</th>
                <th className="py-3 px-4">Medicine</th>
                <th className="py-3 px-4">From</th>
                <th className="py-3 px-4">To</th>
                <th className="py-3 px-4">Quantity</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredTransfers.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <td className="py-3 px-4 font-semibold text-primary">
                    <button
                      onClick={() => setSelectedTransfer(item)}
                      className="hover:underline cursor-pointer"
                    >
                      {item.id}
                    </button>
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-200">
                    {item.medicine}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                    {item.fromLocation}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                    {item.toLocation}
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100">
                    {item.quantity} Units
                  </td>
                  <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                    {item.date}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-sm ${getStatusBadge(
                        item.status
                      )}`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedTransfer(item)}
                      className="h-7 w-7 p-0 rounded-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Transfer Modal */}
      <Dialog
        open={!!selectedTransfer}
        onOpenChange={(open) => !open && setSelectedTransfer(null)}
      >
        <DialogContent className="max-w-md rounded-xs">
          <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-base font-semibold">
                Transfer Details
              </DialogTitle>
              {selectedTransfer && (
                <span className="text-xs font-semibold px-2 py-0.5 rounded-sm bg-primary/10 text-primary border border-primary/20">
                  {selectedTransfer.id}
                </span>
              )}
            </div>
          </DialogHeader>

          {selectedTransfer && (
            <div className="space-y-4 pt-2 text-xs">
              <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xs space-y-2">
                <h4 className="font-semibold text-slate-800 dark:text-slate-200 text-xs">
                  Transfer Information
                </h4>
                <div className="flex justify-between">
                  <span className="text-slate-500">Medicine:</span>
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {selectedTransfer.medicine}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">From Location:</span>
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {selectedTransfer.fromLocation}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">To Location:</span>
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {selectedTransfer.toLocation}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Quantity:</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {selectedTransfer.quantity} Units
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Status:</span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-sm ${getStatusBadge(
                      selectedTransfer.status
                    )}`}
                  >
                    {selectedTransfer.status}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-slate-800 dark:text-slate-200 text-xs mb-2">
                  Transfer Timeline
                </h4>
                <div className="space-y-2 border-l-2 border-primary/30 pl-3 ml-1 text-xs">
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-slate-200">
                      Transfer Initiated
                    </p>
                    <p className="text-[11px] text-slate-500">{selectedTransfer.date}, 09:15 AM</p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-slate-200">
                      Dispatched from {selectedTransfer.fromLocation}
                    </p>
                    <p className="text-[11px] text-slate-500">09:40 AM</p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-slate-200">
                      Status at {selectedTransfer.toLocation}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {selectedTransfer.status === "Completed"
                        ? "Delivered & verified"
                        : "Awaiting receipt confirmation"}
                    </p>
                  </div>
                </div>
              </div>

              {selectedTransfer.status !== "Completed" && (
                <div className="pt-2">
                  <Button
                    onClick={() => handleConfirmReceipt(selectedTransfer.id)}
                    className="w-full text-xs h-9 rounded-sm bg-primary text-white hover:bg-primary/90"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                    Confirm Receipt
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* New Transfer Modal */}
      <Dialog open={isNewTransferOpen} onOpenChange={setIsNewTransferOpen}>
        <DialogContent className="max-w-md rounded-xs">
          <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <DialogTitle className="text-base font-semibold">
              New Stock Transfer
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleCreateTransfer} className="space-y-3.5 pt-2 text-xs">
            <div>
              <Label className="text-xs font-medium">
                Medicine <span className="text-rose-500">*</span>
              </Label>
              <Select value={newMedicine} onValueChange={setNewMedicine}>
                <SelectTrigger className="h-8 text-xs rounded-xs mt-1 border-slate-200 dark:border-slate-800">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xs">
                  <SelectItem value="Paracetamol 500mg" className="text-xs">Paracetamol 500mg</SelectItem>
                  <SelectItem value="Amoxicillin 250mg" className="text-xs">Amoxicillin 250mg</SelectItem>
                  <SelectItem value="Insulin Vials" className="text-xs">Insulin Vials</SelectItem>
                  <SelectItem value="Cough Syrup 100ml" className="text-xs">Cough Syrup 100ml</SelectItem>
                  <SelectItem value="Ibuprofen 400mg" className="text-xs">Ibuprofen 400mg</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-medium">
                  From Location <span className="text-rose-500">*</span>
                </Label>
                <Select value={newFrom} onValueChange={setNewFrom}>
                  <SelectTrigger className="h-8 text-xs rounded-xs mt-1 border-slate-200 dark:border-slate-800">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xs">
                    <SelectItem value="Main Pharmacy" className="text-xs">Main Pharmacy</SelectItem>
                    <SelectItem value="Ward Store" className="text-xs">Ward Store</SelectItem>
                    <SelectItem value="OT Store" className="text-xs">OT Store</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-xs font-medium">
                  To Location <span className="text-rose-500">*</span>
                </Label>
                <Select value={newTo} onValueChange={setNewTo}>
                  <SelectTrigger className="h-8 text-xs rounded-xs mt-1 border-slate-200 dark:border-slate-800">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xs">
                    <SelectItem value="Ward Store" className="text-xs">Ward Store</SelectItem>
                    <SelectItem value="Main Pharmacy" className="text-xs">Main Pharmacy</SelectItem>
                    <SelectItem value="OT Store" className="text-xs">OT Store</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-medium">
                  Quantity <span className="text-rose-500">*</span>
                </Label>
                <Input
                  type="number"
                  required
                  min="1"
                  value={newQty}
                  onChange={(e) => setNewQty(e.target.value)}
                  className="h-8 text-xs rounded-xs mt-1 border-slate-200 dark:border-slate-800"
                />
              </div>

              <div>
                <Label className="text-xs font-medium">
                  Transfer Date <span className="text-rose-500">*</span>
                </Label>
                <Input
                  type="date"
                  required
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="h-8 text-xs rounded-xs mt-1 border-slate-200 dark:border-slate-800"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs font-medium">Reason / Notes</Label>
              <Textarea
                rows={2}
                placeholder="Emergency ward replenishment, routine quota, etc."
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                className="text-xs rounded-xs mt-1 border-slate-200 dark:border-slate-800"
              />
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsNewTransferOpen(false)}
                className="text-xs h-8 rounded-sm border-slate-200 dark:border-slate-800"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="text-xs h-8 rounded-sm bg-primary text-white hover:bg-primary/90"
              >
                Initiate Transfer
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
