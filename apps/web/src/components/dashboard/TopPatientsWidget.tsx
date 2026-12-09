/**
 * @file TopPatientsWidget.tsx
 * @description Top clinical patients by total billed spend and appointments from /clinic/dashboard/admin.
 * @module components/dashboard/TopPatientsWidget
 */

import React from "react";
import { withSearch } from "@/router/navigation";
import { Link } from "react-router";
import { Loader2 } from "lucide-react";
import { Badge } from "@elovira/ui";
import { useAdminDashboardTelemetry } from "@/lib/hooks/use-dashboard-stats";
import defaultPatAvatar from "@/assets/img/profiles/avatar-02.jpg";

export const TopPatientsWidget: React.FC = () => {
  const { data: telemetry, isLoading } = useAdminDashboardTelemetry();
  const patients = telemetry?.topPatients ?? [];

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col justify-between h-full">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">Top 5 Patients</h5>
        <Link to="/clinic/patients" className="text-xs text-primary hover:underline font-semibold">
          View All
        </Link>
      </div>

      <div className="p-4 space-y-3 flex-1 divide-y divide-slate-100 dark:divide-slate-800/60">
        {isLoading ? (
          <div className="py-8 flex items-center justify-center text-xs text-muted-foreground gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading top patients...
          </div>
        ) : patients.length === 0 ? (
          <div className="py-8 text-center text-xs text-muted-foreground">No patient billing history yet.</div>
        ) : (
          patients.map((patient, index) => (
            <div key={patient.id} className={`flex items-center justify-between gap-3 ${index > 0 ? "pt-3" : ""}`}>
              <div className="flex items-center gap-2.5 min-w-0">
                <Link to={withSearch("/clinic/patients/patient-details", { id: patient.id })} >
                  <img src={defaultPatAvatar} alt={patient.name} className="w-9 h-9 rounded-full object-cover shrink-0 border" />
                </Link>
                <div className="min-w-0">
                  <h6 className="text-xs font-semibold truncate hover:text-primary">
                    <Link to={withSearch("/clinic/patients/patient-details", { id: patient.id })} >{patient.name}</Link>
                  </h6>
                  <p className="text-[11px] text-muted-foreground">
                    Total Paid : ${patient.totalPaid.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </div>
              </div>
              <Badge variant="outline" className="rounded-xs text-[11px] shrink-0">
                {patient.appointmentsCount} Visits
              </Badge>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
