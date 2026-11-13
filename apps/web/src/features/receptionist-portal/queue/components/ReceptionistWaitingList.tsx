/**
 * @file ReceptionistWaitingList.tsx
 * @description Waiting List management view matching receptionist-queue-waiting-list.html.
 *
 * @module features/receptionist-portal/queue/components/ReceptionistWaitingList
 */

import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Search, Plus, Radio, UserCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import user01 from "@/assets/img/users/user-01.jpg";
import user02 from "@/assets/img/users/user-02.jpg";
import user03 from "@/assets/img/users/user-03.jpg";
import user04 from "@/assets/img/users/user-04.jpg";

interface WaitingItem {
  id: string;
  token: string;
  patientName: string;
  phone: string;
  avatar: string;
  doctor: string;
  department: string;
  waitingSince: string;
  estWait: string;
  priority: "Normal" | "Urgent";
}

const mockWaiting: WaitingItem[] = [
  {
    id: "1",
    token: "T-015",
    patientName: "Susan Babin",
    phone: "+1 65658 95654",
    avatar: user02,
    doctor: "Dr. Sarah Johnson",
    department: "Orthopedic",
    waitingSince: "10:15 AM",
    estWait: "5 min",
    priority: "Urgent",
  },
  {
    id: "2",
    token: "T-016",
    patientName: "Carol Lam",
    phone: "+1 41245 54132",
    avatar: user03,
    doctor: "Dr. Emily Carter",
    department: "General Medicine",
    waitingSince: "10:30 AM",
    estWait: "15 min",
    priority: "Normal",
  },
  {
    id: "3",
    token: "T-017",
    patientName: "Ezra Belcher",
    phone: "+1 32165 49870",
    avatar: user04,
    doctor: "Dr. Mick Thompson",
    department: "Cardiology",
    waitingSince: "10:45 AM",
    estWait: "25 min",
    priority: "Normal",
  },
  {
    id: "4",
    token: "T-018",
    patientName: "Alberto Ripley",
    phone: "+1 56556 54565",
    avatar: user01,
    doctor: "Dr. Mick Thompson",
    department: "Cardiology",
    waitingSince: "11:00 AM",
    estWait: "35 min",
    priority: "Normal",
  },
];

export const ReceptionistWaitingList: React.FC = () => {
  const [list, setList] = useState<WaitingItem[]>(mockWaiting);
  const [search, setSearch] = useState("");

  const filtered = list.filter((item) =>
    item.patientName.toLowerCase().includes(search.toLowerCase()) ||
    item.token.toLowerCase().includes(search.toLowerCase()) ||
    item.doctor.toLowerCase().includes(search.toLowerCase())
  );

  const handleCall = (item: WaitingItem) => {
    setList((prev) => prev.filter((i) => i.id !== item.id));
    toast.success(`Dispatched ${item.token}: ${item.patientName} to ${item.doctor}`);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-lg font-bold text-foreground">Waiting List</h1>
          <p className="text-xs text-muted-foreground">
            Current queue of patients waiting in reception area
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs rounded-xs px-2.5 py-1 flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Currently Waiting:</span>
            <span className="px-2 py-0.5 rounded-xs bg-amber-500 text-white text-xs font-semibold">
              {list.length}
            </span>
          </div>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-8 text-xs font-medium rounded-xs border-slate-200 dark:border-slate-800 text-foreground"
          >
            <Link to="/receptionist-queue-live">
              <Radio className="h-3.5 w-3.5 mr-1" />
              Live Queue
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

      {/* Search */}
      <div className="relative w-full max-w-xs">
        <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search waiting patient..."
          className="pl-8 h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
        />
      </div>

      {/* Table */}
      <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Token</th>
                  <th className="px-4 py-3 font-semibold">Patient</th>
                  <th className="px-4 py-3 font-semibold">Doctor / Dept</th>
                  <th className="px-4 py-3 font-semibold">Waiting Since</th>
                  <th className="px-4 py-3 font-semibold">Est. Wait</th>
                  <th className="px-4 py-3 font-semibold">Priority</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors"
                  >
                    <td className="px-4 py-3 font-bold text-foreground">
                      {item.token}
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
                            {item.phone}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium text-foreground block">
                        {item.doctor}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {item.department}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {item.waitingSince}
                    </td>
                    <td className="px-4 py-3 font-medium text-foreground">
                      {item.estWait}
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
                    <td className="px-4 py-3 text-right">
                      <Button
                        onClick={() => handleCall(item)}
                        size="sm"
                        className="h-6 px-2.5 text-[11px] font-semibold rounded-xs bg-primary text-white hover:bg-primary/95"
                      >
                        <UserCheck className="h-3 w-3 mr-1" />
                        Call Now
                      </Button>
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
