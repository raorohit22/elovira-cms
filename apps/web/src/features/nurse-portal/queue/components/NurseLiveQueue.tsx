/**
 * @file NurseLiveQueue.tsx
 * @description Nurse Live Queue component wired cleanly to `/clinic/queue`.
 *
 * @module features/nurse-portal/queue/components/NurseLiveQueue
 */

import React, { useMemo, useState } from "react";
import { Link } from "react-router";
import { Clock, Stethoscope, CheckCircle2, Hourglass, Search, Plus, Tv, Trash2, Eye, MoreVertical, Volume2 } from "lucide-react";
import {
  Card,
  CardContent,
  Button,
  Input,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  toast,
  Label,
} from "@elovira/ui";
import { cn } from "@/lib/utils";
import {
  useCancelToken,
  useCallNextPatient,
  useGenerateToken,
  useMarkServed,
  useQueue,
  useQueueStats,
} from "@/lib/hooks/use-queue";
import { usePatients } from "@/lib/hooks/use-patients";
import { useDoctors } from "@/lib/hooks/use-doctors";
import { PermissionGate } from "@/components/auth/PermissionGate";

export const NurseLiveQueue: React.FC = () => {
  const { data: queue = [], isLoading } = useQueue();
  const { data: stats } = useQueueStats();
  const { data: patients = [] } = usePatients(1, 50);
  const { data: doctors = [] } = useDoctors(1, 50);
  const generateToken = useGenerateToken();
  const callPatient = useCallNextPatient();
  const servePatient = useMarkServed();
  const cancelToken = useCancelToken();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [isTokenOpen, setIsTokenOpen] = useState(false);
  const [patientId, setPatientId] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [priority, setPriority] = useState<"NORMAL" | "URGENT">("NORMAL");

  const nowServing = queue.find((q) => q.status === "serving")?.tokenNumber || "--";
  const waitingCount = stats?.totalWaiting ?? queue.filter((q) => q.status === "waiting").length;
  const servingCount = stats?.totalServing ?? queue.filter((q) => q.status === "serving").length;
  const servedCount = queue.filter((q) => q.status === "served").length;

  const statusLabel = (s: string) =>
    s === "serving" ? "In Consultation" : s === "served" ? "Completed" : s === "waiting" ? "Waiting" : s;

  const filtered = useMemo(
    () =>
      queue.filter((item) => {
        const q = search.toLowerCase();
        const matchesSearch =
          !q ||
          item.patientName.toLowerCase().includes(q) ||
          item.tokenNumber.toLowerCase().includes(q) ||
          (item.doctorName || "").toLowerCase().includes(q);
        const label = statusLabel(item.status);
        const matchesStatus = statusFilter === "All" || label === statusFilter;
        return matchesSearch && matchesStatus;
      }),
    [queue, search, statusFilter],
  );

  const handleGenerateToken = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId) {
      toast.error("Please select a patient");
      return;
    }
    try {
      await generateToken.mutateAsync({
        patientId,
        practitionerId: doctorId || doctors[0]?.id,
        priority,
      });
      setIsTokenOpen(false);
      setPatientId("");
      toast.success("Queue token issued");
    } catch {
      toast.error("Failed to generate queue token");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-lg font-bold text-foreground">Live Queue</h1>
          <p className="text-xs text-muted-foreground">Monitor and coordinate real-time patient queue flow</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs rounded-xs px-2.5 py-1 text-center flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Now Serving:</span>
            <span className="px-2 py-0.5 rounded-xs bg-primary text-white text-xs font-semibold">{nowServing}</span>
          </div>
          <Button asChild variant="outline" size="sm" className="h-8 text-xs font-medium rounded-xs border-slate-200 dark:border-slate-800 text-foreground">
            <Link to="/queue-display">
              <Tv className="h-3.5 w-3.5 mr-1" />
              Display Board
            </Link>
          </Button>
          <PermissionGate permission="clinic:queue:write">
            <Button onClick={() => setIsTokenOpen(true)} size="sm" className="h-8 text-xs font-semibold rounded-xs bg-primary text-white hover:bg-primary/95">
              <Plus className="h-3.5 w-3.5 mr-1" />
              Generate Token
            </Button>
          </PermissionGate>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Waiting</p>
              <h2 className="text-xl font-bold text-foreground">{waitingCount}</h2>
            </div>
            <div className="h-10 w-10 rounded-full bg-amber-500 text-white flex items-center justify-center"><Clock className="h-5 w-5" /></div>
          </CardContent>
        </Card>
        <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">In Consultation</p>
              <h2 className="text-xl font-bold text-foreground">{servingCount}</h2>
            </div>
            <div className="h-10 w-10 rounded-full bg-blue-600 text-white flex items-center justify-center"><Stethoscope className="h-5 w-5" /></div>
          </CardContent>
        </Card>
        <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Served Today</p>
              <h2 className="text-xl font-bold text-foreground">{servedCount}</h2>
            </div>
            <div className="h-10 w-10 rounded-full bg-emerald-600 text-white flex items-center justify-center"><CheckCircle2 className="h-5 w-5" /></div>
          </CardContent>
        </Card>
        <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Avg. Wait Time</p>
              <h2 className="text-xl font-bold text-foreground">{stats?.averageWaitMinutes ?? 0} min</h2>
            </div>
            <div className="h-10 w-10 rounded-full bg-rose-600 text-white flex items-center justify-center"><Hourglass className="h-5 w-5" /></div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search token, patient, doctor..." className="pl-8 h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900" />
        </div>
        <div className="flex items-center gap-2">
          {["All", "Waiting", "In Consultation", "Completed"].map((st) => (
            <Button
              key={st}
              type="button"
              size="xs"
              variant={statusFilter === st ? "default" : "outline"}
              onClick={() => setStatusFilter(st)}
              className="rounded-xs font-medium"
            >
              {st}
            </Button>
          ))}
        </div>
      </div>

      <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs overflow-hidden">
        <CardContent className="p-0">
          <Table className="text-xs">
            <TableHeader className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-4 py-3 h-auto font-semibold">Token / Check-In</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold">Patient</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold">Doctor</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold">Priority</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold">Status</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="px-4 py-6 text-center text-muted-foreground">
                    {isLoading ? "Loading live queue..." : "No active tokens in queue."}
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((item) => {
                  const label = statusLabel(item.status);
                  return (
                    <TableRow key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors">
                      <TableCell className="px-4 py-3">
                        <span className="font-bold text-foreground mr-1.5">{item.tokenNumber}</span>
                        <span className="text-muted-foreground">{new Date(item.checkInTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <span className="font-semibold text-foreground block">{item.patientName}</span>
                        <span className="text-[11px] text-muted-foreground">{item.patientPhone || "--"}</span>
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <span className="font-medium text-foreground block">{item.doctorName || "Assigned Physician"}</span>
                        <span className="text-[11px] text-muted-foreground">{item.doctorSpecialty || "Clinic"}</span>
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <span className={cn("px-2 py-0.5 rounded-xs text-[10px] font-semibold capitalize", item.priority !== "normal" ? "bg-rose-500/10 text-rose-600 border border-rose-500/20" : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300")}>
                          {item.priority}
                        </span>
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <span className={cn("px-2 py-0.5 rounded-xs text-[10px] font-semibold", item.status === "served" ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20" : item.status === "serving" ? "bg-blue-500/10 text-blue-600 border border-blue-500/20" : "bg-amber-500/10 text-amber-600 border border-amber-500/20")}>
                          {label}
                        </span>
                      </TableCell>
                      <TableCell className="px-4 py-3 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon-xs" className="h-7 w-7 p-0"><MoreVertical className="h-3.5 w-3.5" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="text-xs">
                            {item.status === "waiting" && (
                              <PermissionGate permission="clinic:queue:write">
                                <DropdownMenuItem onClick={() => callPatient.mutate(item.id)} className="cursor-pointer gap-2">
                                  <Volume2 className="h-3.5 w-3.5" /> Call Patient
                                </DropdownMenuItem>
                              </PermissionGate>
                            )}
                            {item.status === "serving" && (
                              <PermissionGate permission="clinic:queue:write">
                                <DropdownMenuItem onClick={() => servePatient.mutate(item.id)} className="cursor-pointer gap-2">
                                  <CheckCircle2 className="h-3.5 w-3.5" /> Complete Visit
                                </DropdownMenuItem>
                              </PermissionGate>
                            )}
                            <DropdownMenuItem asChild className="cursor-pointer gap-2">
                              <Link to={`/clinic/patients/patient-details?id=${item.patientId}`}><Eye className="h-3.5 w-3.5 text-muted-foreground" /> View Patient</Link>
                            </DropdownMenuItem>
                            <PermissionGate permission="clinic:queue:write">
                              <DropdownMenuItem onClick={() => cancelToken.mutate(item.id)} className="cursor-pointer gap-2 text-rose-600 focus:text-rose-600">
                                <Trash2 className="h-3.5 w-3.5" /> Cancel Token
                              </DropdownMenuItem>
                            </PermissionGate>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isTokenOpen} onOpenChange={setIsTokenOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle className="text-base font-bold">Generate Queue Token</DialogTitle></DialogHeader>
          <form onSubmit={handleGenerateToken} className="space-y-3">
            <div>
              <Label className="text-xs font-semibold text-foreground mb-1 block">Patient <span className="text-destructive">*</span></Label>
              <Select value={patientId || undefined} onValueChange={setPatientId} disabled={patients.length === 0}>
                <SelectTrigger className="w-full h-8 text-xs rounded-xs"><SelectValue placeholder="Select Registered Patient" /></SelectTrigger>
                <SelectContent>
                  {patients.map((p) => (<SelectItem key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.mrn})</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-semibold text-foreground mb-1 block">Practitioner</Label>
              <Select value={doctorId || "__default__"} onValueChange={(v) => setDoctorId(v === "__default__" ? "" : v)}>
                <SelectTrigger className="w-full h-8 text-xs rounded-xs"><SelectValue placeholder="Default On-Duty Doctor" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="__default__">Default On-Duty Doctor</SelectItem>
                  {doctors.map((d) => (<SelectItem key={d.id} value={d.id}>Dr. {d.firstName} {d.lastName} ({d.specialty})</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-semibold text-foreground mb-1 block">Priority</Label>
              <Select value={priority} onValueChange={(v) => setPriority(v as "NORMAL" | "URGENT")}>
                <SelectTrigger className="w-full h-8 text-xs rounded-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="NORMAL">Normal</SelectItem>
                  <SelectItem value="URGENT">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsTokenOpen(false)} className="h-8 text-xs rounded-xs">Cancel</Button>
              <Button type="submit" size="sm" disabled={generateToken.isPending} className="h-8 text-xs rounded-xs bg-primary text-white">
                {generateToken.isPending ? "Generating..." : "Generate Token"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
