/**
 * @file PatientInvoicesList.tsx
 * @description Patient billing and invoice statements with payment status and receipts matching patient-invoices.html.
 *
 * @module features/patient-portal/invoices/components/PatientInvoicesList
 */

import React, { useState } from "react";
import { Search, Eye, Download, CreditCard, ChevronDown } from "lucide-react";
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

interface InvoiceRecord {
  id: string;
  description: string;
  doctor: string;
  createdDate: string;
  dueDate: string;
  amount: number;
  status: "Paid" | "Pending" | "Overdue";
}

const INVOICES_DATA: InvoiceRecord[] = [
  {
    id: "INV-0089",
    description: "Cardiology Consultation & ECG Test",
    doctor: "Dr. Mick Thompson",
    createdDate: "20 Apr 2025",
    dueDate: "20 May 2025",
    amount: 450,
    status: "Paid",
  },
  {
    id: "INV-0088",
    description: "Dental Extraction & Post-Op Review",
    doctor: "Dr. Sarah Johnson",
    createdDate: "25 Mar 2025",
    dueDate: "25 Apr 2025",
    amount: 350,
    status: "Paid",
  },
  {
    id: "INV-0087",
    description: "Pediatric Wellness Checkup",
    doctor: "Dr. Emily Carter",
    createdDate: "16 Mar 2025",
    dueDate: "16 Apr 2025",
    amount: 220,
    status: "Pending",
  },
  {
    id: "INV-0086",
    description: "Gynecological Ultrasound Examination",
    doctor: "Dr. David Lee",
    createdDate: "12 Feb 2025",
    dueDate: "12 Mar 2025",
    amount: 310,
    status: "Paid",
  },
  {
    id: "INV-0085",
    description: "Psychiatric Therapy Session",
    doctor: "Dr. Anna Kim",
    createdDate: "04 Jan 2025",
    dueDate: "04 Feb 2025",
    amount: 400,
    status: "Overdue",
  },
  {
    id: "INV-0084",
    description: "General Blood Panel & Urine Analysis",
    doctor: "Dr. John Smith",
    createdDate: "15 Dec 2024",
    dueDate: "15 Jan 2025",
    amount: 180,
    status: "Paid",
  },
];

export const PatientInvoicesList: React.FC = () => {
  const [invoices] = useState<InvoiceRecord[]>(INVOICES_DATA);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [sortBy, setSortBy] = useState<"Recent" | "Oldest">("Recent");
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceRecord | null>(null);

  const filteredInvoices = invoices
    .filter((inv) => {
      const matchesSearch =
        inv.description.toLowerCase().includes(search.toLowerCase()) ||
        inv.id.toLowerCase().includes(search.toLowerCase()) ||
        inv.doctor.toLowerCase().includes(search.toLowerCase());

      if (!matchesSearch) return false;
      if (activeTab === "Paid") return inv.status === "Paid";
      if (activeTab === "Pending") return inv.status === "Pending";
      if (activeTab === "Overdue") return inv.status === "Overdue";
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "Recent") return b.id.localeCompare(a.id);
      return a.id.localeCompare(b.id);
    });

  const getStatusBadge = (status: InvoiceRecord["status"]) => {
    switch (status) {
      case "Paid":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            Paid
          </span>
        );
      case "Pending":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
            Pending
          </span>
        );
      case "Overdue":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800">
            Overdue
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-4">
      {/* Search and Filters */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 w-full sm:w-auto">
            {["All", "Paid", "Pending", "Overdue"].map((tab) => (
              <Button
                key={tab}
                variant={activeTab === tab ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveTab(tab)}
                className={`h-8 text-xs rounded-xs font-semibold ${
                  activeTab === tab
                    ? "bg-primary text-white"
                    : "border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                }`}
              >
                {tab}
              </Button>
            ))}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-60">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <Input
                type="text"
                placeholder="Search invoice or doctor..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-8 pl-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 bg-transparent"
              />
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 flex items-center gap-1 shrink-0"
                >
                  Sort: {sortBy} <ChevronDown className="w-3 h-3 text-slate-400" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-28 rounded-xs">
                <DropdownMenuItem
                  onClick={() => setSortBy("Recent")}
                  className="text-xs cursor-pointer"
                >
                  Recent
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setSortBy("Oldest")}
                  className="text-xs cursor-pointer"
                >
                  Oldest
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Invoice ID</th>
                <th className="py-3 px-4">Description &amp; Doctor</th>
                <th className="py-3 px-4">Created Date</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredInvoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-mono font-semibold text-slate-900 dark:text-slate-100">
                    {inv.id}
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-slate-900 dark:text-slate-100 mb-0">
                      {inv.description}
                    </p>
                    <p className="text-[11px] text-slate-400 mb-0">
                      {inv.doctor}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
                    {inv.createdDate}
                  </td>
                  <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
                    {inv.dueDate}
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-slate-100">
                    ${inv.amount}
                  </td>
                  <td className="py-3 px-4">
                    {getStatusBadge(inv.status)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setSelectedInvoice(inv)}
                        className="h-7 w-7 rounded-xs border-slate-200 dark:border-slate-700 shadow-xs text-slate-600 dark:text-slate-300"
                        title="View Invoice"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => toast.success(`Receipt downloaded for ${inv.id}`)}
                        className="h-7 w-7 rounded-xs border-slate-200 dark:border-slate-700 shadow-xs text-slate-600 dark:text-slate-300"
                        title="Download Receipt"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </Button>
                      {inv.status !== "Paid" && (
                        <Button
                          size="sm"
                          onClick={() => toast.success(`Redirecting to payment gateway for ${inv.id}`)}
                          className="h-7 px-2 text-[11px] rounded-xs bg-primary hover:bg-primary/95 text-white font-medium ml-1"
                        >
                          <CreditCard className="w-3 h-3 mr-1" /> Pay Now
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Detail Dialog */}
      <Dialog open={!!selectedInvoice} onOpenChange={() => setSelectedInvoice(null)}>
        <DialogContent className="max-w-md rounded-xs p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center justify-between">
              <span>Invoice {selectedInvoice?.id}</span>
              {selectedInvoice && getStatusBadge(selectedInvoice.status)}
            </DialogTitle>
          </DialogHeader>

          <div className="py-3 text-xs space-y-4">
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xs border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Service:</span>
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {selectedInvoice?.description}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Provider:</span>
                <span className="text-slate-800 dark:text-slate-200">
                  {selectedInvoice?.doctor}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Created:</span>
                <span className="text-slate-800 dark:text-slate-200">
                  {selectedInvoice?.createdDate}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Due Date:</span>
                <span className="text-slate-800 dark:text-slate-200">
                  {selectedInvoice?.dueDate}
                </span>
              </div>
              <div className="border-t border-slate-200 dark:border-slate-700 pt-2 flex justify-between font-bold text-sm">
                <span>Total Due:</span>
                <span className="text-primary">${selectedInvoice?.amount}</span>
              </div>
            </div>
          </div>

          <DialogFooter className="flex justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedInvoice(null)}
              className="h-8 text-xs rounded-xs"
            >
              Close
            </Button>
            <Button
              size="sm"
              onClick={() => {
                if (selectedInvoice) toast.success(`Receipt downloaded for ${selectedInvoice.id}`);
                setSelectedInvoice(null);
              }}
              className="h-8 text-xs rounded-xs bg-primary text-white"
            >
              <Download className="w-3.5 h-3.5 mr-1" /> Download Receipt
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
