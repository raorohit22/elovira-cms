/**
 * Doctor Grid Card Presentation Component
 *
 * Renders an individual doctor tile in the grid view matching preclinic doctors.html:
 * - Built using shadcn/ui Card, CardContent, and Avatar components.
 * - Doctor photo thumbnail with rounded styling.
 * - Name with link to detail page, specialization subtitle.
 * - Availability date text.
 * - Consultation fee with "Starts From" label.
 * - Calendar schedule icon link.
 * - Context dropdown menu (Edit, Delete).
 *
 * @module features/doctors/components/DoctorCard
 */

import React from "react";
import { Link } from "@tanstack/react-router";
import { MoreVertical, CalendarCog, Edit, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import type { Doctor } from "../types/doctor";

export interface DoctorCardProps {
  doctor: Doctor;
  onEdit: (doctor: Doctor) => void;
  onDelete: (doctor: Doctor) => void;
}

/**
 * DoctorCard Component
 *
 * Horizontal card layout with avatar, info block, actions dropdown,
 * and calendar scheduling link. Matches preclinic theme doctors.html grid cards.
 */
export const DoctorCard: React.FC<DoctorCardProps> = ({
  doctor,
  onEdit,
  onDelete,
}) => {
  return (
    <Card className="rounded-sm shadow-xs border-slate-200 dark:border-slate-800 p-0 gap-0 overflow-hidden bg-white dark:bg-slate-900">
      <CardContent className="p-4 flex items-center gap-3 flex-wrap sm:flex-nowrap">
        {/* Doctor Avatar */}
        <Link
          to="/clinic/doctors/doctor-details"
          search={{ id: doctor.id }}
          className="shrink-0"
        >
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
        </Link>

        {/* Info Block */}
        <div className="flex-1 min-w-0">
          {/* Name + Actions Row */}
          <div className="flex items-center justify-between mb-1">
            <h6 className="text-sm font-semibold text-slate-900 dark:text-slate-100 m-0 truncate">
              <Link
                to="/clinic/doctors/doctor-details"
                search={{ id: doctor.id }}
                className="hover:text-primary transition-colors"
              >
                {doctor.name}
              </Link>
            </h6>

            {/* Action Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-xxs"
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 shrink-0"
                >
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-32 rounded-sm shadow-sm">
                <DropdownMenuItem
                  className="text-xs cursor-pointer"
                  onClick={() => onEdit(doctor)}
                >
                  <Edit className="w-3.5 h-3.5 mr-2 text-slate-500" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-xs cursor-pointer text-rose-600 focus:text-rose-600"
                  onClick={() => onDelete(doctor)}
                >
                  <Trash2 className="w-3.5 h-3.5 mr-2 text-rose-500" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Specialization */}
          <span className="block text-[13px] text-slate-500 dark:text-slate-400 mb-2">
            {doctor.specialization}
          </span>

          {/* Availability Date */}
          <p className="text-[13px] text-slate-600 dark:text-slate-400 mb-2">
            Available : {doctor.availableDate}
          </p>

          {/* Fee + Calendar Icon Row */}
          <div className="flex items-center justify-between">
            <h6 className="text-primary text-sm font-semibold m-0">
              <span className="text-slate-500 dark:text-slate-400 text-[13px] font-normal">
                Starts From :{" "}
              </span>
              ${doctor.consultationFee}
            </h6>

            {/* Calendar Schedule Link */}
            <Link
              to="/clinic/doctors/doctor-schedule"
              className="inline-flex items-center justify-center w-7 h-7 rounded-sm border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-primary hover:border-primary transition-colors"
              data-title="Schedule"
            >
              <CalendarCog className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
