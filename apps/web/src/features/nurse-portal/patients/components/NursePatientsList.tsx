/**
 * @file NursePatientsList.tsx
 * @description Nurse Patients directory wired cleanly to `/clinic/patients`.
 *
 * @module features/nurse-portal/patients/components/NursePatientsList
 */

import React, { useMemo, useState } from "react";
import { Link } from "react-router";
import { Search, MoreVertical, Eye, Calendar } from "lucide-react";
import {
  Card,
  CardContent,
  Button,
  Input,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@elovira/ui";
import { cn } from "@/lib/utils";
import { usePatients } from "@/lib/hooks/use-patients";

export const NursePatientsList: React.FC = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const { data: patients = [], isLoading } = usePatients(1, 100);

  const filtered = useMemo(
    () =>
      patients.filter((p) => {
        const name = `${p.firstName} ${p.lastName}`.toLowerCase();
        const q = search.toLowerCase();
        const matchesSearch =
          !q ||
          name.includes(q) ||
          (p.mrn || "").toLowerCase().includes(q) ||
          (p.city || "").toLowerCase().includes(q) ||
          (p.phone || "").toLowerCase().includes(q);
        const activeLabel = p.isActive ? "Active" : "Inactive";
        const matchesStatus = statusFilter === "All" || activeLabel === statusFilter;
        return matchesSearch && matchesStatus;
      }),
    [patients, search, statusFilter],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold text-foreground">Patients List</h1>
            <span className="px-2 py-0.5 text-xs font-semibold rounded-xs bg-primary/10 text-primary border border-primary/20">
              Total Patients: {patients.length}
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            View and monitor registered patients under clinical nursing care
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patient, MRN, city..."
            className="pl-8 h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
          />
        </div>
        <div className="flex items-center gap-2">
          {["All", "Active", "Inactive"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={cn(
                "px-2.5 py-1 text-xs rounded-xs font-medium transition-colors border",
                statusFilter === st
                  ? "bg-primary text-white border-primary"
                  : "bg-white dark:bg-slate-900 text-muted-foreground border-slate-200 dark:border-slate-800 hover:text-foreground",
              )}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Patient</th>
                  <th className="px-4 py-3 font-semibold">MRN</th>
                  <th className="px-4 py-3 font-semibold">Phone</th>
                  <th className="px-4 py-3 font-semibold">City</th>
                  <th className="px-4 py-3 font-semibold">Blood Group</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-6 text-center text-muted-foreground">
                      {isLoading ? "Loading patients..." : "No matching patients found."}
                    </td>
                  </tr>
                ) : (
                  filtered.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors">
                      <td className="px-4 py-3">
                        <span className="font-semibold text-foreground block">
                          {p.firstName} {p.lastName}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {p.gender} · DOB {p.dateOfBirth ? p.dateOfBirth.slice(0, 10) : "--"}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-muted-foreground">{p.mrn}</td>
                      <td className="px-4 py-3 text-muted-foreground font-medium">{p.phone}</td>
                      <td className="px-4 py-3 text-muted-foreground">{p.city || "--"}</td>
                      <td className="px-4 py-3 text-muted-foreground">{p.bloodGroup || "--"}</td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "px-2 py-0.5 rounded-xs text-[10px] font-semibold border",
                            p.isActive
                              ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700",
                          )}
                        >
                          {p.isActive ? "Active" : "Inactive"}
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
                            <DropdownMenuItem asChild className="cursor-pointer gap-2">
                              <Link to={`/patient-details/${p.id}`}>
                                <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                                View Record
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild className="cursor-pointer gap-2">
                              <Link to="/nurse-blood-pressure">
                                <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                                Vitals Board
                              </Link>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
