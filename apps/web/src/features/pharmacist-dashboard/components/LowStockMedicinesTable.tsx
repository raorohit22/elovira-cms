/**
 * @file LowStockMedicinesTable.tsx
 * @description Pharmacy formulary stock levels driven by /clinic/dashboard/pharmacist telemetry.
 * @module features/pharmacist-dashboard/components/LowStockMedicinesTable
 */

import React from "react";
import { Link } from "react-router";
import { Loader2 } from "lucide-react";
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@elovira/ui";
import { usePharmacistTelemetry } from "@/lib/hooks/use-dashboard-stats";
import { formatCategoryLabel } from "@/lib/display-labels";

export const LowStockMedicinesTable: React.FC = () => {
  const { data: telemetry, isLoading } = usePharmacistTelemetry();
  const items = telemetry?.lowStockItems ?? [];

  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
      <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <CardTitle className="text-sm font-semibold">Stock &amp; Reorder Monitor</CardTitle>
        <Button asChild variant="outline" size="sm" className="h-7 text-xs">
          <Link to="/pharmacist-purchase-orders">Create Purchase Order</Link>
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        {isLoading ? (
          <div className="py-8 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading stock levels...
          </div>
        ) : items.length === 0 ? (
          <div className="py-8 text-center text-xs text-muted-foreground">All stocked items healthy.</div>
        ) : (
          <Table className="text-xs">
            <TableHeader className="bg-slate-50 dark:bg-slate-900 border-b text-slate-500">
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-4 py-3 h-auto font-semibold">Item Code</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold">Medication</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold">Form</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold">Current Stock</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold">Reorder Level</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold text-right">Unit Price</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
              {items.map((item) => (
                <TableRow key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50">
                  <TableCell className="px-4 py-3 font-mono text-[11px]">{item.itemCode}</TableCell>
                  <TableCell className="px-4 py-3 font-semibold">{item.name}</TableCell>
                  <TableCell className="px-4 py-3 text-muted-foreground">{formatCategoryLabel(item.category)}</TableCell>
                  <TableCell className="px-4 py-3 font-semibold">{item.currentStock}</TableCell>
                  <TableCell className="px-4 py-3">{item.reorderLevel}</TableCell>
                  <TableCell className="px-4 py-3 text-right font-mono">${item.unitPrice.toFixed(2)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};
