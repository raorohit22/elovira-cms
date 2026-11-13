/**
 * Doctor Detail Profile Header Component
 *
 * Top banner card on the doctor-details page matching preclinic doctor-details.html:
 * - Implemented with shadcn/ui Card, CardHeader, CardTitle, CardContent, and Avatar components.
 * - Doctor avatar, name, department badge, qualification subtitle.
 * - Clinic location and availability status badge.
 * - Consultation charge with per-duration label.
 * - "Book Appointment" CTA button.
 *
 * @module features/doctors/components/DoctorDetailHeader
 */

import React from "react";
import { Link } from "@tanstack/react-router";
import { CalendarCheck, Building2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Doctor } from "../types/doctor";

export interface DoctorDetailHeaderProps {
  doctor: Doctor;
}

/**
 * DoctorDetailHeader Component
 *
 * Profile banner card with doctor info, status, fee, and appointment CTA.
 */
export const DoctorDetailHeader: React.FC<DoctorDetailHeaderProps> = ({
  doctor,
}) => {
  /** Status badge color mapping */
  const statusColors: Record<string, string> = {
    Available:
      "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
    Unavailable:
      "bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800",
    "On Leave":
      "bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800",
  };

  return (
    <Card className="rounded-sm shadow-xs border-slate-200 dark:border-slate-800 p-0 gap-0 overflow-hidden bg-white dark:bg-slate-900">
      {/* Card Header with Doctor Details Title */}
      <CardHeader className="border-b border-slate-200 dark:border-slate-800 px-4 py-3 sm:px-5 flex flex-row items-center justify-between">
        <CardTitle className="text-[20px] font-semibold tracking-tight text-slate-800 dark:text-slate-200 m-0">
          Doctor Details
        </CardTitle>
      </CardHeader>

      <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 flex-wrap">
        {/* Left: Avatar + Info */}
        <div className="flex items-center gap-3 flex-wrap sm:flex-nowrap">
          <Avatar className="w-[80px] h-[80px] rounded-sm shrink-0 border border-slate-200 dark:border-slate-700">
            <AvatarImage
              src={doctor.avatar}
              alt={doctor.name}
              className="object-cover rounded-sm"
            />
            <AvatarFallback className="rounded-sm font-semibold">
              {doctor.name.replace(/^Dr\.\s*/, "").slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0">
            {/* Name + Department Badge */}
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <h6 className="text-base font-semibold text-slate-900 dark:text-slate-100 m-0">
                {doctor.name}
              </h6>
              <Badge
                variant="outline"
                className="rounded-sm text-xs font-medium border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-sky-500 mr-1.5" />
                {doctor.department}
              </Badge>
            </div>

            {/* Qualification */}
            <span className="block text-[13px] text-slate-500 dark:text-slate-400 mb-3">
              {doctor.qualification}
            </span>

            {/* Clinic + Status */}
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-[13px] text-slate-600 dark:text-slate-400 m-0 flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                Clinic : {doctor.clinic}
              </p>
              <Badge
                className={`rounded-sm text-xs font-medium border px-2 py-0.5 ${statusColors[doctor.status] || statusColors["Available"]}`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                    doctor.status === "Available"
                      ? "bg-emerald-500"
                      : doctor.status === "Unavailable"
                        ? "bg-rose-500"
                        : "bg-amber-500"
                  }`}
                />
                {doctor.status}
              </Badge>
            </div>
          </div>
        </div>

        {/* Right: Consultation Fee + CTA */}
        <div className="text-left sm:text-right">
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-2 m-0">
            Consultation Charge
          </p>
          <h6 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-3 m-0">
            ${doctor.consultationFee}{" "}
            <span className="text-slate-500 dark:text-slate-400 text-sm font-normal">
              / {doctor.consultationDuration}
            </span>
          </h6>
          <Button
            asChild
            size="sm"
            className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs"
          >
            <Link to="/applications/full-calendar">
              <CalendarCheck className="w-4 h-4 mr-1.5" />
              Book Appointment
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
