/**
 * @file ReceptionistPaymentsList.tsx
 * @description Receptionist Billing & Payments management directory matching receptionist-payments.html.
 *
 * @module features/receptionist-portal/payments/components/ReceptionistPaymentsList
 */

import React, { useState } from "react";
import {
  Search,
  Download,
  Plus,
  MoreVertical,
  CheckCircle,
  Clock,
  Ban,
  Receipt,
  CreditCard,
  Wallet,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import user01 from "@/assets/img/users/user-01.jpg";
import user02 from "@/assets/img/users/user-02.jpg";
import user03 from "@/assets/img/users/user-03.jpg";
import user04 from "@/assets/img/users/user-04.jpg";
import user05 from "@/assets/img/users/user-05.jpg";
import doctor01 from "@/assets/img/doctors/doctor-01.jpg";
import doctor02 from "@/assets/img/doctors/doctor-02.jpg";
import doctor03 from "@/assets/img/doctors/doctor-03.jpg";
import doctor04 from "@/assets/img/doctors/doctor-04.jpg";
import doctor05 from "@/assets/img/doctors/doctor-05.jpg";

export interface PaymentItem {
  id: string;
  invoiceId: string;
  patientName: string;
  patientAvatar: string;
  doctorName: string;
  doctorSpecialty: string;
  doctorAvatar: string;
  paidDate: string;
  amount: string;
  method: "Cash" | "Card" | "PayPal" | "Insurance";
  status: "Paid" | "Pending" | "Void";
}

const INITIAL_PAYMENTS: PaymentItem[] = [
  {
    id: "1",
    invoiceId: "#INV0025",
    patientName: "James Adair",
    patientAvatar: user01,
    doctorName: "Dr. Anna Kim",
    doctorSpecialty: "Psychiatrist",
    doctorAvatar: doctor05,
    paidDate: "30 Apr 2025",
    amount: "$800",
    method: "PayPal",
    status: "Paid",
  },
  {
    id: "2",
    invoiceId: "#INV0024",
    patientName: "Emily Johnson",
    patientAvatar: user02,
    doctorName: "Dr. Mick Thompson",
    doctorSpecialty: "Cardiologist",
    doctorAvatar: doctor01,
    paidDate: "29 Apr 2025",
    amount: "$450",
    method: "Card",
    status: "Paid",
  },
  {
    id: "3",
    invoiceId: "#INV0023",
    patientName: "Michael Chen",
    patientAvatar: user03,
    doctorName: "Dr. Sarah Lee",
    doctorSpecialty: "Orthopedic",
    doctorAvatar: doctor02,
    paidDate: "29 Apr 2025",
    amount: "$1,200",
    method: "Insurance",
    status: "Paid",
  },
  {
    id: "4",
    invoiceId: "#INV0022",
    patientName: "Sophia Davis",
    patientAvatar: user04,
    doctorName: "Dr. David Miller",
    doctorSpecialty: "Neurologist",
    doctorAvatar: doctor03,
    paidDate: "28 Apr 2025",
    amount: "$320",
    method: "Cash",
    status: "Pending",
  },
  {
    id: "5",
    invoiceId: "#INV0021",
    patientName: "Robert Taylor",
    patientAvatar: user05,
    doctorName: "Dr. Emily Watson",
    doctorSpecialty: "Dermatologist",
    doctorAvatar: doctor04,
    paidDate: "28 Apr 2025",
    amount: "$650",
    method: "Card",
    status: "Void",
  },
];

export const ReceptionistPaymentsList: React.FC = () => {
  const [payments, setPayments] = useState<PaymentItem[]>(INITIAL_PAYMENTS);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("All");
  const [isNewPaymentOpen, setIsNewPaymentOpen] = useState(false);
  const [newPatient, setNewPatient] = useState("");
  const [newAmount, setNewAmount] = useState("");
  const [newMethod, setNewMethod] = useState<"Cash" | "Card" | "PayPal" | "Insurance">("Card");

  const filteredPayments = payments.filter((item) => {
    const matchesSearch =
      item.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.invoiceId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.doctorName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      selectedStatus === "All" || item.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const handleCreatePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPatient || !newAmount) {
      toast.error("Please enter patient name and amount");
      return;
    }
    const created: PaymentItem = {
      id: Date.now().toString(),
      invoiceId: `#INV00${Math.floor(Math.random() * 900 + 100)}`,
      patientName: newPatient,
      patientAvatar: user01,
      doctorName: "Dr. Mick Thompson",
      doctorSpecialty: "Cardiologist",
      doctorAvatar: doctor01,
      paidDate: "Today",
      amount: `$${newAmount}`,
      method: newMethod,
      status: "Paid",
    };
    setPayments([created, ...payments]);
    toast.success(`Payment recorded for ${newPatient}`);
    setIsNewPaymentOpen(false);
    setNewPatient("");
    setNewAmount("");
  };

  const handleExport = (format: string) => {
    toast.success(`Payments exported as ${format} successfully`);
  };

  const handleVoidPayment = (id: string) => {
    setPayments((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: "Void" } : item
      )
    );
    toast.info("Invoice marked as void");
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-bold text-foreground">Payments</h1>
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
            Total Payments : {payments.length + 560}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs font-medium rounded-xs border-slate-200 dark:border-slate-800"
              >
                <Download className="h-3.5 w-3.5 mr-1" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="text-xs">
              <DropdownMenuItem onClick={() => handleExport("PDF")}>
                Download as PDF
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("Excel")}>
                Download as Excel
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            size="sm"
            onClick={() => setIsNewPaymentOpen(true)}
            className="h-8 text-xs font-semibold rounded-xs bg-primary hover:bg-primary/95 text-white shadow-xs"
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            New Payment
          </Button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder="Search invoice, patient, doctor..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8 h-9 text-xs rounded-xs border-slate-200 dark:border-slate-800"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {(["All", "Paid", "Pending", "Void"] as const).map((status) => (
            <Button
              key={status}
              variant={selectedStatus === status ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedStatus(status)}
              className={cn(
                "h-8 text-xs font-medium rounded-xs border-slate-200 dark:border-slate-800",
                selectedStatus === status
                  ? "bg-primary text-white"
                  : "bg-white dark:bg-slate-900 text-muted-foreground hover:text-foreground"
              )}
            >
              {status}
            </Button>
          ))}
        </div>
      </div>

      {/* Table Card */}
      <Card className="rounded-xs border border-slate-200 dark:border-slate-800 shadow-xs">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-600 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4">Invoice ID</th>
                  <th className="py-3 px-4">Patient</th>
                  <th className="py-3 px-4">Doctor</th>
                  <th className="py-3 px-4">Paid Date</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Payment Method</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {filteredPayments.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-muted-foreground">
                      No payment records found.
                    </td>
                  </tr>
                ) : (
                  filteredPayments.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-900/60 transition-colors"
                    >
                      <td className="py-3 px-4 font-semibold text-primary">
                        {item.invoiceId}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={item.patientAvatar}
                            alt={item.patientName}
                            className="h-8 w-8 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                          />
                          <span className="font-medium text-foreground">
                            {item.patientName}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={item.doctorAvatar}
                            alt={item.doctorName}
                            className="h-8 w-8 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                          />
                          <div>
                            <span className="font-medium text-foreground block">
                              {item.doctorName}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                              {item.doctorSpecialty}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                        {item.paidDate}
                      </td>
                      <td className="py-3 px-4 font-bold text-foreground">
                        {item.amount}
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300">
                          {item.method === "Cash" && <Wallet className="h-3 w-3 text-emerald-600" />}
                          {item.method === "Card" && <CreditCard className="h-3 w-3 text-blue-600" />}
                          {item.method === "PayPal" && <Receipt className="h-3 w-3 text-indigo-600" />}
                          {item.method === "Insurance" && <CheckCircle className="h-3 w-3 text-purple-600" />}
                          {item.method}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold",
                            item.status === "Paid" &&
                              "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 border border-emerald-200 dark:border-emerald-800",
                            item.status === "Pending" &&
                              "bg-amber-50 dark:bg-amber-950/40 text-amber-600 border border-amber-200 dark:border-amber-800",
                            item.status === "Void" &&
                              "bg-rose-50 dark:bg-rose-950/40 text-rose-600 border border-rose-200 dark:border-rose-800"
                          )}
                        >
                          {item.status === "Paid" && <CheckCircle className="h-3 w-3" />}
                          {item.status === "Pending" && <Clock className="h-3 w-3" />}
                          {item.status === "Void" && <Ban className="h-3 w-3" />}
                          {item.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-muted-foreground hover:text-foreground"
                            >
                              <MoreVertical className="h-3.5 w-3.5" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="text-xs">
                            <DropdownMenuItem
                              onClick={() => toast.success(`Receipt printed for ${item.invoiceId}`)}
                            >
                              Print Receipt
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleVoidPayment(item.id)}>
                              Void Payment
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* New Payment Modal */}
      <Dialog open={isNewPaymentOpen} onOpenChange={setIsNewPaymentOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold">New Payment Collection</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreatePayment} className="space-y-4 pt-2">
            <div>
              <label className="text-xs font-semibold text-foreground block mb-1">
                Patient Name
              </label>
              <Input
                placeholder="e.g. John Doe"
                value={newPatient}
                onChange={(e) => setNewPatient(e.target.value)}
                className="h-9 text-xs rounded-xs"
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-foreground block mb-1">
                Amount ($)
              </label>
              <Input
                type="number"
                placeholder="e.g. 250"
                value={newAmount}
                onChange={(e) => setNewAmount(e.target.value)}
                className="h-9 text-xs rounded-xs"
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-foreground block mb-1">
                Payment Method
              </label>
              <select
                aria-label="Payment Method"
                value={newMethod}
                onChange={(e) =>
                  setNewMethod(e.target.value as "Cash" | "Card" | "PayPal" | "Insurance")
                }
                className="w-full h-9 px-3 text-xs rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-foreground"
              >
                <option value="Card">Credit / Debit Card</option>
                <option value="Cash">Cash</option>
                <option value="PayPal">PayPal</option>
                <option value="Insurance">Health Insurance</option>
              </select>
            </div>
            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsNewPaymentOpen(false)}
                className="h-8 text-xs rounded-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="h-8 text-xs font-semibold rounded-xs bg-primary hover:bg-primary/95 text-white"
              >
                Collect Payment
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
