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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  toast,
  Label,
} from "@elovira/ui";
import { useFinanceTransactions } from "@/lib/hooks/use-finance";
import { useInvoices, useRecordPayment, type RecordPaymentPayload } from "@/lib/hooks/use-billing";
import {
  formatPaymentMethodLabel,
  formatStatusText,
} from "@/lib/display-labels";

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
          <Table className="text-xs">
            <TableHeader className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500">
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-4 py-3 h-auto font-semibold">Transaction</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold">Patient</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold">Description</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold">Paid Date</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold">Method</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold">Amount</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="px-4 py-6 text-center text-muted-foreground">{isLoading ? "Loading payments..." : "No payments found."}</TableCell></TableRow>
              ) : (
                filtered.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="px-4 py-3 font-mono font-semibold">{item.transactionId}</TableCell>
                    <TableCell className="px-4 py-3 font-semibold">{item.patient.name}</TableCell>
                    <TableCell className="px-4 py-3 text-muted-foreground">{item.description}</TableCell>
                    <TableCell className="px-4 py-3">{item.paidDate}</TableCell>
                    <TableCell className="px-4 py-3">{formatPaymentMethodLabel(item.paymentMethod)}</TableCell>
                    <TableCell className="px-4 py-3 font-semibold">${Number(item.amount || 0).toFixed(2)}</TableCell>
                    <TableCell className="px-4 py-3"><span className="px-2 py-0.5 rounded-xs text-[10px] font-semibold bg-emerald-500/10 text-emerald-600">{formatStatusText(item.status)}</span></TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isNewOpen} onOpenChange={setIsNewOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle className="text-base font-bold">Record Invoice Payment</DialogTitle></DialogHeader>
          <form onSubmit={handleRecordPayment} className="space-y-3 text-xs">
            <div>
              <Label className="font-semibold block mb-1">Open Invoice *</Label>
              <Select
                value={unpaidInvoices.length === 0 ? "__none__" : invoiceId || unpaidInvoices[0]?.id || undefined}
                onValueChange={(value) => {
                  if (value !== "__none__") setInvoiceId(value);
                }}
                disabled={unpaidInvoices.length === 0}
              >
                <SelectTrigger className="w-full h-8 text-xs rounded-xs">
                  <SelectValue placeholder="Select unpaid invoice" />
                </SelectTrigger>
                <SelectContent>
                  {unpaidInvoices.length === 0 ? (
                    <SelectItem value="__none__">No unpaid invoices</SelectItem>
                  ) : (
                    unpaidInvoices.map((inv) => (
                      <SelectItem key={inv.id} value={inv.id}>
                        #{inv.invoiceNumber} — {inv.patientName || inv.patientId} (${Number(inv.balanceAmount ?? inv.totalAmount).toFixed(2)} due)
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="font-semibold block mb-1">Amount ($) *</Label><Input type="number" step="0.01" min="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className="h-8 text-xs" required /></div>
              <div>
                <Label className="font-semibold block mb-1">Method</Label>
                <Select value={method} onValueChange={(value) => setMethod(value as RecordPaymentPayload["paymentMethod"])}>
                  <SelectTrigger className="w-full h-8 text-xs rounded-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CREDIT_CARD">Credit Card</SelectItem>
                    <SelectItem value="CASH">Cash</SelectItem>
                    <SelectItem value="UPI">UPI</SelectItem>
                    <SelectItem value="INSURANCE">Insurance</SelectItem>
                  </SelectContent>
                </Select>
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
