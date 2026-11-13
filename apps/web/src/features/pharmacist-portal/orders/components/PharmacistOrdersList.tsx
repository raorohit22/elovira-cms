/**
 * @file PharmacistOrdersList.tsx
 * @description Pharmacist dispensing order history with trend chart and receipt modal matching order-history.html.
 *
 * @module features/pharmacist-portal/orders/components/PharmacistOrdersList
 */

import React, { useState } from "react";
import ReactECharts from "echarts-for-react";
import {
  CheckCircle2,
  Clock,
  Eye,
  Printer,
  Search,
  ShoppingCart,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLayoutStore } from "@/store/layout";
import { toast } from "sonner";

export interface PharmacistOrderItem {
  id: string;
  patientName: string;
  patientAvatar: string;
  medicine: string;
  prescribedBy: string;
  date: string;
  amount: string;
  status: "Dispensed" | "Awaiting Pickup" | "Cancelled";
  unitQty?: number;
  unitPrice?: string;
  paymentMethod?: string;
}

const INITIAL_ORDERS: PharmacistOrderItem[] = [
  {
    id: "#ORD-6201",
    patientName: "Alberto Ripley",
    patientAvatar: "/assets/img/profiles/avatar-06.jpg",
    medicine: "Amoxicillin 250mg",
    prescribedBy: "Dr. Michael Smith",
    date: "27 May 2025",
    amount: "$12.60",
    status: "Dispensed",
    unitQty: 20,
    unitPrice: "$0.63",
    paymentMethod: "Cash",
  },
  {
    id: "#ORD-6200",
    patientName: "Susan Babin",
    patientAvatar: "/assets/img/profiles/avatar-12.jpg",
    medicine: "Paracetamol 500mg",
    prescribedBy: "Dr. Sarah Patel",
    date: "27 May 2025",
    amount: "$4.50",
    status: "Awaiting Pickup",
    unitQty: 30,
    unitPrice: "$0.15",
    paymentMethod: "Insurance",
  },
  {
    id: "#ORD-6199",
    patientName: "Carol Lam",
    patientAvatar: "/assets/img/profiles/avatar-08.jpg",
    medicine: "Ibuprofen 400mg",
    prescribedBy: "Dr. Michael Smith",
    date: "26 May 2025",
    amount: "$5.40",
    status: "Cancelled",
    unitQty: 18,
    unitPrice: "$0.30",
    paymentMethod: "Credit Card",
  },
  {
    id: "#ORD-6198",
    patientName: "Marsha Noland",
    patientAvatar: "/assets/img/profiles/avatar-22.jpg",
    medicine: "Cough Syrup 100ml",
    prescribedBy: "Dr. Sarah Patel",
    date: "26 May 2025",
    amount: "$9.60",
    status: "Dispensed",
    unitQty: 1,
    unitPrice: "$9.60",
    paymentMethod: "Cash",
  },
  {
    id: "#ORD-6197",
    patientName: "John Elsass",
    patientAvatar: "/assets/img/profiles/avatar-25.jpg",
    medicine: "Insulin Vials",
    prescribedBy: "Dr. Michael Smith",
    date: "25 May 2025",
    amount: "$62.50",
    status: "Dispensed",
    unitQty: 2,
    unitPrice: "$31.25",
    paymentMethod: "Insurance",
  },
];

export const PharmacistOrdersList: React.FC = () => {
  const [orders] = useState<PharmacistOrderItem[]>(INITIAL_ORDERS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState<PharmacistOrderItem | null>(null);

  const { themeMode } = useLayoutStore();
  const isDark = themeMode === "dark";

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.id.toLowerCase().includes(search.toLowerCase()) ||
      o.patientName.toLowerCase().includes(search.toLowerCase()) ||
      o.medicine.toLowerCase().includes(search.toLowerCase()) ||
      o.prescribedBy.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All" || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const chartOption = {
    tooltip: { trigger: "axis" },
    legend: {
      data: ["Dispensed", "Cancelled"],
      top: 5,
      right: 15,
      textStyle: { color: isDark ? "#94a3b8" : "#64748b", fontSize: 11 },
    },
    grid: { left: "3%", right: "3%", bottom: "5%", top: "18%", containLabel: true },
    xAxis: {
      type: "category",
      data: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      axisLine: { lineStyle: { color: isDark ? "#334155" : "#e2e8f0" } },
      axisLabel: { color: isDark ? "#94a3b8" : "#64748b", fontSize: 11 },
    },
    yAxis: {
      type: "value",
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: {
        lineStyle: {
          color: isDark ? "#1e293b" : "#f1f5f9",
          type: "dashed",
        },
      },
      axisLabel: { color: isDark ? "#94a3b8" : "#64748b", fontSize: 11 },
    },
    series: [
      {
        name: "Dispensed",
        type: "bar",
        barWidth: "32%",
        itemStyle: { color: "#0E9384", borderRadius: [4, 4, 0, 0] },
        data: [24, 28, 22, 30, 27, 19, 14],
      },
      {
        name: "Cancelled",
        type: "bar",
        barWidth: "32%",
        itemStyle: { color: "#E70D0D", borderRadius: [4, 4, 0, 0] },
        data: [1, 2, 0, 1, 1, 0, 1],
      },
    ],
  };

  const getStatusBadge = (status: PharmacistOrderItem["status"]) => {
    switch (status) {
      case "Dispensed":
        return "bg-emerald-50 text-emerald-600 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800";
      case "Awaiting Pickup":
        return "bg-amber-50 text-amber-600 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800";
      case "Cancelled":
        return "bg-rose-50 text-rose-600 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800";
    }
  };

  const handlePrintReceipt = (id: string) => {
    toast.success(`Printing dispensing receipt for ${id}...`);
  };

  return (
    <div className="space-y-6">
      {/* 4 KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Orders Today</p>
            <h2 className="text-2xl font-bold text-primary mb-0">32</h2>
          </div>
          <div className="w-10 h-10 rounded-xs bg-primary/10 text-primary flex items-center justify-center">
            <ShoppingCart className="w-5 h-5" />
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Dispensed</p>
            <h2 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mb-0">27</h2>
          </div>
          <div className="w-10 h-10 rounded-xs bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Awaiting Pickup</p>
            <h2 className="text-2xl font-bold text-amber-600 dark:text-amber-400 mb-0">4</h2>
          </div>
          <div className="w-10 h-10 rounded-xs bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium mb-1">Cancelled</p>
            <h2 className="text-2xl font-bold text-rose-600 dark:text-rose-400 mb-0">1</h2>
          </div>
          <div className="w-10 h-10 rounded-xs bg-rose-50 dark:bg-rose-950/40 text-rose-600 flex items-center justify-center">
            <XCircle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Orders Dispensed (Last 7 Days) Trend Chart */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Orders Dispensed (Last 7 Days)
          </h2>
          <span className="text-xs text-slate-500 font-medium">Daily Fulfillment Volume</span>
        </div>
        <div className="p-4">
          <ReactECharts option={chartOption} style={{ height: "260px" }} />
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <Input
            type="text"
            placeholder="Search by order ID, patient, or medicine..."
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
              <SelectItem value="Dispensed" className="text-xs">Dispensed</SelectItem>
              <SelectItem value="Awaiting Pickup" className="text-xs">Awaiting Pickup</SelectItem>
              <SelectItem value="Cancelled" className="text-xs">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Patient</th>
                <th className="py-3 px-4">Medicine</th>
                <th className="py-3 px-4">Prescribed By</th>
                <th className="py-3 px-4">Date</th>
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
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <img
                        src={order.patientAvatar}
                        alt={order.patientName}
                        className="w-7 h-7 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                        onError={(e) => {
                          e.currentTarget.src = "/assets/img/profiles/avatar-02.jpg";
                        }}
                      />
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {order.patientName}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-700 dark:text-slate-300 font-medium">
                    {order.medicine}
                  </td>
                  <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                    {order.prescribedBy}
                  </td>
                  <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                    {order.date}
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

      {/* View Order Receipt Modal */}
      <Dialog
        open={!!selectedOrder}
        onOpenChange={(open) => !open && setSelectedOrder(null)}
      >
        <DialogContent className="max-w-md rounded-xs">
          <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-base font-semibold">
                Order Receipt Details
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
              <div className="flex items-center gap-3">
                <img
                  src={selectedOrder.patientAvatar}
                  alt={selectedOrder.patientName}
                  className="w-12 h-12 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                />
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    {selectedOrder.patientName}
                  </h3>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-sm ${getStatusBadge(
                      selectedOrder.status
                    )}`}
                  >
                    {selectedOrder.status}
                  </span>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xs space-y-2">
                <h4 className="font-semibold text-slate-800 dark:text-slate-200 text-xs">
                  Order Information
                </h4>
                <div className="flex justify-between">
                  <span className="text-slate-500">Prescribed By:</span>
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {selectedOrder.prescribedBy}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Order Date:</span>
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {selectedOrder.date}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Payment Method:</span>
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {selectedOrder.paymentMethod || "Cash"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Total Amount:</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {selectedOrder.amount}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-slate-800 dark:text-slate-200 text-xs mb-2">
                  Prescription Dispensed
                </h4>
                <div className="border border-slate-200 dark:border-slate-800 rounded-xs p-2.5 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-slate-900 dark:text-slate-100">
                      {selectedOrder.medicine}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Qty: {selectedOrder.unitQty || 1} &bull; {selectedOrder.unitPrice || selectedOrder.amount}/unit
                    </p>
                  </div>
                  <p className="font-bold text-slate-900 dark:text-slate-100">
                    {selectedOrder.amount}
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <Button
                  onClick={() => handlePrintReceipt(selectedOrder.id)}
                  className="w-full text-xs h-9 rounded-sm bg-primary text-white hover:bg-primary/90"
                >
                  <Printer className="w-3.5 h-3.5 mr-1" />
                  Print Receipt
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
