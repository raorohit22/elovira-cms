/**
 * @file SupplierCardGrid.tsx
 * @description Responsive Grid representation for registered pharmaceutical vendors and suppliers.
 * Matching suppliers.html card layout.
 *
 * Implements:
 * - Rounded-xs & shadow-xs cards with category badge
 * - Contact information rows (phone, email, location)
 * - Monthly order volume & on-time fulfillment metrics
 * - View, Edit, and Delete action triggers
 *
 * @module features/inventory/components/SupplierCardGrid
 */

import React from "react";
import { Phone, Mail, MapPin, Truck, Eye, Trash2, Edit } from "lucide-react";
import { Button, Badge } from "@elovira/ui";
import type { Supplier } from "../types/inventory";
import { formatCategoryLabel, formatStatusText } from "@/lib/display-labels";

export interface SupplierCardGridProps {
  suppliers: Supplier[];
  onView: (supplier: Supplier) => void;
  onEdit: (supplier: Supplier) => void;
  onDelete: (supplier: Supplier) => void;
}

export const SupplierCardGrid: React.FC<SupplierCardGridProps> = ({
  suppliers,
  onView,
  onEdit,
  onDelete,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {suppliers.map((supplier) => (
        <div
          key={supplier.id}
          className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex flex-col justify-between transition-shadow hover:shadow-sm"
        >
          <div>
            {/* Top row */}
            <div className="flex items-start justify-between gap-2 mb-3">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xs bg-primary/10 text-primary flex items-center justify-center shrink-0 border border-primary/20">
                  <Truck className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm leading-tight">
                    {supplier.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">{formatCategoryLabel(supplier.category)}</p>
                </div>
              </div>

              <Badge
                variant="outline"
                className={
                  supplier.status === "Active"
                    ? "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-[11px] font-medium"
                    : "border-slate-300 dark:border-slate-700 text-slate-500 bg-slate-50 dark:bg-slate-800 text-[11px] font-medium"
                }
              >
                {formatStatusText(supplier.status)}
              </Badge>
            </div>

            {/* Contact details */}
            <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 mb-4">
              <div className="flex items-center">
                <Phone className="w-3.5 h-3.5 mr-2 text-slate-400 shrink-0" />
                <span className="font-mono">{supplier.phone}</span>
              </div>
              <div className="flex items-center">
                <Mail className="w-3.5 h-3.5 mr-2 text-slate-400 shrink-0" />
                <span className="truncate">{supplier.email}</span>
              </div>
              <div className="flex items-center">
                <MapPin className="w-3.5 h-3.5 mr-2 text-slate-400 shrink-0" />
                <span>
                  {supplier.city ? `${supplier.city}, ` : ""}
                  {supplier.country}
                </span>
              </div>
            </div>
          </div>

          {/* Footer Metrics & Actions */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
            <div>
              <p className="text-[11px] text-slate-500 mb-0.5">Orders (MTD)</p>
              <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                {supplier.ordersThisMonth}
              </h4>
            </div>
            <div>
              <p className="text-[11px] text-slate-500 mb-0.5">On-Time Rate</p>
              <h4
                className={`text-xs font-bold ${
                  supplier.onTimeRate >= 90
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-amber-600 dark:text-amber-400"
                }`}
              >
                {supplier.onTimeRate}%
              </h4>
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onView(supplier)}
                className="h-7 px-2 rounded-sm text-xs border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50"
              >
                <Eye className="w-3 h-3 mr-1" />
                View
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(supplier)}
                className="h-7 px-2 rounded-sm text-xs border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50"
              >
                <Edit className="w-3 h-3 mr-1" />
                Edit
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => onDelete(supplier)}
                className="w-7 h-7 rounded-sm text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 p-0"
                title="Delete Supplier"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
