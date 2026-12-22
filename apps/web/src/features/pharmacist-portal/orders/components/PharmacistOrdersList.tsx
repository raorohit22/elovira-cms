/**
 * @file PharmacistOrdersList.tsx
 * @description Pharmacist dispensing order queue wired cleanly to `/clinic/pharmacy/prescriptions`.
 *
 * @module features/pharmacist-portal/orders/components/PharmacistOrdersList
 */

import React, { useMemo, useState } from "react";
import { CheckCircle2, Clock, Eye, Pill, Search, ShoppingCart } from "lucide-react";
import { Button, Dialog, DialogContent, DialogHeader, DialogTitle, Input, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, toast } from "@elovira/ui";
import {
  useDispensePharmacyPrescription,
  usePharmacyPrescriptions,
  type Prescription,
} from "@/lib/hooks/use-pharmacy";
import { formatStatusText } from "@/lib/display-labels";

export const PharmacistOrdersList: React.FC = () => {
  const { data: prescriptions = [], isLoading } = usePharmacyPrescriptions();
  const dispenseMutation = useDispensePharmacyPrescription();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selected, setSelected] = useState<Prescription | null>(null);

  const filtered = useMemo(
    () =>
      prescriptions.filter((rx) => {
        const q = search.toLowerCase();
        const matchesSearch =
          !q ||
          (rx.prescription_number || rx.id).toLowerCase().includes(q) ||
          (rx.patient_name || "").toLowerCase().includes(q) ||
          (rx.doctor_name || "").toLowerCase().includes(q);
        const matchesStatus = statusFilter === "All" || (rx.status || "").toUpperCase() === statusFilter;
        return matchesSearch && matchesStatus;
      }),
    [prescriptions, search, statusFilter],
  );

  const dispensedCount = prescriptions.filter((r) => r.status === "DISPENSED").length;
  const pendingCount = prescriptions.filter((r) => r.status !== "DISPENSED" && r.status !== "CANCELLED").length;

  const handleDispense = async (id: string) => {
    try {
      await dispenseMutation.mutateAsync(id);
      toast.success("Prescription marked as dispensed");
    } catch {
      toast.error("Failed to dispense prescription");
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">Prescription Orders</h1>
        <p className="text-xs text-slate-500">Live inpatient and outpatient prescription dispensing queue</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs p-4 flex items-center justify-between">
          <div><p className="text-slate-500 mb-1">Total Orders</p><h2 className="text-2xl font-bold">{prescriptions.length}</h2></div>
          <ShoppingCart className="w-6 h-6 text-primary" />
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs p-4 flex items-center justify-between">
          <div><p className="text-slate-500 mb-1">Pending Pickup</p><h2 className="text-2xl font-bold">{pendingCount}</h2></div>
          <Clock className="w-6 h-6 text-amber-600" />
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs p-4 flex items-center justify-between">
          <div><p className="text-slate-500 mb-1">Dispensed</p><h2 className="text-2xl font-bold">{dispensedCount}</h2></div>
          <CheckCircle2 className="w-6 h-6 text-emerald-600" />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xs shadow-xs">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search Rx #, patient, doctor..." className="pl-8 h-8 text-xs rounded-xs" />
          </div>
          <div className="flex gap-1.5">
            {["All", "ISSUED", "DISPENSED"].map((st) => (
              <Button
                key={st}
                type="button"
                variant={statusFilter === st ? "default" : "outline"}
                size="sm"
                onClick={() => setStatusFilter(st)}
                className="h-7 text-xs rounded-xs"
              >
                {st}
              </Button>
            ))}
          </div>
        </div>

        <Table className="text-xs">
          <TableHeader className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
            <TableRow className="hover:bg-transparent">
              <TableHead className="px-4 py-3 h-auto font-semibold">Rx #</TableHead>
              <TableHead className="px-4 py-3 h-auto font-semibold">Patient</TableHead>
              <TableHead className="px-4 py-3 h-auto font-semibold">Prescribed By</TableHead>
              <TableHead className="px-4 py-3 h-auto font-semibold">Medications</TableHead>
              <TableHead className="px-4 py-3 h-auto font-semibold">Status</TableHead>
              <TableHead className="px-4 py-3 h-auto font-semibold text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="px-4 py-6 text-center text-slate-400">{isLoading ? "Loading prescriptions..." : "No prescriptions found."}</TableCell></TableRow>
            ) : (
              filtered.map((rx) => (
                <TableRow key={rx.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <TableCell className="px-4 py-3 font-mono font-semibold">{rx.prescription_number || rx.id}</TableCell>
                  <TableCell className="px-4 py-3 font-semibold text-foreground">{rx.patient_name || "Patient"}</TableCell>
                  <TableCell className="px-4 py-3">{rx.doctor_name || "Doctor"}</TableCell>
                  <TableCell className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {(rx.items ?? []).map((i) => `${i.name} (${i.dosage})`).join(", ") || "--"}
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded-xs text-[10px] font-semibold bg-primary/10 text-primary">
                      {formatStatusText(rx.status)}
                    </span>
                  </TableCell>
                  <TableCell className="px-4 py-3 text-right space-x-1">
                    <Button variant="ghost" size="icon-xs" onClick={() => setSelected(rx)}><Eye className="w-3.5 h-3.5" /></Button>
                    {rx.status !== "DISPENSED" && (
                      <Button size="sm" onClick={() => handleDispense(rx.id)} disabled={dispenseMutation.isPending} className="h-7 text-[11px] bg-emerald-600 text-white">
                        <Pill className="w-3 h-3 mr-1" /> Dispense
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle className="text-base font-bold">Prescription {selected?.prescription_number || selected?.id}</DialogTitle></DialogHeader>
          {selected && (
            <div className="space-y-3 text-xs">
              <p><strong>Patient:</strong> {selected.patient_name}</p>
              <p><strong>Prescriber:</strong> {selected.doctor_name}</p>
              <p><strong>Status:</strong> {formatStatusText(selected.status)}</p>
              <div className="border-t pt-2 space-y-1">
                {(selected.items ?? []).map((it) => (
                  <div key={it.id} className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                    <span>{it.name} · {it.dosage}</span>
                    <span>Qty {it.quantity} ({it.frequency})</span>
                  </div>
                ))}
              </div>
              {selected.notes && <p className="text-slate-500">{selected.notes}</p>}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
