/**
 * @file ReceptionistLiveQueue.tsx
 * @description Live waiting room queue dispatch backed strictly by /clinic/queue and /clinic/queue/stats.
 * @module features/receptionist-portal/queue/components/ReceptionistLiveQueue
 */

import React, { useMemo, useState } from "react";
import { Link } from "react-router";
import { format } from "date-fns";
import {
  Clock,
  UserCheck,
  CheckCircle2,
  Hourglass,
  Search,
  Plus,
  List,
  Loader2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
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
import { useUrlSearchFilter } from "@/hooks/useUrlSearchFilter";
import {
  useCallNextPatient,
  useCancelToken,
  useMarkServed,
  useQueue,
  useQueueStats,
  useSkipToken,
  type QueueToken,
} from "@/lib/hooks/use-queue";
import { formatStatusText } from "@/lib/display-labels";

const STATUS_BADGE: Record<QueueToken["status"], string> = {
  waiting: "bg-amber-500/10 text-amber-600 border border-amber-500/20",
  serving: "bg-blue-500/10 text-blue-600 border border-blue-500/20",
  served: "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20",
  skipped: "bg-slate-500/10 text-slate-600 border border-slate-500/20",
  cancelled: "bg-rose-500/10 text-rose-600 border border-rose-500/20",
};

export const ReceptionistLiveQueue: React.FC = () => {
  const { data: tokens = [], isLoading, isError, refetch } = useQueue();
  const { data: queueStats } = useQueueStats();
  const callMutation = useCallNextPatient();
  const serveMutation = useMarkServed();
  const skipMutation = useSkipToken();
  const cancelMutation = useCancelToken();

  const [search, setSearch] = useUrlSearchFilter("q");
  const [statusFilter, setStatusFilter] = useState<"all" | "waiting" | "serving">("all");

  const filtered = useMemo(
    () =>
      tokens.filter((t) => {
        const q = search.toLowerCase();
        const matchesSearch =
          t.patientName.toLowerCase().includes(q) ||
          t.tokenNumber.toLowerCase().includes(q) ||
          (t.doctorName || "").toLowerCase().includes(q);
        const matchesStatus = statusFilter === "all" || t.status === statusFilter;
        return matchesSearch && matchesStatus;
      }),
    [tokens, search, statusFilter],
  );

  const waitingCount = queueStats?.totalWaiting ?? tokens.filter((t) => t.status === "waiting").length;
  const servingCount = queueStats?.totalServing ?? tokens.filter((t) => t.status === "serving").length;
  const avgWaitMinutes = queueStats?.averageWaitMinutes ?? 0;

  const handleAction = async (
    label: string,
    fn: () => Promise<unknown>,
  ) => {
    try {
      await fn();
      toast.success(label);
    } catch {
      toast.error("Queue status transition failed");
    }
  };

  const handleCallNext = () => {
    const nextWaiting = tokens.find((t) => t.status === "waiting");
    if (!nextWaiting) {
      toast.info("No waiting patients in queue.");
      return;
    }
    void handleAction(
      `Calling ${nextWaiting.tokenNumber}: ${nextWaiting.patientName}`,
      () => callMutation.mutateAsync(nextWaiting.id),
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-lg font-bold text-foreground">Live Queue</h1>
          <p className="text-xs text-muted-foreground">Real-time patient queue dispatch and counter telemetry</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button onClick={handleCallNext} size="sm" disabled={callMutation.isPending} className="h-8 text-xs font-semibold rounded-xs bg-emerald-600 text-white hover:bg-emerald-700">
            Call Next Patient
          </Button>
          <Button asChild variant="outline" size="sm" className="h-8 text-xs font-medium rounded-xs">
            <Link to="/receptionist-queue-waiting-list">
              <List className="h-3.5 w-3.5 mr-1" /> Waiting List
            </Link>
          </Button>
          <Button asChild size="sm" className="h-8 text-xs font-semibold rounded-xs bg-primary text-white">
            <Link to="/receptionist-queue-generate-token">
              <Plus className="h-3.5 w-3.5 mr-1" /> Generate Token
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Waiting</p>
              <h2 className="text-xl font-bold text-foreground">{String(waitingCount).padStart(2, "0")}</h2>
            </div>
            <div className="h-10 w-10 rounded-full bg-amber-500 text-white flex items-center justify-center"><Clock className="h-5 w-5" /></div>
          </CardContent>
        </Card>
        <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">In Consultation</p>
              <h2 className="text-xl font-bold text-foreground">{String(servingCount).padStart(2, "0")}</h2>
            </div>
            <div className="h-10 w-10 rounded-full bg-blue-600 text-white flex items-center justify-center"><UserCheck className="h-5 w-5" /></div>
          </CardContent>
        </Card>
        <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Active Tokens</p>
              <h2 className="text-xl font-bold text-foreground">{String(tokens.length).padStart(2, "0")}</h2>
            </div>
            <div className="h-10 w-10 rounded-full bg-emerald-600 text-white flex items-center justify-center"><CheckCircle2 className="h-5 w-5" /></div>
          </CardContent>
        </Card>
        <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Avg. Wait Time</p>
              <h2 className="text-xl font-bold text-foreground">{avgWaitMinutes} min</h2>
            </div>
            <div className="h-10 w-10 rounded-full bg-rose-600 text-white flex items-center justify-center"><Hourglass className="h-5 w-5" /></div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search token, patient, doctor..." className="pl-8 h-8 text-xs rounded-xs" />
        </div>
        <div className="flex items-center gap-2">
          {(["all", "waiting", "serving"] as const).map((st) => (
            <Button
              key={st}
              type="button"
              size="xs"
              variant={statusFilter === st ? "default" : "outline"}
              onClick={() => setStatusFilter(st)}
              className="rounded-xs font-medium capitalize"
            >
              {st}
            </Button>
          ))}
        </div>
      </div>

      <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs overflow-hidden">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="py-10 flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading live queue...
            </div>
          ) : isError ? (
            <div className="p-6 flex items-center justify-between text-xs text-rose-700 bg-rose-50/50">
              <span className="inline-flex items-center gap-2"><AlertCircle className="w-4 h-4" /> Failed to load live queue.</span>
              <Button size="sm" variant="outline" onClick={() => refetch()}><RefreshCw className="w-3.5 h-3.5 mr-1" /> Retry</Button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-10 text-center text-xs text-muted-foreground">No active patients in the queue.</div>
          ) : (
            <Table className="text-xs">
              <TableHeader className="bg-slate-50 dark:bg-slate-900 border-b text-slate-500">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="px-4 py-3 h-auto font-semibold">Token / Check-In</TableHead>
                  <TableHead className="px-4 py-3 h-auto font-semibold">Patient</TableHead>
                  <TableHead className="px-4 py-3 h-auto font-semibold">Doctor</TableHead>
                  <TableHead className="px-4 py-3 h-auto font-semibold">Priority</TableHead>
                  <TableHead className="px-4 py-3 h-auto font-semibold">Status</TableHead>
                  <TableHead className="px-4 py-3 h-auto font-semibold text-right">Dispatch Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((item) => (
                  <TableRow key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50">
                    <TableCell className="px-4 py-3">
                      <span className="font-bold mr-1.5">{item.tokenNumber}</span>
                      <span className="text-muted-foreground">{format(new Date(item.checkInTime), "hh:mm a")}</span>
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      <div className="font-semibold">{item.patientName}</div>
                      <div className="text-[11px] text-muted-foreground">{item.patientPhone || "—"}</div>
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      <div className="font-medium">{item.doctorName || "Assigned Practitioner"}</div>
                      <div className="text-[11px] text-muted-foreground">{item.doctorSpecialty || item.roomNumber || "Outpatient"}</div>
                    </TableCell>
                    <TableCell className="px-4 py-3">{formatStatusText(item.priority)}</TableCell>
                    <TableCell className="px-4 py-3">
                      <span className={cn("px-2 py-0.5 rounded-xs text-[10px] font-semibold", STATUS_BADGE[item.status])}>
                        {formatStatusText(item.rawStatus)}
                      </span>
                    </TableCell>
                    <TableCell className="px-4 py-3 text-right space-x-1">
                      {item.status === "waiting" && (
                        <Button size="sm" variant="outline" className="h-7 text-[11px]" onClick={() => handleAction(`Called ${item.tokenNumber}`, () => callMutation.mutateAsync(item.id))}>
                          Call
                        </Button>
                      )}
                      {item.status === "serving" && (
                        <Button size="sm" variant="outline" className="h-7 text-[11px]" onClick={() => handleAction(`Serving ${item.tokenNumber}`, () => serveMutation.mutateAsync(item.id))}>
                          Serve
                        </Button>
                      )}
                      <Button size="sm" variant="ghost" className="h-7 text-[11px]" onClick={() => handleAction(`Skipped ${item.tokenNumber}`, () => skipMutation.mutateAsync(item.id))}>
                        Skip
                      </Button>
                      <Button size="sm" variant="ghost" className="h-7 text-[11px] text-rose-600" onClick={() => handleAction(`Cancelled ${item.tokenNumber}`, () => cancelMutation.mutateAsync(item.id))}>
                        Cancel
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
