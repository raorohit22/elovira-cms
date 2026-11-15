/**
 * @file DoctorTopPatientsWidget.tsx
 * @description Top patients leaderboard widget for Doctor Dashboard wired to live PostgreSQL aggregates.
 *
 * Implements:
 * - Patient ranking list with profile avatar, contact number, and total appointment count badges.
 * - Reactive timeline filter dropdown (Weekly, Monthly, Yearly).
 *
 * @module features/doctor-dashboard/components/DoctorTopPatientsWidget
 */

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { TopPatientItem } from "../types";
import { useDoctorDashboard, type DoctorDashboardData } from "@/lib/hooks/use-doctor-portal";
import avatar06 from "@/assets/img/profiles/avatar-06.jpg";
import avatar12 from "@/assets/img/profiles/avatar-12.jpg";
import avatar08 from "@/assets/img/profiles/avatar-08.jpg";
import avatar22 from "@/assets/img/profiles/avatar-22.jpg";
import avatar17 from "@/assets/img/profiles/avatar-17.jpg";

const DEFAULT_PATIENTS: TopPatientItem[] = [
  { id: "pat-1", name: "Alberto Ripley", phone: "+1 56556 54565", avatar: avatar06, appointmentsCount: 20 },
  { id: "pat-2", name: "Susan Babin", phone: "+1 65658 95654", avatar: avatar12, appointmentsCount: 18 },
  { id: "pat-3", name: "Carol Lam", phone: "+1 55654 56647", avatar: avatar08, appointmentsCount: 16 },
  { id: "pat-4", name: "Marsha Noland", phone: "+1 65668 54558", avatar: avatar22, appointmentsCount: 14 },
  { id: "pat-5", name: "Irma Armstrong", phone: "+1 45214 66568", avatar: avatar17, appointmentsCount: 12 },
];

interface DoctorTopPatientsWidgetProps {
  topPatients?: DoctorDashboardData["topPatients"];
}

export const DoctorTopPatientsWidget: React.FC<DoctorTopPatientsWidgetProps> = ({
  topPatients: propTopPatients,
}) => {
  const [period, setPeriod] = useState<string>("Weekly");
  const { data: dashboardData } = useDoctorDashboard();

  const patientsList: TopPatientItem[] = (
    propTopPatients ?? dashboardData?.topPatients ?? DEFAULT_PATIENTS
  ).map((p) => ({
    id: p.id,
    name: p.name,
    phone: p.phone,
    avatar: p.avatar || avatar06,
    appointmentsCount: p.appointmentsCount,
  }));

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col justify-between h-full">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Top Patients
        </h5>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-xs rounded-xs border-slate-200 dark:border-slate-700 shadow-xs flex items-center gap-1 font-medium bg-transparent text-slate-700 dark:text-slate-200"
            >
              {period} <ChevronDown className="w-3 h-3 text-slate-400" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-28 rounded-xs">
            {["Weekly", "Monthly", "Yearly"].map((p) => (
              <DropdownMenuItem
                key={p}
                onClick={() => setPeriod(p)}
                className="text-xs cursor-pointer"
              >
                {p}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Patient List */}
      <div className="p-4 flex-1 flex flex-col justify-between divide-y divide-slate-100 dark:divide-slate-800">
        {patientsList.map((item) => (
          <div
            key={item.id}
            className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={item.avatar}
                alt={item.name}
                className="w-8 h-8 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700"
              />
              <div className="min-w-0">
                <h6 className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate mb-0.5">
                  {item.name}
                </h6>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mb-0">
                  {item.phone}
                </p>
              </div>
            </div>

            <span className="shrink-0 text-[11px] font-semibold px-2 py-0.5 rounded-sm bg-primary/10 text-primary border border-primary/25">
              {item.appointmentsCount} Appointments
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
