/**
 * @file PharmacistPurchaseOrders.tsx
 * @description Pharmacist purchase order management matching pharmacist-purchase-orders.html.
 *
 * @module features/pharmacist-portal/inventory/components/PharmacistPurchaseOrders
 */

import React, { useState } from "react";
import {
  CheckCircle2,
  Clock,
  DollarSign,
  Eye,
  Plus,
  Search,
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
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export interface PurchaseOrderItem {
  id: string;
  supplier: string;
  items: string;
  orderDate: string;
  expectedDelivery: string;
  amount: string;
  status: "Pending Approval" | "In Transit" | "Delivered" | "Cancelled";
  priority?: "Routine" | "Urgent";
  notes?: string;
}

const INITIAL_PURCHASE_ORDERS: PurchaseOrderItem[] = [
  {
    id: "#PO-3401",
    supplier: "MedSupply Co.",
    items: "Paracetamol 500mg x 500",
    orderDate: "27 May 2025",
    expectedDelivery: "02 Jun 2025",
    amount: "$1,240",
    status: "In Transit",
  },
  {
    id: "#PO-3400",
    supplier: "PharmaCare Ltd.",
    items: "Amoxicillin 250mg x 300",
    orderDate: "26 May 2025",
    expectedDelivery: "04 Jun 2025",
    amount: "$860",
    status: "Pending Approval",
  },
  {
    id: "#PO-3399",
    supplier: "GlaxoSmith Pharma",
    items: "Ibuprofen 400mg x 800",
    orderDate: "24 May 2025",
    expectedDelivery: "28 May 2025",
    amount: "$2,100",
    status: "Delivered",
  },
  {
    id: "#PO-3398",
    supplier: "MedSupply Co.",
    items: "Insulin Vials x 100",
    orderDate: "22 May 2025",
    expectedDelivery: "26 May 2025",
    amount: "$1,850",
    status: "Delivered",
  },
  {
    id: "#PO-3397",
    supplier: "Wellness Distributors",
    items: "Cough Syrup 100ml x 200",
    orderDate: "20 May 2025",
    expectedDelivery: "25 May 2025",
    amount: "$640",
    status: "Cancelled",
  },
];

export const PharmacistPurchaseOrders: React.FC = () => {
  const [orders, setOrders] = useState<PurchaseOrderItem[]>(INITIAL_PURCHASE_ORDERS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState<PurchaseOrderItem | null>(null);
  const [isNewOrderOpen, setIsNewOrderOpen] = useState(false);

  // Form State
  const [newSupplier, setNewSupplier] = useState("MedSupply Co.");
  const [newMedicine, setNewMedicine] = useState("Paracetamol 500mg");
  const [newQuantity, setNewQuantity] = useState("100");
  const [newUnitCost, setNewUnitCost] = useState("2.50");
  const [newExpectedDelivery, setNewExpectedDelivery] = useState("2025-06-10");
  const [newPriority, setNewPriority] = useState<"Routine" | "Urgent">("Routine");
  const [newNotes, setNewNotes] = useState("");

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.id.toLowerCase().includes(search.toLowerCase()) ||
      o.supplier.toLowerCase().includes(search.toLowerCase()) ||
      o.items.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All" || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseInt(newQuantity) || 0;
    const cost = parseFloat(newUnitCost) || 0;
    const total = qty * cost;

    const created: PurchaseOrderItem = {
      id: `#PO-${Math.floor(3402 + Math.random() * 50)}`,
      supplier: newSupplier,
      items: `${newMedicine} x ${qty}`,
      orderDate: new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      expectedDelivery: newExpectedDelivery,
      amount: `$${total.toLocaleString()}`,
      status: "Pending Approval",
      priority: newPriority,
      notes: newNotes,
    };

    setOrders([created, ...orders]);
    setIsNewOrderOpen(false);
    setNewNotes("");
    toast.success(`Purchase order ${created.id} submitted for approval.`);
  };

  const getStatusBadge = (status: PurchaseOrderItem["status"]) => {
    switch (status) {
      case "Pending Approval":
        return "bg-amber-50 text-amber-600 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800";
      case "In Transit":
        return "bg-sky-50 text-sky-600 border border-sky-200 dark:bg-sky-950/40 dark:text-sky-400 dark:border-sky-800";
      case "Delivered":
        return "bg-emerald-50 text-emerald-600 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800";
      case "Cancelled":
        return "bg-rose-50 text-rose-600 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800";
    }
  };

  return (
    <div className="space-y-6">
      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Pending Approval</p>
            <h2 className="text-2xl font-bold text-amber-600 dark:text-amber-400 mb-0">6</h2>
          </div>
          <div className="w-10 h-10 rounded-xs bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">In Transit</p>
            <h2 className="text-2xl font-bold text-sky-600 dark:text-sky-400 mb-0">9</h2>
          </div>
          <div className="w-10 h-10 rounded-xs bg-sky-50 dark:bg-sky-950/40 text-sky-600 flex items-center justify-center">
            <Truck className="w-5 h-5" />
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Delivered This Month</p>
            <h2 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mb-0">36</h2>
          </div>
          <div className="w-10 h-10 rounded-xs bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Total Spend (MTD)</p>
            <h2 className="text-2xl font-bold text-primary mb-0">$18,420</h2>
          </div>
          <div className="w-10 h-10 rounded-xs bg-primary/10 text-primary flex items-center justify-center">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Search & Actions Bar */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <Input
            type="text"
            placeholder="Search by order or supplier..."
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
              <SelectItem value="Pending Approval" className="text-xs">Pending Approval</SelectItem>
              <SelectItem value="In Transit" className="text-xs">In Transit</SelectItem>
              <SelectItem value="Delivered" className="text-xs">Delivered</SelectItem>
              <SelectItem value="Cancelled" className="text-xs">Cancelled</SelectItem>
            </SelectContent>
          </Select>

          <Button
            onClick={() => setIsNewOrderOpen(true)}
            size="sm"
            className="h-8 px-3 text-xs font-semibold rounded-sm bg-primary text-white hover:bg-primary/90"
          >
            <Plus className="w-3.5 h-3.5 mr-1" />
            New Purchase Order
          </Button>
        </div>
      </div>

      {/* Purchase Orders Table */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Supplier</th>
                <th className="py-3 px-4">Items</th>
                <th className="py-3 px-4">Order Date</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredOrders.map((order) => (
                <tr
                  key={order.id}
                  className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <td className="py-3 px-4 font-semibold text-primary">
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="hover:underline cursor-pointer"
                    >
                      {order.id}
                    </button>
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-200">
                    {order.supplier}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                    {order.items}
                  </td>
                  <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                    {order.orderDate}
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100">
                    {order.amount}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-sm ${getStatusBadge(
                        order.status
                      )}`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedOrder(order)}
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

      {/* View Order Modal */}
      <Dialog
        open={!!selectedOrder}
        onOpenChange={(open) => !open && setSelectedOrder(null)}
      >
        <DialogContent className="max-w-md rounded-xs">
          <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-base font-semibold">
                Order Details
              </DialogTitle>
              {selectedOrder && (
                <span className="text-xs font-semibold px-2 py-0.5 rounded-sm bg-primary/10 text-primary border border-primary/20">
                  {selectedOrder.id}
                </span>
              )}
            </div>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-4 pt-2 text-xs">
              <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xs space-y-2">
                <h4 className="font-semibold text-slate-800 dark:text-slate-200 text-xs">
                  Order Information
                </h4>
                <div className="flex justify-between">
                  <span className="text-slate-500">Supplier:</span>
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {selectedOrder.supplier}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Order Date:</span>
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {selectedOrder.orderDate}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Expected Delivery:</span>
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {selectedOrder.expectedDelivery}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Total Amount:</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {selectedOrder.amount}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Status:</span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-sm ${getStatusBadge(
                      selectedOrder.status
                    )}`}
                  >
                    {selectedOrder.status}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-slate-800 dark:text-slate-200 text-xs mb-2">
                  Items Ordered
                </h4>
                <div className="border border-slate-200 dark:border-slate-800 rounded-xs p-2.5 flex items-center justify-between">
                  <p className="font-medium text-slate-900 dark:text-slate-100">
                    {selectedOrder.items}
                  </p>
                  <p className="font-bold text-slate-900 dark:text-slate-100">
                    {selectedOrder.amount}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-slate-800 dark:text-slate-200 text-xs mb-2">
                  Order Timeline
                </h4>
                <div className="space-y-2 border-l-2 border-primary/30 pl-3 ml-1 text-xs">
                  <div className="relative">
                    <p className="font-semibold text-slate-800 dark:text-slate-200">Order Placed</p>
                    <p className="text-[11px] text-slate-500">{selectedOrder.orderDate}</p>
                  </div>
                  <div className="relative">
                    <p className="font-semibold text-slate-800 dark:text-slate-200">
                      Processing &amp; Dispatch
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {selectedOrder.status === "Pending Approval"
                        ? "Awaiting authorization"
                        : "Approved & routed"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* New Purchase Order Modal */}
      <Dialog open={isNewOrderOpen} onOpenChange={setIsNewOrderOpen}>
        <DialogContent className="max-w-md rounded-xs">
          <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <DialogTitle className="text-base font-semibold">
              New Purchase Order
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleCreateOrder} className="space-y-3.5 pt-2 text-xs">
            <div>
              <Label className="text-xs font-medium">
                Supplier <span className="text-rose-500">*</span>
              </Label>
              <Select value={newSupplier} onValueChange={setNewSupplier}>
                <SelectTrigger className="h-8 text-xs rounded-xs mt-1 border-slate-200 dark:border-slate-800">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xs">
                  <SelectItem value="MedSupply Co." className="text-xs">MedSupply Co.</SelectItem>
                  <SelectItem value="PharmaCare Ltd." className="text-xs">PharmaCare Ltd.</SelectItem>
                  <SelectItem value="GlaxoSmith Pharma" className="text-xs">GlaxoSmith Pharma</SelectItem>
                  <SelectItem value="Wellness Distributors" className="text-xs">Wellness Distributors</SelectItem>
                </SelectContent>
              </Select>
            </div>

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
                  <SelectItem value="Ibuprofen 400mg" className="text-xs">Ibuprofen 400mg</SelectItem>
                  <SelectItem value="Cough Syrup 100ml" className="text-xs">Cough Syrup 100ml</SelectItem>
                  <SelectItem value="Insulin Regular 100IU" className="text-xs">Insulin Regular 100IU</SelectItem>
                </SelectContent>
              </Select>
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
                  value={newQuantity}
                  onChange={(e) => setNewQuantity(e.target.value)}
                  className="h-8 text-xs rounded-xs mt-1 border-slate-200 dark:border-slate-800"
                />
              </div>
              <div>
                <Label className="text-xs font-medium">
                  Unit Cost ($) <span className="text-rose-500">*</span>
                </Label>
                <Input
                  type="number"
                  step="0.01"
                  required
                  value={newUnitCost}
                  onChange={(e) => setNewUnitCost(e.target.value)}
                  className="h-8 text-xs rounded-xs mt-1 border-slate-200 dark:border-slate-800"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs font-medium">
                Expected Delivery <span className="text-rose-500">*</span>
              </Label>
              <Input
                type="date"
                required
                value={newExpectedDelivery}
                onChange={(e) => setNewExpectedDelivery(e.target.value)}
                className="h-8 text-xs rounded-xs mt-1 border-slate-200 dark:border-slate-800"
              />
            </div>

            <div>
              <Label className="text-xs font-medium">Priority</Label>
              <Select
                value={newPriority}
                onValueChange={(val) => setNewPriority(val as "Routine" | "Urgent")}
              >
                <SelectTrigger className="h-8 text-xs rounded-xs mt-1 border-slate-200 dark:border-slate-800">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xs">
                  <SelectItem value="Routine" className="text-xs">Routine</SelectItem>
                  <SelectItem value="Urgent" className="text-xs">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs font-medium">Notes</Label>
              <Textarea
                rows={2}
                placeholder="Special transport, storage condition instructions..."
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
                onClick={() => setIsNewOrderOpen(false)}
                className="text-xs h-8 rounded-sm border-slate-200 dark:border-slate-800"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="text-xs h-8 rounded-sm bg-primary text-white hover:bg-primary/90"
              >
                Create Order
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
