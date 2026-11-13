/**
 * @file PatientRecentTransactionsTable.tsx
 * @description Patient Dashboard recent billing/consultation transactions table matching patient-dashboard.html lines 892-1018.
 *
 * @module features/patient-dashboard/components/PatientRecentTransactionsTable
 */

import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { PatientTransactionItem } from "../types";
import doctor06 from "@/assets/img/doctors/doctor-06.jpg";
import doctor07 from "@/assets/img/doctors/doctor-07.jpg";
import doctor08 from "@/assets/img/doctors/doctor-08.jpg";
import doctor09 from "@/assets/img/doctors/doctor-09.jpg";
import doctor10 from "@/assets/img/doctors/doctor-10.jpg";

const INITIAL_TRANSACTIONS: PatientTransactionItem[] = [
  {
    id: "tx-1",
    doctorName: "Dr. John Smith",
    doctorSpecialty: "Neurosurgeon",
    doctorAvatar: doctor06,
    type: "Consultation Fees",
    amount: 450,
    status: "Success",
  },
  {
    id: "tx-2",
    doctorName: "Dr. Lisa White",
    doctorSpecialty: "Oncologist",
    doctorAvatar: doctor07,
    type: "Consultation Fees",
    amount: 350,
    status: "Success",
  },
  {
    id: "tx-3",
    doctorName: "Dr. Patricia Brown",
    doctorSpecialty: "Pulmonologist",
    doctorAvatar: doctor08,
    type: "Consultation Fees",
    amount: 400,
    status: "Failed",
  },
  {
    id: "tx-4",
    doctorName: "Dr. Rachel Green",
    doctorSpecialty: "Urologist",
    doctorAvatar: doctor09,
    type: "Consultation Fees",
    amount: 550,
    status: "Success",
  },
  {
    id: "tx-5",
    doctorName: "Dr. Michael Smith",
    doctorSpecialty: "Cardiologist",
    doctorAvatar: doctor10,
    type: "Consultation Fees",
    amount: 600,
    status: "Success",
  },
];

export const PatientRecentTransactionsTable: React.FC = () => {
  const [period, setPeriod] = useState<string>("Weekly");

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col h-full">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-0">
          Recent Transactions
        </h5>
        <div className="flex items-center gap-2">
          <Link
            to="/patient-invoices"
            className="text-xs font-semibold text-primary hover:underline mr-1"
          >
            View All
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-7 text-xs rounded-xs border-slate-200 dark:border-slate-700 shadow-xs flex items-center gap-1 font-medium bg-transparent text-slate-700 dark:text-slate-200"
              >
                {period} <ChevronDown className="w-3 h-3 text-slate-400" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-28 rounded-xs">
              <DropdownMenuItem
                onClick={() => setPeriod("Weekly")}
                className="text-xs cursor-pointer"
              >
                Weekly
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setPeriod("Monthly")}
                className="text-xs cursor-pointer"
              >
                Monthly
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setPeriod("Yearly")}
                className="text-xs cursor-pointer"
              >
                Yearly
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="p-4 flex-1">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {INITIAL_TRANSACTIONS.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                  <td className="py-2.5 pr-3">
                    <div className="flex items-center">
                      <img
                        src={tx.doctorAvatar}
                        alt={tx.doctorName}
                        className="w-9 h-9 rounded-full object-cover shrink-0 mr-2.5 border border-slate-200 dark:border-slate-700"
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 dark:text-slate-100 truncate mb-0">
                          {tx.doctorName}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mb-0">
                          {tx.doctorSpecialty}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-2.5 px-3">
                    <p className="font-medium text-slate-800 dark:text-slate-200 mb-0">
                      {tx.type}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-0">
                      ${tx.amount}
                    </p>
                  </td>
                  <td className="py-2.5 pl-3 text-right">
                    {tx.status === "Success" ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                        Success
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800">
                        Failed
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
