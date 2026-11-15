/**
 * @file AppointmentRequestCard.tsx
 * @description Triage card component for a pending doctor appointment request.
 *
 * @module features/doctor-portal/requests/components/AppointmentRequestCard
 */

import React from "react";
import { Calendar, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DoctorAppointmentRequestItem } from "@/lib/hooks/use-doctor-portal";
import user01 from "@/assets/img/users/user-01.jpg";

interface AppointmentRequestCardProps {
  request: DoctorAppointmentRequestItem;
  onAccept: (id: string, name: string) => void;
  onDecline: (id: string, name: string) => void;
  isPending?: boolean;
}

export const AppointmentRequestCard: React.FC<AppointmentRequestCardProps> = ({
  request: r,
  onAccept,
  onDecline,
  isPending,
}) => {
  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-4 flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={r.patientAvatar || user01}
            alt={r.patientName}
            className="w-11 h-11 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700"
          />
          <div className="min-w-0">
            <h6 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate mb-0.5">
              {r.patientName}
            </h6>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mb-0">
              {r.ageGender} • {r.patientPhone}
            </p>
          </div>
        </div>

        <span
          className={`text-[11px] font-semibold px-2 py-0.5 rounded-sm shrink-0 border ${
            r.type === "In Person"
              ? "bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 border-purple-200"
              : "bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 border-sky-200"
          }`}
        >
          {r.type}
        </span>
      </div>

      {/* Slot & Reason Details */}
      <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xs border border-slate-200/80 dark:border-slate-800 text-xs mb-3 space-y-1.5">
        <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200 font-medium">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <span>Requested Slot: {r.slot}</span>
        </div>
        <p className="text-slate-600 dark:text-slate-400 mb-0">
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            Reason:
          </span>{" "}
          {r.reason}
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
        <Button
          variant="outline"
          size="sm"
          disabled={isPending}
          onClick={() => onDecline(r.id, r.patientName)}
          className="h-8 text-xs font-semibold rounded-xs border-slate-200 dark:border-slate-700 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 shadow-xs"
        >
          <X className="w-3.5 h-3.5 mr-1" />
          Decline
        </Button>
        <Button
          size="sm"
          disabled={isPending}
          onClick={() => onAccept(r.id, r.patientName)}
          className="h-8 text-xs font-semibold rounded-xs bg-primary hover:bg-primary/95 text-white shadow-xs"
        >
          <Check className="w-3.5 h-3.5 mr-1" />
          Accept Request
        </Button>
      </div>
    </div>
  );
};
