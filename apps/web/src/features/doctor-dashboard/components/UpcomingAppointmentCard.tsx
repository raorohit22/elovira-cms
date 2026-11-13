/**
 * @file UpcomingAppointmentCard.tsx
 * @description Next patient appointment callout card for Doctor Dashboard matching doctor-dashboard.html lines 539-594.
 *
 * Implements:
 * - Patient profile avatar and appointment identifier.
 * - Visit details: Schedule timestamp, clinical department, consultation mode.
 * - Direct action triggers: "Start Appointment", "Chat Now", and "Video Consultation".
 *
 * @module features/doctor-dashboard/components/UpcomingAppointmentCard
 */

import React, { useState } from "react";
import {
  Calendar,
  Clock,
  ChevronDown,
  MessageSquare,
  Video,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import doctor01 from "@/assets/img/doctors/doctor-01.jpg";
import { toast } from "sonner";

export const UpcomingAppointmentCard: React.FC = () => {
  const [period, setPeriod] = useState<string>("Today");

  const handleStartAppointment = () => {
    toast.success("Starting appointment with Andrew Billard...");
  };

  const handleChatNow = () => {
    toast.info("Connecting to patient chat session...");
  };

  const handleVideoConsultation = () => {
    toast.info("Launching telehealth video consultation window...");
  };

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col justify-between h-full">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
          Upcoming Appointments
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
          <DropdownMenuContent align="end" className="w-32 rounded-xs">
            <DropdownMenuItem
              onClick={() => setPeriod("Today")}
              className="text-xs cursor-pointer"
            >
              Today
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setPeriod("This Week")}
              className="text-xs cursor-pointer"
            >
              This Week
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setPeriod("This Month")}
              className="text-xs cursor-pointer"
            >
              This Month
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        {/* Patient Profile */}
        <div>
          <div className="flex items-center gap-3 mb-3">
            <img
              src={doctor01}
              alt="Andrew Billard"
              className="w-10 h-10 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700"
            />
            <div className="min-w-0">
              <h6 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate mb-0.5">
                Andrew Billard
              </h6>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mb-0">
                #AP455698
              </p>
            </div>
          </div>

          <h6 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1">
            General Visit
          </h6>

          <div className="flex items-center gap-3 flex-wrap text-xs text-slate-600 dark:text-slate-300 mb-4">
            <span className="flex items-center gap-1 font-medium">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              Monday, 31 Mar 2025
            </span>
            <span className="flex items-center gap-1 font-medium">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              06:30 PM
            </span>
          </div>

          {/* Department & Type Metadata Grid */}
          <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xs border border-slate-200/80 dark:border-slate-800">
            <div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-0.5 font-medium">
                Department
              </p>
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-0 truncate">
                Cardiology
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-0.5 font-medium">
                Type
              </p>
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-0 truncate">
                Online Consultation
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2">
          <Button
            onClick={handleStartAppointment}
            className="w-full h-8 text-xs font-semibold rounded-xs bg-primary hover:bg-primary/95 text-white shadow-xs"
          >
            Start Appointment
          </Button>

          <div className="grid grid-cols-2 gap-2">
            <Button
              onClick={handleChatNow}
              className="h-8 text-xs font-semibold rounded-xs bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white"
            >
              <MessageSquare className="w-3.5 h-3.5 mr-1" />
              Chat Now
            </Button>
            <Button
              variant="outline"
              onClick={handleVideoConsultation}
              className="h-8 text-xs font-semibold rounded-xs border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shadow-xs"
            >
              <Video className="w-3.5 h-3.5 mr-1" />
              Video Consultation
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
