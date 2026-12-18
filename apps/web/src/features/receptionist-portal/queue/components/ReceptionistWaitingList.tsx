/**
 * @file ReceptionistWaitingList.tsx
 * @description Waiting list wired cleanly to PostgreSQL `/clinic/queue`.
 *
 * @module features/receptionist-portal/queue/components/ReceptionistWaitingList
 */

import React, { useMemo, useState } from "react";
import { Link } from "react-router";
import { Search, Plus, UserCheck } from "lucide-react";
import {
  Card,
  CardContent,
  Button,
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  toast,
} from "@elovira/ui";
import { cn } from "@/lib/utils";
import { useCallNextPatient, useQueue } from "@/lib/hooks/use-queue";

export const ReceptionistWaitingList: React.FC = () => {
  const { data: waiting = [], isLoading } = useQueue({ status: "waiting" });
  const callPatient = useCallNextPatient();
  const [search, setSearch] = useState("");

  const filtered = useMemo(
    () =>
      waiting.filter((item) => {
        const q = search.toLowerCase();
        return (
          !q ||
          item.patientName.toLowerCase().includes(q) ||
          item.tokenNumber.toLowerCase().includes(q) ||
          (item.doctorName || "").toLowerCase().includes(q)
        );
      }),
    [waiting, search],
  );

  const handleCall = async (id: string, token: string, patientName: string) => {
    try {
      await callPatient.mutateAsync(id);
      toast.success(`Dispatched ${token}: ${patientName}`);
    } catch {
      toast.error("Failed to dispatch patient token");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-lg font-bold text-foreground">Waiting List</h1>
          <p className="text-xs text-muted-foreground">Queued outpatient tokens waiting for consultation call</p>
        </div>
        <Button asChild size="sm" className="h-8 text-xs font-semibold rounded-xs bg-primary text-white">
          <Link to="/receptionist-generate-token">
            <Plus className="h-3.5 w-3.5 mr-1" /> Generate Token
          </Link>
        </Button>
      </div>

      <div className="relative w-full max-w-xs">
        <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search token, patient, doctor..." className="pl-8 h-8 text-xs rounded-xs" />
      </div>

      <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs overflow-hidden">
        <CardContent className="p-0">
          <Table className="text-xs">
            <TableHeader className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500">
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-4 py-3 h-auto font-semibold">Token</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold">Patient</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold">Doctor</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold">Check-In</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold">Priority</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold text-right">Dispatch</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="px-4 py-6 text-center text-muted-foreground">{isLoading ? "Loading waiting list..." : "No patients currently waiting."}</TableCell></TableRow>
              ) : (
                filtered.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="px-4 py-3 font-bold text-foreground">{item.tokenNumber}</TableCell>
                    <TableCell className="px-4 py-3 font-semibold">{item.patientName}</TableCell>
                    <TableCell className="px-4 py-3">{item.doctorName || "Assigned Physician"}</TableCell>
                    <TableCell className="px-4 py-3 text-muted-foreground">{new Date(item.checkInTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</TableCell>
                    <TableCell className="px-4 py-3">
                      <span className={cn("px-2 py-0.5 rounded-xs text-[10px] font-semibold capitalize", item.priority !== "normal" ? "bg-rose-500/10 text-rose-600" : "bg-slate-100 text-slate-700")}>
                        {item.priority}
                      </span>
                    </TableCell>
                    <TableCell className="px-4 py-3 text-right">
                      <Button size="sm" onClick={() => handleCall(item.id, item.tokenNumber, item.patientName)} disabled={callPatient.isPending} className="h-7 text-[11px] bg-primary text-white">
                        <UserCheck className="h-3.5 w-3.5 mr-1" /> Call Patient
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};
