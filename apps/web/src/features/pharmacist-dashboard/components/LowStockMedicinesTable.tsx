/**
 * @file LowStockMedicinesTable.tsx
 * @description Pharmacist Dashboard low stock medicines inventory table with instant reorder triggers matching pharmacist-dashboard.html lines 669-724.
 *
 * @module features/pharmacist-dashboard/components/LowStockMedicinesTable
 */

import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import type { LowStockMedicineItem } from "../types";

const LOW_STOCK_DATA: LowStockMedicineItem[] = [
  {
    id: "med-1",
    name: "Paracetamol 500mg",
    category: "Tablet",
    availableQty: 24,
    reorderLevel: 50,
    supplier: "MedSupply Co.",
  },
  {
    id: "med-2",
    name: "Amoxicillin 250mg",
    category: "Capsule",
    availableQty: 12,
    reorderLevel: 40,
    supplier: "PharmaCare Ltd.",
  },
  {
    id: "med-3",
    name: "Ibuprofen 400mg",
    category: "Tablet",
    availableQty: 8,
    reorderLevel: 30,
    supplier: "MedSupply Co.",
  },
];

export const LowStockMedicinesTable: React.FC = () => {
  const [items] = useState<LowStockMedicineItem[]>(LOW_STOCK_DATA);

  const handleReorder = (name: string, supplier: string) => {
    toast.success(`Purchase order draft generated for ${name} to ${supplier}!`);
  };

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-0">
          Low Stock Medicines
        </h5>
        <Button
          asChild
          variant="outline"
          size="sm"
          className="h-7 text-xs rounded-xs border-slate-200 dark:border-slate-700 shadow-xs text-slate-700 dark:text-slate-300"
        >
          <Link to="/pharmacist-stock-management">Manage Stock</Link>
        </Button>
      </div>

      <div className="p-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border border-slate-200 dark:border-slate-800 rounded-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-2.5 px-4">Medicine</th>
                <th className="py-2.5 px-4">Category</th>
                <th className="py-2.5 px-4">Available Qty</th>
                <th className="py-2.5 px-4">Reorder Level</th>
                <th className="py-2.5 px-4">Supplier</th>
                <th className="py-2.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {items.map((med) => (
                <tr key={med.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                  <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-slate-100">
                    {med.name}
                  </td>
                  <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300">
                    {med.category}
                  </td>
                  <td className="py-2.5 px-4 font-bold text-rose-600 dark:text-rose-400">
                    {med.availableQty}
                  </td>
                  <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300">
                    {med.reorderLevel}
                  </td>
                  <td className="py-2.5 px-4 font-medium text-slate-800 dark:text-slate-200">
                    {med.supplier}
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <Button
                      size="sm"
                      onClick={() => handleReorder(med.name, med.supplier)}
                      className="h-7 px-3 text-xs rounded-xs bg-primary text-white font-medium shadow-xs"
                    >
                      <ShoppingCart className="w-3.5 h-3.5 mr-1" /> Reorder
                    </Button>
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
