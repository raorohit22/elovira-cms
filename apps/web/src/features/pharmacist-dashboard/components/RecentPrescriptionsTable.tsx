/**
 * @file RecentPrescriptionsTable.tsx
 * @description Live pharmacist prescription queue backed by /clinic/dashboard/pharmacist.
 * @module features/pharmacist-dashboard/components/RecentPrescriptionsTable
 */

import React from "react";
import { Link } from "react-router";
import { Loader2 } from "lucide-react";
import {
  Button,
  Badge,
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
import { formatStatusText } from "@/lib/display-labels";

export const RecentPrescriptionsTable: React.FC = () => {
  const { data: telemetry, isLoading } = usePharmacistTelemetry();
  const prescriptions = telemetry?.recentPrescriptions ?? [];

  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs h-full">
      <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <CardTitle className="text-sm font-semibold">Recent Prescriptions Queue</CardTitle>
        <Button asChild variant="outline" size="sm" className="h-7 text-xs">
          <Link to="/pharmacy/medicines">Dispensary</Link>
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        {isLoading ? (
          <div className="py-10 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading prescriptions...
          </div>
        ) : prescriptions.length === 0 ? (
          <div className="py-10 text-center text-xs text-muted-foreground">No prescriptions queued yet.</div>
        ) : (
          <Table className="text-xs">
            <TableHeader className="bg-slate-50 dark:bg-slate-900 border-b text-slate-500">
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-4 py-3 h-auto font-semibold">Rx Number</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold">Patient</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold">Medications</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold">Prescriber</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
              {prescriptions.map((rx) => (
                <TableRow key={rx.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50">
                  <TableCell className="px-4 py-3 font-semibold text-primary">{rx.prescriptionNumber}</TableCell>
                  <TableCell className="px-4 py-3">{rx.patientName}</TableCell>
                  <TableCell className="px-4 py-3 max-w-[220px] truncate">{rx.medicationSummary}</TableCell>
                  <TableCell className="px-4 py-3 text-muted-foreground">{rx.prescribedBy}</TableCell>
                  <TableCell className="px-4 py-3 text-right">
                    <Badge variant="outline" className="text-[10px]">{formatStatusText(rx.status)}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};
