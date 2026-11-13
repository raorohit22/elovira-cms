/**
 * @file SuppliersOverviewWidget.tsx
 * @description Pharmacist Dashboard pharmaceutical vendor delivery overview matching pharmacist-dashboard.html lines 787-846.
 *
 * @module features/pharmacist-dashboard/components/SuppliersOverviewWidget
 */

import React from "react";
import { Link } from "@tanstack/react-router";
import { Truck } from "lucide-react";
import type { SupplierOverviewItem } from "../types";

const SUPPLIERS_DATA: SupplierOverviewItem[] = [
  {
    id: "sup-1",
    name: "MedSupply Co.",
    ordersCount: 18,
    status: "On Time",
    iconColor: "bg-primary/10 text-primary",
  },
  {
    id: "sup-2",
    name: "PharmaCare Ltd.",
    ordersCount: 11,
    status: "Delayed",
    iconColor: "bg-amber-50 dark:bg-amber-950/40 text-amber-600",
  },
  {
    id: "sup-3",
    name: "Wellness Distributors",
    ordersCount: 7,
    status: "On Time",
    iconColor: "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600",
  },
  {
    id: "sup-4",
    name: "Pharma Distributors",
    ordersCount: 5,
    status: "Delayed",
    iconColor: "bg-rose-50 dark:bg-rose-950/40 text-rose-600",
  },
];

export const SuppliersOverviewWidget: React.FC = () => {
  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col h-full">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-0">
          Suppliers Overview
        </h5>
        <Link
          to="/pharmacist-suppliers"
          className="text-xs font-semibold text-primary hover:underline"
        >
          View All
        </Link>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        {SUPPLIERS_DATA.map((sup) => (
          <div
            key={sup.id}
            className="flex items-center justify-between gap-2"
          >
            <div className="flex items-center min-w-0">
              <div
                className={`w-10 h-10 rounded-xs flex items-center justify-center shrink-0 mr-2.5 ${sup.iconColor}`}
              >
                <Truck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h6 className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate mb-0.5">
                  {sup.name}
                </h6>
                <p className="text-[11px] text-slate-400 mb-0">
                  {sup.ordersCount} orders this month
                </p>
              </div>
            </div>

            {sup.status === "On Time" ? (
              <span className="shrink-0 inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                On Time
              </span>
            ) : (
              <span className="shrink-0 inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
                Delayed
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
