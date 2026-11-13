/**
 * @file NursePatientsList.tsx
 * @description Nurse Patients directory matching nurses-patients.html.
 *
 * @module features/nurse-portal/patients/components/NursePatientsList
 */

import React, { useState } from "react";
import {
  Search,
  Download,
  MoreVertical,
  Eye,
  Calendar,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import user08 from "@/assets/img/users/user-08.jpg";
import user01 from "@/assets/img/users/user-01.jpg";
import user02 from "@/assets/img/users/user-02.jpg";
import user03 from "@/assets/img/users/user-03.jpg";
import user04 from "@/assets/img/users/user-04.jpg";
import doctor01 from "@/assets/img/doctors/doctor-01.jpg";
import doctor02 from "@/assets/img/doctors/doctor-02.jpg";
import doctor03 from "@/assets/img/doctors/doctor-03.jpg";

interface PatientEntry {
  id: string;
  patientName: string;
  ageGender: string;
  avatar: string;
  phone: string;
  doctorName: string;
  doctorSpecialty: string;
  doctorAvatar: string;
  address: string;
  lastVisit: string;
  status: "Available" | "In Consultation" | "Discharged";
}

const mockPatients: PatientEntry[] = [
  {
    id: "1",
    patientName: "Alberto Ripley",
    ageGender: "26, Male",
    avatar: user08,
    phone: "+1 41245 54132",
    doctorName: "Dr. Mick Thompson",
    doctorSpecialty: "Cardiologist",
    doctorAvatar: doctor01,
    address: "Miami, Florida",
    lastVisit: "30 Apr 2025",
    status: "Available",
  },
  {
    id: "2",
    patientName: "Carol Lam",
    ageGender: "32, Female",
    avatar: user02,
    phone: "+1 98745 61230",
    doctorName: "Dr. Sarah Johnson",
    doctorSpecialty: "Pediatrician",
    doctorAvatar: doctor02,
    address: "Austin, Texas",
    lastVisit: "28 Apr 2025",
    status: "Available",
  },
  {
    id: "3",
    patientName: "Bernard Griffith",
    ageGender: "45, Male",
    avatar: user03,
    phone: "+1 65498 73210",
    doctorName: "Dr. Emily Carter",
    doctorSpecialty: "Neurologist",
    doctorAvatar: doctor03,
    address: "Seattle, Washington",
    lastVisit: "25 Apr 2025",
    status: "In Consultation",
  },
  {
    id: "4",
    patientName: "Ezra Belcher",
    ageGender: "51, Male",
    avatar: user04,
    phone: "+1 32165 49870",
    doctorName: "Dr. Mick Thompson",
    doctorSpecialty: "Cardiologist",
    doctorAvatar: doctor01,
    address: "Denver, Colorado",
    lastVisit: "22 Apr 2025",
    status: "Discharged",
  },
  {
    id: "5",
    patientName: "Susan Babin",
    ageGender: "29, Female",
    avatar: user01,
    phone: "+1 78945 61230",
    doctorName: "Dr. Sarah Johnson",
    doctorSpecialty: "Pediatrician",
    doctorAvatar: doctor02,
    address: "Chicago, Illinois",
    lastVisit: "20 Apr 2025",
    status: "Available",
  },
];

export const NursePatientsList: React.FC = () => {
  const [patients] = useState<PatientEntry[]>(mockPatients);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filtered = patients.filter((p) => {
    const matchesSearch =
      p.patientName.toLowerCase().includes(search.toLowerCase()) ||
      p.doctorName.toLowerCase().includes(search.toLowerCase()) ||
      p.address.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "All" || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleExport = (type: "PDF" | "Excel") => {
    toast.success(`Exporting patients directory as ${type}...`);
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold text-foreground">Patients List</h1>
            <span className="px-2 py-0.5 text-xs font-semibold rounded-xs bg-primary/10 text-primary border border-primary/20">
              Total Patients: 565
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            View and manage admitted and assigned patients under care
          </p>
        </div>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs font-medium rounded-xs border-slate-200 dark:border-slate-800 text-foreground"
              >
                <Download className="h-3.5 w-3.5 mr-1" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="text-xs">
              <DropdownMenuItem onClick={() => handleExport("PDF")}>
                Download as PDF
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("Excel")}>
                Download as Excel
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patient, doctor, city..."
            className="pl-8 h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
          />
        </div>
        <div className="flex items-center gap-2">
          {["All", "Available", "In Consultation", "Discharged"].map((st) => (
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
                  <th className="px-4 py-3 font-semibold">Patient</th>
                  <th className="px-4 py-3 font-semibold">Phone</th>
                  <th className="px-4 py-3 font-semibold">Doctor</th>
                  <th className="px-4 py-3 font-semibold">Address</th>
                  <th className="px-4 py-3 font-semibold">Last Visit</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((p) => (
                  <tr
                    key={p.id}
                    className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={p.avatar}
                          alt={p.patientName}
                          className="h-8 w-8 rounded-full object-cover flex-shrink-0"
                        />
                        <div>
                          <span className="font-semibold text-foreground block">
                            {p.patientName}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {p.ageGender}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground font-medium">
                      {p.phone}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <img
                          src={p.doctorAvatar}
                          alt={p.doctorName}
                          className="h-7 w-7 rounded-full object-cover flex-shrink-0"
                        />
                        <div>
                          <span className="font-medium text-foreground block">
                            {p.doctorName}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {p.doctorSpecialty}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {p.address}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {p.lastVisit}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded-xs text-[10px] font-semibold border",
                          p.status === "Available"
                            ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                            : p.status === "In Consultation"
                            ? "bg-blue-500/10 text-blue-600 border-blue-500/20"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                        )}
                      >
                        {p.status}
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
                            View Vitals
                          </DropdownMenuItem>
                          <DropdownMenuItem className="cursor-pointer gap-2">
                            <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                            Schedule Visit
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
    </div>
  );
};
