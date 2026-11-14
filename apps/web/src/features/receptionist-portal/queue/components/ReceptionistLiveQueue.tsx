/**
 * @file ReceptionistLiveQueue.tsx
 * @description Receptionist Live Queue management matching receptionist-queue-live.html.
 *
 * @module features/receptionist-portal/queue/components/ReceptionistLiveQueue
 */

import React, { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { useQueue, useQueueStats, useCallNextPatient } from "@/lib/hooks/use-queue";
import {
  Clock,
  UserCheck,
  CheckCircle2,
  Hourglass,
  Search,
  Plus,
  List,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import user01 from "@/assets/img/users/user-01.jpg";
import user02 from "@/assets/img/users/user-02.jpg";
import user03 from "@/assets/img/users/user-03.jpg";
import user04 from "@/assets/img/users/user-04.jpg";
import doctor01 from "@/assets/img/doctors/doctor-01.jpg";
import doctor02 from "@/assets/img/doctors/doctor-02.jpg";
import doctor03 from "@/assets/img/doctors/doctor-03.jpg";

interface TokenEntry {
  id: string;
  token: string;
  time: string;
  patientName: string;
  patientPhone: string;
  avatar: string;
  doctorName: string;
  doctorSpecialty: string;
  doctorAvatar: string;
  priority: "Normal" | "Urgent";
  status: "Waiting" | "In Consultation" | "Completed";
}

const mockTokens: TokenEntry[] = [
  {
    id: "1",
    token: "T-014",
    time: "09:30 AM",
    patientName: "Alberto Ripley",
    patientPhone: "+1 56556 54565",
    avatar: user01,
    doctorName: "Dr. Mick Thompson",
    doctorSpecialty: "Cardiologist",
    doctorAvatar: doctor01,
    priority: "Normal",
    status: "In Consultation",
  },
  {
    id: "2",
    token: "T-015",
    time: "10:15 AM",
    patientName: "Susan Babin",
    patientPhone: "+1 65658 95654",
    avatar: user02,
    doctorName: "Dr. Sarah Johnson",
    doctorSpecialty: "Orthopedic",
    doctorAvatar: doctor02,
    priority: "Urgent",
    status: "Waiting",
  },
  {
    id: "3",
    token: "T-016",
    time: "10:45 AM",
    patientName: "Carol Lam",
    patientPhone: "+1 41245 54132",
    avatar: user03,
    doctorName: "Dr. Emily Carter",
    doctorSpecialty: "General Medicine",
    doctorAvatar: doctor03,
    priority: "Normal",
    status: "Waiting",
  },
  {
    id: "4",
    token: "T-017",
    time: "11:15 AM",
    patientName: "Ezra Belcher",
    patientPhone: "+1 32165 49870",
    avatar: user04,
    doctorName: "Dr. Mick Thompson",
    doctorSpecialty: "Cardiologist",
    doctorAvatar: doctor01,
    priority: "Normal",
    status: "Waiting",
  },
];

function adaptApiQueueToken(q: any): TokenEntry {
  const isUrgent = q.priority === "URGENT" || q.priority === "urgent" || q.priority === "EMERGENCY";
  let status: "Waiting" | "In Consultation" | "Completed" = "Waiting";
  if (q.status === "IN_CONSULTATION" || q.status === "serving") status = "In Consultation";
  else if (q.status === "COMPLETED" || q.status === "served") status = "Completed";

  let formattedTime = "09:30 AM";
  try {
    if (q.checkInTime) {
      formattedTime = format(new Date(q.checkInTime), "hh:mm a");
    }
  } catch {}

  return {
    id: q.id,
    token: q.tokenNumber || q.token || "T-101",
    time: formattedTime,
    patientName: q.patientName || "Eleanor Vance",
    patientPhone: q.patientPhone || "+1 (555) 234-5678",
    avatar: user01,
    doctorName: q.doctorName || "Dr. Marcus Smith",
    doctorSpecialty: q.doctorSpecialty || "Cardiologist",
    doctorAvatar: doctor01,
    priority: isUrgent ? "Urgent" : "Normal",
    status,
  };
}

export const ReceptionistLiveQueue: React.FC = () => {
  const { data: apiTokens } = useQueue();
  const { data: queueStats } = useQueueStats();
  const callNextMutation = useCallNextPatient();

  const [tokens, setTokens] = useState<TokenEntry[]>(mockTokens);

  useEffect(() => {
    if (apiTokens && apiTokens.length > 0) {
      setTokens(apiTokens.map(adaptApiQueueToken));
    }
  }, [apiTokens]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filtered = tokens.filter((t) => {
    const matchesSearch =
      t.patientName.toLowerCase().includes(search.toLowerCase()) ||
      t.token.toLowerCase().includes(search.toLowerCase()) ||
      t.doctorName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "All" || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCallNext = () => {
    const nextWaiting = tokens.find((t) => t.status === "Waiting");
    if (!nextWaiting) {
      toast.info("No waiting patients in queue.");
      return;
    }
    callNextMutation.mutate(nextWaiting.id);
    setTokens((prev) =>
      prev.map((t) => {
        if (t.id === nextWaiting.id) return { ...t, status: "In Consultation" };
        if (t.status === "In Consultation") return { ...t, status: "Completed" };
        return t;
      })
    );
    toast.success(`Calling ${nextWaiting.token}: ${nextWaiting.patientName} to counter`);
  };

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-lg font-bold text-foreground">Live Queue</h1>
          <p className="text-xs text-muted-foreground">
            Monitor real-time patient queue calling and counter dispatch
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs rounded-xs px-2.5 py-1 text-center flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Waiting:</span>
            <span className="px-2 py-0.5 rounded-xs bg-amber-500 text-white text-xs font-semibold">
              {queueStats?.totalWaiting ?? tokens.filter((t) => t.status === "Waiting").length}
            </span>
            <span className="text-xs text-muted-foreground ml-1">Serving:</span>
            <span className="px-2 py-0.5 rounded-xs bg-primary text-white text-xs font-semibold">
              {queueStats?.totalServing ?? tokens.filter((t) => t.status === "In Consultation").length}
            </span>
          </div>
          <Button
            onClick={handleCallNext}
            size="sm"
            className="h-8 text-xs font-semibold rounded-xs bg-emerald-600 text-white hover:bg-emerald-700"
          >
            Call Next Patient
          </Button>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-8 text-xs font-medium rounded-xs border-slate-200 dark:border-slate-800 text-foreground"
          >
            <Link to="/receptionist-queue-waiting-list">
              <List className="h-3.5 w-3.5 mr-1" />
              Waiting List
            </Link>
          </Button>
          <Button
            asChild
            size="sm"
            className="h-8 text-xs font-semibold rounded-xs bg-primary text-white hover:bg-primary/95"
          >
            <Link to="/receptionist-queue-generate-token">
              <Plus className="h-3.5 w-3.5 mr-1" />
              Generate Token
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Waiting</p>
              <h2 className="text-xl font-bold text-foreground">08</h2>
            </div>
            <div className="h-10 w-10 rounded-full bg-amber-500 text-white flex items-center justify-center">
              <Clock className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">In Consultation</p>
              <h2 className="text-xl font-bold text-foreground">03</h2>
            </div>
            <div className="h-10 w-10 rounded-full bg-blue-600 text-white flex items-center justify-center">
              <UserCheck className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Served Today</p>
              <h2 className="text-xl font-bold text-foreground">42</h2>
            </div>
            <div className="h-10 w-10 rounded-full bg-emerald-600 text-white flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Avg. Wait Time</p>
              <h2 className="text-xl font-bold text-foreground">12 min</h2>
            </div>
            <div className="h-10 w-10 rounded-full bg-rose-600 text-white flex items-center justify-center">
              <Hourglass className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search token, patient, doctor..."
            className="pl-8 h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
          />
        </div>
        <div className="flex items-center gap-2">
          {["All", "Waiting", "In Consultation", "Completed"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={cn(
                "px-2.5 py-1 text-xs rounded-xs font-medium transition-colors border",
                statusFilter === st
                  ? "bg-primary text-white border-primary"
                  : "bg-white dark:bg-slate-900 text-muted-foreground border-slate-200 dark:border-slate-800 hover:text-foreground"
              )}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Queue Table */}
      <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Token / Time</th>
                  <th className="px-4 py-3 font-semibold">Patient</th>
                  <th className="px-4 py-3 font-semibold">Doctor</th>
                  <th className="px-4 py-3 font-semibold">Priority</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <span className="font-bold text-foreground mr-1.5">
                        {item.token}
                      </span>
                      <span className="text-muted-foreground">{item.time}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={item.avatar}
                          alt={item.patientName}
                          className="h-8 w-8 rounded-full object-cover flex-shrink-0"
                        />
                        <div>
                          <span className="font-semibold text-foreground block">
                            {item.patientName}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {item.patientPhone}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <img
                          src={item.doctorAvatar}
                          alt={item.doctorName}
                          className="h-7 w-7 rounded-full object-cover flex-shrink-0"
                        />
                        <div>
                          <span className="font-medium text-foreground block">
                            {item.doctorName}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {item.doctorSpecialty}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded-xs text-[10px] font-semibold",
                          item.priority === "Urgent"
                            ? "bg-rose-500/10 text-rose-600 border border-rose-500/20"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                        )}
                      >
                        {item.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded-xs text-[10px] font-semibold",
                          item.status === "Completed"
                            ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                            : item.status === "In Consultation"
                            ? "bg-blue-500/10 text-blue-600 border border-blue-500/20"
                            : "bg-amber-500/10 text-amber-600 border border-amber-500/20"
                        )}
                      >
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
