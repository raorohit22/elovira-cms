/**
 * @file NurseLiveQueue.tsx
 * @description Nurse Live Queue component matching nurses-queue-live.html.
 *
 * @module features/nurse-portal/queue/components/NurseLiveQueue
 */

import React, { useState } from "react";
import {
  Clock,
  Stethoscope,
  CheckCircle2,
  Hourglass,
  Search,
  Plus,
  Tv,
  Trash2,
  Eye,
  MoreVertical,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import user01 from "@/assets/img/users/user-01.jpg";
import user02 from "@/assets/img/users/user-02.jpg";
import user03 from "@/assets/img/users/user-03.jpg";
import user04 from "@/assets/img/users/user-04.jpg";
import doctor01 from "@/assets/img/doctors/doctor-01.jpg";
import doctor02 from "@/assets/img/doctors/doctor-02.jpg";
import doctor03 from "@/assets/img/doctors/doctor-03.jpg";

interface QueueEntry {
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

const initialQueue: QueueEntry[] = [
  {
    id: "1",
    token: "T-001",
    time: "09:30 AM",
    patientName: "Alberto Ripley",
    patientPhone: "+1 56556 54565",
    avatar: user01,
    doctorName: "Dr. Mick Thompson",
    doctorSpecialty: "Cardiologist",
    doctorAvatar: doctor01,
    priority: "Normal",
    status: "Completed",
  },
  {
    id: "2",
    token: "T-002",
    time: "11:20 AM",
    patientName: "Carol Lam",
    patientPhone: "+1 65465 46546",
    avatar: user02,
    doctorName: "Dr. Sarah Johnson",
    doctorSpecialty: "Pediatrician",
    doctorAvatar: doctor02,
    priority: "Urgent",
    status: "In Consultation",
  },
  {
    id: "3",
    token: "T-003",
    time: "12:15 PM",
    patientName: "Bernard Griffith",
    patientPhone: "+1 98745 61230",
    avatar: user03,
    doctorName: "Dr. Emily Carter",
    doctorSpecialty: "Neurologist",
    doctorAvatar: doctor03,
    priority: "Normal",
    status: "Waiting",
  },
  {
    id: "4",
    token: "T-004",
    time: "01:00 PM",
    patientName: "Ezra Belcher",
    patientPhone: "+1 45678 91234",
    avatar: user04,
    doctorName: "Dr. Mick Thompson",
    doctorSpecialty: "Cardiologist",
    doctorAvatar: doctor01,
    priority: "Urgent",
    status: "Waiting",
  },
];

export const NurseLiveQueue: React.FC = () => {
  const [queue, setQueue] = useState<QueueEntry[]>(initialQueue);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [isTokenOpen, setIsTokenOpen] = useState(false);
  const [newTokenPatient, setNewTokenPatient] = useState("");
  const [newTokenPriority, setNewTokenPriority] = useState<"Normal" | "Urgent">("Normal");

  const filtered = queue.filter((item) => {
    const matchesSearch =
      item.patientName.toLowerCase().includes(search.toLowerCase()) ||
      item.token.toLowerCase().includes(search.toLowerCase()) ||
      item.doctorName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "All" || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleGenerateToken = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTokenPatient.trim()) {
      toast.error("Please enter a patient name");
      return;
    }
    const tokenNum = queue.length + 1;
    const tokenStr = `T-0${tokenNum < 10 ? "0" + tokenNum : tokenNum}`;
    const newEntry: QueueEntry = {
      id: String(Date.now()),
      token: tokenStr,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      patientName: newTokenPatient,
      patientPhone: "+1 55500 00000",
      avatar: user01,
      doctorName: "Dr. Mick Thompson",
      doctorSpecialty: "General Medicine",
      doctorAvatar: doctor01,
      priority: newTokenPriority,
      status: "Waiting",
    };
    setQueue((prev) => [newEntry, ...prev]);
    setIsTokenOpen(false);
    setNewTokenPatient("");
    toast.success(`Token ${tokenStr} issued successfully!`);
  };

  const handleDelete = (id: string) => {
    setQueue((prev) => prev.filter((item) => item.id !== id));
    toast.success("Queue token removed");
  };

  return (
    <div className="space-y-5">
      {/* Top Banner & Quick Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-lg font-bold text-foreground">Live Queue</h1>
          <p className="text-xs text-muted-foreground">
            Monitor and coordinate real-time patient queue flow
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs rounded-xs px-2.5 py-1 text-center flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Now Serving:</span>
            <span className="px-2 py-0.5 rounded-xs bg-primary text-white text-xs font-semibold">
              T-014
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="h-8 text-xs font-medium rounded-xs border-slate-200 dark:border-slate-800 text-foreground"
          >
            <Tv className="h-3.5 w-3.5 mr-1" />
            Display Board
          </Button>
          <Button
            onClick={() => setIsTokenOpen(true)}
            size="sm"
            className="h-8 text-xs font-semibold rounded-xs bg-primary text-white hover:bg-primary/95"
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            Generate Token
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
              <Stethoscope className="h-5 w-5" />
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

      {/* Filter and Search Bar */}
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

      {/* Table */}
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
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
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
                    <td className="px-4 py-3 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon-xs" className="h-7 w-7 p-0">
                            <MoreVertical className="h-3.5 w-3.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="text-xs">
                          <DropdownMenuItem className="cursor-pointer gap-2">
                            <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                            View Patient
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDelete(item.id)}
                            className="cursor-pointer gap-2 text-rose-600 focus:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete Token
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Generate Token Modal */}
      <Dialog open={isTokenOpen} onOpenChange={setIsTokenOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold">
              Generate Queue Token
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleGenerateToken} className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-foreground mb-1 block">
                Patient Name <span className="text-destructive">*</span>
              </label>
              <Input
                value={newTokenPatient}
                onChange={(e) => setNewTokenPatient(e.target.value)}
                placeholder="Enter patient full name"
                className="h-8 text-xs rounded-xs"
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-foreground mb-1 block">
                Priority
              </label>
              <select
                value={newTokenPriority}
                onChange={(e) => setNewTokenPriority(e.target.value as "Normal" | "Urgent")}
                className="w-full h-8 text-xs rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 text-foreground"
              >
                <option value="Normal">Normal</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsTokenOpen(false)}
                className="h-8 text-xs rounded-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="h-8 text-xs rounded-xs bg-primary text-white"
              >
                Generate Token
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
