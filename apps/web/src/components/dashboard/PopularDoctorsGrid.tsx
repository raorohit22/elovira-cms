/**
 * @file PopularDoctorsGrid.tsx
 * @description Top practitioners by booking volume loaded live from /clinic/dashboard/admin.
 * @module components/dashboard/PopularDoctorsGrid
 */

import { Link } from "react-router";
import { withSearch } from "@/router/navigation";
import { Loader2 } from "lucide-react";
import { useAdminDashboardTelemetry } from "@/lib/hooks/use-dashboard-stats";
import defaultDocAvatar from "@/assets/img/doctors/doctor-01.jpg";

export function PopularDoctorsGrid() {
  const { data: telemetry, isLoading } = useAdminDashboardTelemetry();
  const doctors = telemetry?.popularDoctors ?? [];

  return (
    <div className="card shadow-xs flex-1 w-full border border-[var(--color-border)] bg-[var(--color-card)] rounded-sm overflow-hidden flex flex-col mb-4">
      <div className="flex items-center justify-between p-4 border-b border-[var(--color-border)]">
        <h5 className="font-bold mb-0 text-[18px] text-[var(--color-foreground)]">Popular Doctors</h5>
        <Link to="/clinic/doctors" className="text-xs font-semibold text-primary hover:underline">
          View All
        </Link>
      </div>
      <div className="p-4">
        {isLoading ? (
          <div className="py-8 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading practitioner rankings...
          </div>
        ) : doctors.length === 0 ? (
          <div className="py-8 text-center text-xs text-muted-foreground">No active practitioners registered yet.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {doctors.slice(0, 6).map((doctor) => (
              <div key={doctor.id} className="border border-[var(--color-border)] shadow-xs p-3 rounded-sm bg-transparent">
                <div className="flex items-center mb-3">
                  <Link to={withSearch("/clinic/doctors/doctor-details", { id: doctor.id })} className="relative flex-shrink-0 mr-2 h-[40px] w-[40px]">
                    {doctor.online && (
                      <span className="absolute bottom-0 right-0 pr-1 flex items-center justify-center">
                        <span className="h-3 w-3 rounded-full border border-white bg-success" />
                      </span>
                    )}
                    <img src={defaultDocAvatar} alt={doctor.name} className="h-full w-full rounded-full object-cover" />
                  </Link>
                  <div className="overflow-hidden">
                    <h6 className="text-[14px] mb-1 truncate">
                      <Link to={withSearch("/clinic/doctors/doctor-details", { id: doctor.id })} className="font-semibold text-[var(--color-foreground)] hover:text-primary">
                        {doctor.name}
                      </Link>
                    </h6>
                    <p className="mb-0 text-[13px] text-[var(--color-muted-foreground)]">{doctor.specialty}</p>
                  </div>
                </div>
                <p className="mb-0 text-[13px] text-[var(--color-foreground)]">
                  <span className="font-semibold">{doctor.bookings}</span> Bookings
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
