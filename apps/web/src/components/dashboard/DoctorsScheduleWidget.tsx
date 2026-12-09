/**
 * @file DoctorsScheduleWidget.tsx
 * @description Live practitioner availability roster widget backed by /clinic/dashboard/admin.
 * @module components/dashboard/DoctorsScheduleWidget
 */

import React from "react";
import { withSearch } from "@/router/navigation";
import { Link } from "react-router";
import { Loader2 } from "lucide-react";
import { Button } from "@elovira/ui";
import { useAdminDashboardTelemetry } from "@/lib/hooks/use-dashboard-stats";
import defaultDocAvatar from "@/assets/img/doctors/doctor-02.jpg";

export const DoctorsScheduleWidget: React.FC = () => {
  const { data: telemetry, isLoading } = useAdminDashboardTelemetry();
  const schedule = telemetry?.doctorsSchedule;

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col justify-between h-full">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">Doctors Schedule</h5>
        <Link to="/clinic/doctors/doctor-schedule" className="text-xs text-primary hover:underline font-semibold">
          View All
        </Link>
      </div>

      <div className="p-4 space-y-4 flex-1">
        <div className="grid grid-cols-3 border border-slate-200 dark:border-slate-800 rounded-xs bg-slate-50/50 dark:bg-slate-800/40 p-2 text-center divide-x divide-slate-200 dark:divide-slate-800">
          <div>
            <p className="text-[11px] text-slate-500 mb-0.5">Available</p>
            <h4 className="text-base font-extrabold">{schedule?.availableCount ?? 0}</h4>
          </div>
          <div>
            <p className="text-[11px] text-slate-500 mb-0.5">Unavailable</p>
            <h4 className="text-base font-extrabold">{schedule?.unavailableCount ?? 0}</h4>
          </div>
          <div>
            <p className="text-[11px] text-slate-500 mb-0.5">Leave</p>
            <h4 className="text-base font-extrabold">{schedule?.leaveCount ?? 0}</h4>
          </div>
        </div>

        {isLoading ? (
          <div className="py-6 flex items-center justify-center text-xs text-muted-foreground gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading schedule...
          </div>
        ) : !schedule?.doctors.length ? (
          <div className="py-6 text-center text-xs text-muted-foreground">No practitioners on schedule.</div>
        ) : (
          <div className="space-y-3">
            {schedule.doctors.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between gap-3 p-1">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Link to={withSearch("/clinic/doctors/doctor-details", { id: doc.id })} >
                    <img src={defaultDocAvatar} alt={doc.name} className="w-9 h-9 rounded-full object-cover shrink-0 border" />
                  </Link>
                  <div className="min-w-0">
                    <h6 className="text-xs font-semibold truncate">
                      <Link to={withSearch("/clinic/doctors/doctor-details", { id: doc.id })} className="hover:text-primary">
                        {doc.name}
                      </Link>
                    </h6>
                    <p className="text-[11px] text-muted-foreground truncate">{doc.specialty}</p>
                  </div>
                </div>
                <Button asChild size="sm" variant="outline" className="h-7 text-[11px] rounded-xs shrink-0">
                  <Link to="/receptionist-new-appointment">Book Now</Link>
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
