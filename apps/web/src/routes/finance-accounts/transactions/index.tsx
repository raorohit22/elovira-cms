/**
 * @file index.tsx
 * @description Finance & Accounts - Transactions & General Ledger Trial Balance Workspace.
 * @module routes/finance-accounts/transactions/index
 */

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Download, FileSpreadsheet, FileText } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import {
  Badge,
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  toast,
} from "@elovira/ui";
import { TransactionsTableView } from "@/features/finance/transactions/components/TransactionsTableView";
import type { TransactionItem } from "@/features/finance/transactions/types/transaction";
import { apiClient, downloadProtectedFile } from "@/lib/api-client";
import { useAccountingTrialBalance, useJournalEntries } from "@/lib/hooks/use-billing";
import { formatStatusText } from "@/lib/display-labels";

function TransactionsPage() {
  const [activeTab, setActiveTab] = useState<"transactions" | "ledger">("transactions");

  const { data: transactions = [] } = useQuery<TransactionItem[]>({
    queryKey: ["clinic", "finance", "transactions"],
    queryFn: () => apiClient.get<TransactionItem[]>("/clinic/finance/transactions"),
    staleTime: 30_000,
  });

  const { data: trialBalance } = useAccountingTrialBalance();
  const { data: journalEntries = [] } = useJournalEntries();

  const exportTrialBalance = async (format: "xlsx" | "pdf" | "csv") => {
    try {
      await downloadProtectedFile(
        `/clinic/reports/export?type=trial-balance&format=${format}`,
        `trial-balance.${format}`,
      );
      toast.success(`Exported Trial Balance (${format.toUpperCase()})`);
    } catch {
      toast.error("Unable to export Trial Balance");
    }
  };

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title=""
        breadcrumb={[
          { title: "Finance & Accounts", path: "#" },
          { title: activeTab === "transactions" ? "Transactions" : "General Ledger" },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant={activeTab === "transactions" ? "default" : "outline"}
              onClick={() => setActiveTab("transactions")}
              className="text-xs h-8 rounded-sm"
            >
              Payment Ledger
            </Button>
            <Button
              size="sm"
              variant={activeTab === "ledger" ? "default" : "outline"}
              onClick={() => setActiveTab("ledger")}
              className="text-xs h-8 rounded-sm"
            >
              General Ledger &amp; Trial Balance
            </Button>
          </div>
        }
      />

      {activeTab === "transactions" ? (
        <TransactionsTableView transactions={transactions} />
      ) : (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm p-4">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Trial Balance
                </h4>
                {trialBalance && (
                  <Badge
                    variant="outline"
                    className={
                      trialBalance.isBalanced
                        ? "text-emerald-700 border-emerald-300 bg-emerald-50 text-xs"
                        : "text-rose-700 border-rose-300 bg-rose-50 text-xs"
                    }
                  >
                    <CheckCircle2 className="w-3 h-3 mr-1" />
                    {trialBalance.isBalanced ? "Balanced" : "Out of Balance"} (DR $
                    {trialBalance.totalDebits.toFixed(2)} = CR $
                    {trialBalance.totalCredits.toFixed(2)})
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={() => exportTrialBalance("xlsx")}>
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" /> Excel
                </Button>
                <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={() => exportTrialBalance("pdf")}>
                  <FileText className="w-3.5 h-3.5 text-rose-600" /> PDF
                </Button>
                <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={() => exportTrialBalance("csv")}>
                  <Download className="w-3.5 h-3.5" /> CSV
                </Button>
              </div>
            </div>

            <Table className="text-xs">
              <TableHeader className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="py-2.5 px-3 h-auto">Account #</TableHead>
                  <TableHead className="py-2.5 px-3 h-auto">Account Name</TableHead>
                  <TableHead className="py-2.5 px-3 h-auto">Type</TableHead>
                  <TableHead className="py-2.5 px-3 h-auto text-right">Debit</TableHead>
                  <TableHead className="py-2.5 px-3 h-auto text-right">Credit</TableHead>
                  <TableHead className="py-2.5 px-3 h-auto text-right">Net Balance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
                {(trialBalance?.accounts || []).map((acc) => (
                  <TableRow key={acc.accountId}>
                    <TableCell className="py-2 px-3 font-mono">{acc.accountNumber}</TableCell>
                    <TableCell className="py-2 px-3 font-medium">{acc.accountName}</TableCell>
                    <TableCell className="py-2 px-3">{acc.rootType}</TableCell>
                    <TableCell className="py-2 px-3 text-right font-mono">${acc.totalDebit.toFixed(2)}</TableCell>
                    <TableCell className="py-2 px-3 text-right font-mono">${acc.totalCredit.toFixed(2)}</TableCell>
                    <TableCell className="py-2 px-3 text-right font-mono font-semibold">${acc.netBalance.toFixed(2)}</TableCell>
                  </TableRow>
                ))}
                {(!trialBalance || trialBalance.accounts.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={6} className="py-6 text-center text-slate-400">
                      No General Ledger entries posted yet. Issue an invoice to populate double-entry journals.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm p-4">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
              Submitted Journal Vouchers ({journalEntries.length})
            </h4>
            <Table className="text-xs">
              <TableHeader className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="py-2 px-3 h-auto">Voucher #</TableHead>
                  <TableHead className="py-2 px-3 h-auto">Date</TableHead>
                  <TableHead className="py-2 px-3 h-auto">Description</TableHead>
                  <TableHead className="py-2 px-3 h-auto text-right">Debit / Credit</TableHead>
                  <TableHead className="py-2 px-3 h-auto">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
                {journalEntries.map((je) => (
                  <TableRow key={je.id}>
                    <TableCell className="py-2 px-3 font-mono font-semibold">{je.voucherNo}</TableCell>
                    <TableCell className="py-2 px-3">{new Date(je.postingDate).toLocaleDateString()}</TableCell>
                    <TableCell className="py-2 px-3">{je.userRemark || "-"}</TableCell>
                    <TableCell className="py-2 px-3 text-right font-mono">${je.totalDebit.toFixed(2)}</TableCell>
                    <TableCell className="py-2 px-3"><Badge variant="outline" className="text-[11px]">{formatStatusText(je.status)}</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </div>
  );
}

export default TransactionsPage;
