/**
 * @file ReceptionistPaymentsList.tsx
 * @description Receptionist Billing & Payments wired to `/clinic/finance/transactions` & `/clinic/invoices`.
 *
 * @module features/receptionist-portal/payments/components/ReceptionistPaymentsList
 */

import React, { useMemo, useState } from "react";
import { Search, Plus, CheckCircle, Receipt } from "lucide-react";
import {
  Card,
  CardContent,
  Button,
  Input,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@elovira/ui";
import { toast } from "sonner";
import { useFinanceTransactions } from "@/lib/hooks/use-finance";
import { useInvoices, useRecordPayment, type RecordPaymentPayload } from "@/lib/hooks/use-billing";

export const ReceptionistPaymentsList: React.FC = () => {
  const { data: transactions = [], isLoading } = useFinanceTransactions();
  const { data: invoicesRaw } = useInvoices(1, 100);
  const invoices = Array.isArray(invoicesRaw) ? invoicesRaw : invoicesRaw?.data ?? [];
  const recordPayment = useRecordPayment();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [isNewOpen, setIsNewOpen] = useState(false);
  const [invoiceId, setInvoiceId] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<RecordPaymentPayload["paymentMethod"]>("CREDIT_CARD");

  const unpaidInvoices = invoices.filter((i) => Number(i.balanceAmount ?? i.totalAmount - i.paidAmount) > 0);

  const filtered = useMemo(
    () =>
      transactions.filter((item) => {
        const q = searchTerm.toLowerCase();
        const matchesSearch =
          !q ||
          item.patient.name.toLowerCase().includes(q) ||
          item.transactionId.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q);
        const matchesStatus = selectedStatus === "All" || item.status === selectedStatus;
        return matchesSearch && matchesStatus;
      }),
    [transactions, searchTerm, selectedStatus],
  );

  const totalCollected = transactions.reduce((s, t) => s + Number(t.amount || 0), 0);

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = invoiceId || unpaidInvoices[0]?.id;
    if (!targetId || !amount) {
      toast.error("Select an open invoice and enter payment amount");
      return;
    }
    try {
      await recordPayment.mutateAsync({
        invoiceId: targetId,
        amount: Number(amount),
        paymentMethod: method,
      });
      toast.success("Payment recorded");
      setIsNewOpen(false);
      setAmount("");
    } catch {
      toast.error("Failed to record payment");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-lg font-bold text-foreground">Payments &amp; Receipts</h1>
          <p className="text-xs text-muted-foreground">Front-desk invoice collections and payment ledger</p>
        </div>
        <Button onClick={() => setIsNewOpen(true)} size="sm" className="h-8 text-xs font-semibold rounded-xs bg-primary text-white">
          <Plus className="h-3.5 w-3.5 mr-1" /> Record Payment
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <Card className="border-slate-200 dark:border-slate-800 rounded-xs"><CardContent className="p-4 flex items-center justify-between"><div><p className="text-muted-foreground mb-1">Total Collected</p><h2 className="text-xl font-bold">${totalCollected.toLocaleString("en-US", { minimumFractionDigits: 2 })}</h2></div><CheckCircle className="w-6 h-6 text-emerald-600" /></CardContent></Card>
        <Card className="border-slate-200 dark:border-slate-800 rounded-xs"><CardContent className="p-4 flex items-center justify-between"><div><p className="text-muted-foreground mb-1">Transactions</p><h2 className="text-xl font-bold">{transactions.length}</h2></div><Receipt className="w-6 h-6 text-primary" /></CardContent></Card>
        <Card className="border-slate-200 dark:border-slate-800 rounded-xs"><CardContent className="p-4 flex items-center justify-between"><div><p className="text-muted-foreground mb-1">Open Invoices</p><h2 className="text-xl font-bold">{unpaidInvoices.length}</h2></div><Receipt className="w-6 h-6 text-amber-600" /></CardContent></Card>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search receipt or patient..." className="pl-8 h-8 text-xs rounded-xs" />
        </div>
        <div className="flex gap-2">
          {["All", "Completed"].map((st) => (
            <Button key={st} type="button" variant={selectedStatus === st ? "default" : "outline"} size="sm" onClick={() => setSelectedStatus(st)} className="h-7 text-xs">
              {st}
            </Button>
          ))}
        </div>
      </div>

      <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Transaction</th>
                  <th className="px-4 py-3 font-semibold">Patient</th>
                  <th className="px-4 py-3 font-semibold">Description</th>
                  <th className="px-4 py-3 font-semibold">Paid Date</th>
                  <th className="px-4 py-3 font-semibold">Method</th>
                  <th className="px-4 py-3 font-semibold">Amount</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-6 text-center text-muted-foreground">{isLoading ? "Loading payments..." : "No payments found."}</td></tr>
                ) : (
                  filtered.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3 font-mono font-semibold">{item.transactionId}</td>
                      <td className="px-4 py-3 font-semibold">{item.patient.name}</td>
                      <td className="px-4 py-3 text-muted-foreground">{item.description}</td>
                      <td className="px-4 py-3">{item.paidDate}</td>
                      <td className="px-4 py-3">{item.paymentMethod}</td>
                      <td className="px-4 py-3 font-semibold">${Number(item.amount || 0).toFixed(2)}</td>
                      <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-xs text-[10px] font-semibold bg-emerald-500/10 text-emerald-600">{item.status}</span></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isNewOpen} onOpenChange={setIsNewOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle className="text-base font-bold">Record Invoice Payment</DialogTitle></DialogHeader>
          <form onSubmit={handleRecordPayment} className="space-y-3 text-xs">
            <div>
              <label className="font-semibold block mb-1">Open Invoice *</label>
              <select value={invoiceId || unpaidInvoices[0]?.id || ""} onChange={(e) => setInvoiceId(e.target.value)} className="w-full h-8 rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2" required>
                {unpaidInvoices.length === 0 ? <option value="">No unpaid invoices</option> : unpaidInvoices.map((inv) => (
                  <option key={inv.id} value={inv.id}>#{inv.invoiceNumber} — {inv.patientName || inv.patientId} (${Number(inv.balanceAmount ?? inv.totalAmount).toFixed(2)} due)</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="font-semibold block mb-1">Amount ($) *</label><Input type="number" step="0.01" min="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className="h-8 text-xs" required /></div>
              <div>
                <label className="font-semibold block mb-1">Method</label>
                <select value={method} onChange={(e) => setMethod(e.target.value as RecordPaymentPayload["paymentMethod"])} className="w-full h-8 rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2">
                  <option value="CREDIT_CARD">Credit Card</option>
                  <option value="CASH">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="INSURANCE">Insurance</option>
                </select>
              </div>
            </div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsNewOpen(false)}>Cancel</Button>
              <Button type="submit" size="sm" disabled={recordPayment.isPending || unpaidInvoices.length === 0} className="bg-primary text-white">Submit Payment</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
