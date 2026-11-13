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
import type { ProfitLossStatementRow } from "../types/profit-loss";

export interface ProfitLossTableViewProps {
  rows: ProfitLossStatementRow[];
}

export const ProfitLossTableView: React.FC<ProfitLossTableViewProps> = ({
  rows,
}) => {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          {/* Table Header */}
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-850">
              <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 min-w-[220px] border-r border-slate-200 dark:border-slate-800">
                Statement Item
              </th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 text-right min-w-[110px]">
                Jan 2025
              </th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 text-right min-w-[110px]">
                Feb 2025
              </th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 text-right min-w-[110px]">
                Mar 2025
              </th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 text-right min-w-[110px]">
                Apr 2025
              </th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 text-right min-w-[110px]">
                May 2025
              </th>
              <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white text-right min-w-[120px] bg-slate-100/50 dark:bg-slate-800/40">
                Total
              </th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {rows.map((row) => {
              // Section Header Row (e.g. Income, Expense)
              if (row.type === "header") {
                return (
                  <tr
                    key={row.id}
                    className="bg-slate-50/60 dark:bg-slate-800/40 font-bold"
                  >
                    <td
                      colSpan={7}
                      className="px-5 py-2.5 text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider"
                    >
                      {row.title}
                    </td>
                  </tr>
                );
              }

              // Subtotal Row (e.g. Gross Profit, Total Expense)
              if (row.type === "subtotal") {
                return (
                  <tr
                    key={row.id}
                    className="bg-slate-50/80 dark:bg-slate-800/50 font-bold border-t-2 border-b-2 border-slate-200 dark:border-slate-700"
                  >
                    <td className="px-5 py-3 text-xs font-bold text-slate-900 dark:text-white border-r border-slate-200 dark:border-slate-800">
                      {row.title}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-slate-900 dark:text-white">
                      {row.jan}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-slate-900 dark:text-white">
                      {row.feb}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-slate-900 dark:text-white">
                      {row.mar}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-slate-900 dark:text-white">
                      {row.apr}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-slate-900 dark:text-white">
                      {row.may}
                    </td>
                    <td className="px-5 py-3 text-right font-extrabold text-slate-900 dark:text-white bg-slate-100/70 dark:bg-slate-800/60">
                      {row.total}
                    </td>
                  </tr>
                );
              }

              // Final Total Row (Net Income)
              if (row.type === "total") {
                return (
                  <tr
                    key={row.id}
                    className="bg-primary/5 dark:bg-primary/10 font-bold border-t-2 border-primary/30"
                  >
                    <td className="px-5 py-3.5 text-sm font-bold text-primary border-r border-slate-200 dark:border-slate-800">
                      {row.title}
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-slate-900 dark:text-white">
                      {row.jan}
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-slate-900 dark:text-white">
                      {row.feb}
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-slate-900 dark:text-white">
                      {row.mar}
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-slate-900 dark:text-white">
                      {row.apr}
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-slate-900 dark:text-white">
                      {row.may}
                    </td>
                    <td className="px-5 py-3.5 text-right font-extrabold text-primary text-sm bg-primary/10 dark:bg-primary/20">
                      {row.total}
                    </td>
                  </tr>
                );
              }

              // Standard Regular Item Row
              return (
                <tr
                  key={row.id}
                  className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <td className="px-5 py-2.5 text-slate-700 dark:text-slate-300 font-medium pl-8 border-r border-slate-200 dark:border-slate-800">
                    {row.title}
                  </td>
                  <td className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-400">
                    {row.jan}
                  </td>
                  <td className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-400">
                    {row.feb}
                  </td>
                  <td className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-400">
                    {row.mar}
                  </td>
                  <td className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-400">
                    {row.apr}
                  </td>
                  <td className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-400">
                    {row.may}
                  </td>
                  <td className="px-5 py-2.5 text-right font-semibold text-slate-900 dark:text-white bg-slate-50/30 dark:bg-slate-800/20">
                    {row.total}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
