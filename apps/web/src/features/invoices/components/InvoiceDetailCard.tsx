/**
 * @file InvoiceDetailCard.tsx
 * @description Live clinical tax invoice detail & print/PDF export card.
 * @module features/invoices/components/InvoiceDetailCard
 */

import React from "react";
import { Printer, Download } from "lucide-react";
import {
  Card,
  CardContent,
  Badge,
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@elovira/ui";
import type { Invoice } from "@/lib/hooks/use-billing";
import logo from "@/assets/img/logo.svg";
import logoWhite from "@/assets/img/logo-white.svg";
import { formatStatusText } from "@/lib/display-labels";

export interface InvoiceDetailCardProps {
  invoice?: Invoice | null;
  onPrint?: () => void;
  onDownload?: () => void;
}

function formatDateLabel(raw?: string): string {
  if (!raw) return "-";
  const d = new Date(raw);
  return Number.isNaN(d.getTime())
    ? raw
    : new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(d);
}

export const InvoiceDetailCard: React.FC<InvoiceDetailCardProps> = ({
  invoice,
  onPrint,
  onDownload,
}) => {
  if (!invoice) {
    return (
      <Card className="border-slate-200 dark:border-slate-800 shadow-xs bg-white dark:bg-slate-900 rounded-sm">
        <CardContent className="p-8 text-center text-sm text-slate-500">
          Select an invoice from the Invoices ledger to inspect its tax breakdown and PDF receipt.
        </CardContent>
      </Card>
    );
  }

  const items = invoice.items || [];
  const statusUpper = String(invoice.status || "ISSUED").toUpperCase();
  const badgeClass =
    statusUpper === "PAID"
      ? "bg-emerald-600 text-white"
      : statusUpper === "PARTIALLY_PAID"
        ? "bg-amber-600 text-white"
        : "bg-red-500 text-white";

  return (
    <Card className="pt-2! border-slate-200 dark:border-slate-800 shadow-xs bg-white dark:bg-slate-900 rounded-sm">
      <CardContent className="p-4 md:p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <div>
            <img src={logo} className="dark:hidden h-8" alt="Elovira" />
            <img src={logoWhite} className="hidden dark:block h-8" alt="Elovira" />
          </div>
          <Badge className={`${badgeClass} border-0 py-1 px-2.5 rounded-sm text-xs font-medium shadow-none`}>
            {formatStatusText(invoice.status || "Issued")}
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-4 border-b border-slate-200 dark:border-slate-800 text-sm">
          <div>
            <h5 className="mb-2 text-base font-bold text-slate-900 dark:text-white">
              Invoice Details
            </h5>
            <p className="text-slate-600 dark:text-slate-400 mb-1">
              Invoice Number :{" "}
              <span className="text-slate-900 dark:text-white font-semibold font-mono">
                {invoice.invoiceNumber}
              </span>
            </p>
            <p className="text-slate-600 dark:text-slate-400 mb-1">
              Issued On :{" "}
              <span className="text-slate-900 dark:text-white font-medium">
                {formatDateLabel(invoice.createdAt)}
              </span>
            </p>
            <p className="text-slate-600 dark:text-slate-400">
              Due Date :{" "}
              <span className="text-slate-900 dark:text-white font-medium">
                {formatDateLabel(invoice.dueDate)}
              </span>
            </p>
          </div>

          <div>
            <h5 className="mb-2 text-base font-bold text-slate-900 dark:text-white">
              Billed By
            </h5>
            <p className="text-slate-900 dark:text-white font-medium mb-1">
              Elovira Clinical Center
            </p>
            <p className="text-slate-600 dark:text-slate-400 text-xs">
              Tenant ID: <span className="font-mono">{invoice.tenantId}</span>
            </p>
          </div>

          <div className="md:text-right">
            <h5 className="mb-2 text-base font-bold text-slate-900 dark:text-white">
              Invoice To
            </h5>
            <p className="text-slate-900 dark:text-white font-medium mb-1">
              {invoice.patientName || "Clinical Patient"}
            </p>
            <p className="text-slate-600 dark:text-slate-400 text-xs font-mono">
              MRN: {invoice.patientMrn || invoice.patientId}
            </p>
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
          <Table className="whitespace-nowrap">
            <TableHeader className="bg-slate-50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300">
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-4 py-3 h-auto font-semibold border-b">#</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold border-b">Service / Code</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold border-b">Description</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold border-b">Unit Cost</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold border-b">Qty</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold border-b">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="px-4 py-4 text-center text-xs text-slate-500">
                    Consolidated clinical encounter billing
                  </TableCell>
                </TableRow>
              ) : (
                items.map((item, idx) => (
                  <TableRow key={`${item.itemCode || idx}-${idx}`}>
                    <TableCell className="px-4 py-3">{idx + 1}</TableCell>
                    <TableCell className="px-4 py-3 font-mono text-xs">{item.itemCode || item.itemType || "SVC"}</TableCell>
                    <TableCell className="px-4 py-3">{item.description}</TableCell>
                    <TableCell className="px-4 py-3">${Number(item.unitPrice).toFixed(2)}</TableCell>
                    <TableCell className="px-4 py-3">{item.quantity}</TableCell>
                    <TableCell className="px-4 py-3 font-semibold">
                      ${Number(item.total ?? item.unitPrice * item.quantity).toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
            <h6 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
              Compliance & Settlement
            </h6>
            <p>Paid Amount: <strong className="text-slate-900 dark:text-white">${Number(invoice.paidAmount).toFixed(2)}</strong></p>
            <p>Balance Due: <strong className="text-slate-900 dark:text-white">${Number(invoice.balanceAmount).toFixed(2)}</strong></p>
            <p>All regional tax lines are posted automatically to the General Ledger.</p>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">Subtotal</span>
              <span className="font-semibold">${Number(invoice.subtotal).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">GST / VAT Tax</span>
              <span className="font-semibold">${Number(invoice.taxAmount).toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
              <span className="text-slate-600 dark:text-slate-400">Discount</span>
              <span className="font-semibold text-rose-500">-${Number(invoice.discountAmount).toFixed(2)}</span>
            </div>
            <div className="flex justify-between pt-1 text-base font-bold text-slate-900 dark:text-white">
              <span>Total Payable</span>
              <span>${Number(invoice.totalAmount).toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 pt-2">
          <Button size="sm" variant="outline" onClick={onPrint}>
            <Printer className="w-4 h-4 mr-1.5" />
            Print
          </Button>
          <Button size="sm" className="bg-primary hover:bg-primary-hover text-white" onClick={onDownload}>
            <Download className="w-4 h-4 mr-1.5" />
            Download PDF
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
