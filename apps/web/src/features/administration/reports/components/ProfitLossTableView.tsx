/**
 * @file ProfitLossTableView.tsx
 * @description Financial accounting statement table for Profit & Loss Report matching profit-and-loss.html.
 *
 * Implements:
 * - Columns: Financial Item, Jan 2025, Feb 2025, Mar 2025, Apr 2025, May 2025, Total
 * - Visual hierarchy for:
 *   - Category Header rows (Income, Expense)
 *   - Individual Line Item rows
 *   - Subtotal rows (Gross Profit, Total Expense)
 *   - Final Net Income row with primary/emerald emphasis
 * - Standardized design tokens: rounded-xs card, shadow-xs, border-slate-200
 *
 * @module features/administration/reports/components/ProfitLossTableView
 */

import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@elovira/ui";
import type { ProfitLossStatementRow } from "../types/profit-loss";

export interface ProfitLossTableViewProps {
  rows: ProfitLossStatementRow[];
}

export const ProfitLossTableView: React.FC<ProfitLossTableViewProps> = ({
  rows,
}) => {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
      <Table>
        {/* Table Header */}
        <TableHeader>
          <TableRow className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-850 hover:bg-slate-50/70">
            <TableHead className="px-5 py-3 h-auto text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 min-w-[220px] border-r border-slate-200 dark:border-slate-800">
              Statement Item
            </TableHead>
            <TableHead className="px-4 py-3 h-auto text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 text-right min-w-[110px]">
              Jan 2025
            </TableHead>
            <TableHead className="px-4 py-3 h-auto text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 text-right min-w-[110px]">
              Feb 2025
            </TableHead>
            <TableHead className="px-4 py-3 h-auto text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 text-right min-w-[110px]">
              Mar 2025
            </TableHead>
            <TableHead className="px-4 py-3 h-auto text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 text-right min-w-[110px]">
              Apr 2025
            </TableHead>
            <TableHead className="px-4 py-3 h-auto text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 text-right min-w-[110px]">
              May 2025
            </TableHead>
            <TableHead className="px-5 py-3 h-auto text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white text-right min-w-[120px] bg-slate-100/50 dark:bg-slate-800/40">
              Total
            </TableHead>
          </TableRow>
        </TableHeader>

        {/* Table Body */}
        <TableBody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
          {rows.map((row) => {
            if (row.type === "header") {
              return (
                <TableRow key={row.id} className="bg-slate-50/60 dark:bg-slate-800/40 font-bold hover:bg-slate-50/60">
                  <TableCell colSpan={7} className="px-5 py-2.5 text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    {row.title}
                  </TableCell>
                </TableRow>
              );
            }

            if (row.type === "subtotal") {
              return (
                <TableRow key={row.id} className="bg-slate-50/80 dark:bg-slate-800/50 font-bold border-t-2 border-b-2 border-slate-200 dark:border-slate-700">
                  <TableCell className="px-5 py-3 text-xs font-bold text-slate-900 dark:text-white border-r border-slate-200 dark:border-slate-800">
                    {row.title}
                  </TableCell>
                  <TableCell className="px-4 py-3 text-right font-bold text-slate-900 dark:text-white">{row.jan}</TableCell>
                  <TableCell className="px-4 py-3 text-right font-bold text-slate-900 dark:text-white">{row.feb}</TableCell>
                  <TableCell className="px-4 py-3 text-right font-bold text-slate-900 dark:text-white">{row.mar}</TableCell>
                  <TableCell className="px-4 py-3 text-right font-bold text-slate-900 dark:text-white">{row.apr}</TableCell>
                  <TableCell className="px-4 py-3 text-right font-bold text-slate-900 dark:text-white">{row.may}</TableCell>
                  <TableCell className="px-5 py-3 text-right font-extrabold text-slate-900 dark:text-white bg-slate-100/70 dark:bg-slate-800/60">
                    {row.total}
                  </TableCell>
                </TableRow>
              );
            }

            if (row.type === "total") {
              return (
                <TableRow key={row.id} className="bg-primary/5 dark:bg-primary/10 font-bold border-t-2 border-primary/30 hover:bg-primary/10">
                  <TableCell className="px-5 py-3.5 text-sm font-bold text-primary border-r border-slate-200 dark:border-slate-800">
                    {row.title}
                  </TableCell>
                  <TableCell className="px-4 py-3.5 text-right font-bold text-slate-900 dark:text-white">{row.jan}</TableCell>
                  <TableCell className="px-4 py-3.5 text-right font-bold text-slate-900 dark:text-white">{row.feb}</TableCell>
                  <TableCell className="px-4 py-3.5 text-right font-bold text-slate-900 dark:text-white">{row.mar}</TableCell>
                  <TableCell className="px-4 py-3.5 text-right font-bold text-slate-900 dark:text-white">{row.apr}</TableCell>
                  <TableCell className="px-4 py-3.5 text-right font-bold text-slate-900 dark:text-white">{row.may}</TableCell>
                  <TableCell className="px-5 py-3.5 text-right font-extrabold text-primary text-sm bg-primary/10 dark:bg-primary/20">
                    {row.total}
                  </TableCell>
                </TableRow>
              );
            }

            return (
              <TableRow key={row.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                <TableCell className="px-5 py-2.5 text-slate-700 dark:text-slate-300 font-medium pl-8 border-r border-slate-200 dark:border-slate-800">
                  {row.title}
                </TableCell>
                <TableCell className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-400">{row.jan}</TableCell>
                <TableCell className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-400">{row.feb}</TableCell>
                <TableCell className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-400">{row.mar}</TableCell>
                <TableCell className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-400">{row.apr}</TableCell>
                <TableCell className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-400">{row.may}</TableCell>
                <TableCell className="px-5 py-2.5 text-right font-semibold text-slate-900 dark:text-white bg-slate-50/30 dark:bg-slate-800/20">
                  {row.total}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
};
