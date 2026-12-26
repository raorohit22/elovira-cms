/**
 * @file SuppliersOverviewWidget.tsx
 * @description Healthcare suppliers directory summary fed by /clinic/dashboard/pharmacist.
 * @module features/pharmacist-dashboard/components/SuppliersOverviewWidget
 */

import React from "react";
import { Link } from "react-router";
import { Loader2 } from "lucide-react";
import { AnimatedIcon } from "@elovira/ui/icons";
import {
  Badge,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@elovira/ui";
import { usePharmacistTelemetry } from "@/lib/hooks/use-dashboard-stats";
import {
  formatCategoryLabel,
  formatMachineLabel,
} from "@/lib/display-labels";

export const SuppliersOverviewWidget: React.FC = () => {
  const { data: telemetry, isLoading } = usePharmacistTelemetry();
  const suppliers = telemetry?.suppliers ?? [];

  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs h-full">
      <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <CardTitle className="text-sm font-semibold">Pharmaceutical Suppliers</CardTitle>
        <Link to="/pharmacist-suppliers" className="text-xs font-semibold text-primary hover:underline">View All</Link>
      </CardHeader>
      <CardContent className="pt-3 divide-y divide-slate-100 dark:divide-slate-800 text-xs">
        {isLoading ? (
          <div className="py-8 flex items-center justify-center gap-2 text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading suppliers...
          </div>
        ) : suppliers.length === 0 ? (
          <div className="py-8 text-center text-muted-foreground">No suppliers configured.</div>
        ) : (
          suppliers.map((sup) => (
            <div key={sup.id} data-icon-trigger="true" className="py-2.5 flex items-center justify-between gap-2 first:pt-0 last:pb-0">
              <div className="flex items-center gap-2 min-w-0">
                <AnimatedIcon name="suppliers" size={18} />
                <div className="min-w-0">
                  <p className="font-semibold truncate">{sup.companyName}</p>
                  <p className="text-[11px] text-muted-foreground">{formatCategoryLabel(sup.category)} · {formatMachineLabel(sup.tier)}</p>
                </div>
              </div>
              <Badge variant="outline" className="text-[10px] shrink-0">{sup.orderCount} POs</Badge>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};
