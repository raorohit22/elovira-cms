/**
 * @file RecentPrescriptionsTable.tsx
 * @description Pharmacist Dashboard recent prescriptions queue with dispensing triggers matching pharmacist-dashboard.html lines 510-625.
 *
 * @module features/pharmacist-dashboard/components/RecentPrescriptionsTable
 */

import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronDown, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import type { PharmacyPrescriptionItem } from "../types";
import avatar06 from "@/assets/img/profiles/avatar-06.jpg";
import avatar12 from "@/assets/img/profiles/avatar-12.jpg";
import avatar08 from "@/assets/img/profiles/avatar-08.jpg";

const INITIAL_PRESCRIPTIONS: PharmacyPrescriptionItem[] = [
  {
    id: "PR455698",
    patientName: "Alberto Ripley",
    patientId: "#PR455698",
    patientAvatar: avatar06,
    medicine: "Amoxicillin 250mg",
    prescribedBy: "Dr. Michael Smith",
    status: "Pending",
  },
  {
    id: "PR455699",
    patientName: "Susan Babin",
    patientId: "#PR455699",
    patientAvatar: avatar12,
    medicine: "Paracetamol 500mg",
    prescribedBy: "Dr. Sarah Patel",
    status: "Dispensed",
  },
  {
    id: "PR455700",
    patientName: "Carol Lam",
    patientId: "#PR455700",
    patientAvatar: avatar08,
    medicine: "Ibuprofen 400mg",
    prescribedBy: "Dr. Michael Smith",
    status: "Out of Stock",
  },
  {
    id: "PR455618",
    patientName: "John Elsass",
    patientId: "#PR455618",
    patientAvatar: avatar08,
    medicine: "Paracetamol 500mg",
    prescribedBy: "Dr. Rachel Green",
    status: "Pending",
  },
];

export const RecentPrescriptionsTable: React.FC = () => {
  const [prescriptions, setPrescriptions] = useState<PharmacyPrescriptionItem[]>(INITIAL_PRESCRIPTIONS);
  const [timeline, setTimeline] = useState<string>("Today");

  const handleDispense = (id: string) => {
    setPrescriptions((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: "Dispensed" as const } : item
      )
    );
    toast.success("Medicine dispensed successfully and recorded!");
  };

  const getStatusBadge = (status: PharmacyPrescriptionItem["status"]) => {
    switch (status) {
      case "Pending":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
            Pending
          </span>
        );
      case "Dispensed":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            Dispensed
          </span>
        );
      case "Out of Stock":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800">
            Out of Stock
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col h-full">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-0">
          Recent Prescriptions
        </h5>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-xs rounded-xs border-slate-200 dark:border-slate-700 shadow-xs flex items-center gap-1 font-medium bg-transparent text-slate-700 dark:text-slate-200"
            >
              {timeline} <ChevronDown className="w-3 h-3 text-slate-400" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-28 rounded-xs">
            <DropdownMenuItem
              onClick={() => setTimeline("Today")}
              className="text-xs cursor-pointer"
            >
              Today
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setTimeline("This Week")}
              className="text-xs cursor-pointer"
            >
              This Week
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setTimeline("This Month")}
              className="text-xs cursor-pointer"
            >
              This Month
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="p-4 flex-1">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border border-slate-200 dark:border-slate-800 rounded-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-2.5 px-3">Patient</th>
                <th className="py-2.5 px-3">Medicine</th>
                <th className="py-2.5 px-3">Prescribed By</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {prescriptions.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                  <td className="py-2.5 px-3">
                    <div className="flex items-center">
                      <img
                        src={p.patientAvatar}
                        alt={p.patientName}
                        className="w-8 h-8 rounded-full object-cover shrink-0 mr-2.5 border border-slate-200 dark:border-slate-700"
                      />
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-slate-100 mb-0">
                          {p.patientName}
                        </p>
                        <p className="text-[11px] text-slate-400 font-mono mb-0">
                          {p.patientId}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-2.5 px-3 font-medium text-slate-800 dark:text-slate-200">
                    {p.medicine}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                    {p.prescribedBy}
                  </td>
                  <td className="py-2.5 px-3">
                    {getStatusBadge(p.status)}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    {p.status === "Pending" ? (
                      <Button
                        size="sm"
                        onClick={() => handleDispense(p.id)}
                        className="h-7 px-2.5 text-xs rounded-xs bg-primary text-white font-medium"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Dispense
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        asChild
                        className="h-7 px-2.5 text-xs rounded-xs border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                      >
                        <Link to="/pharmacist-medicines">View</Link>
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
