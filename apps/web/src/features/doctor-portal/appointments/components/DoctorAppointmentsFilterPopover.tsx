/**
 * @file DoctorAppointmentsFilterPopover.tsx
 * @description Filter popover for Doctor Appointments directory.
 *
 * @module features/doctor-portal/appointments/components/DoctorAppointmentsFilterPopover
 */

import React from "react";
import { Filter, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface FilterPopoverProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  statusFilter: string;
  onStatusChange: (status: string) => void;
  onReset: () => void;
}

export const DoctorAppointmentsFilterPopover: React.FC<FilterPopoverProps> = ({
  open,
  onOpenChange,
  statusFilter,
  onStatusChange,
  onReset,
}) => {
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-1 bg-white dark:bg-slate-900"
        >
          <Filter className="w-3.5 h-3.5 mr-1" />
          Filter
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 p-4 rounded-xs shadow-md">
        <div className="flex items-center justify-between pb-2 mb-3 border-b">
          <h6 className="text-xs font-bold">Filter Appointments</h6>
          <Button
            variant="ghost"
            size="icon"
            className="h-5 w-5"
            onClick={() => onOpenChange(false)}
          >
            <X className="w-3 h-3" />
          </Button>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="block text-slate-600 dark:text-slate-400 mb-1 font-medium">
              Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => onStatusChange(e.target.value)}
              className="w-full h-8 border rounded-xs px-2 bg-transparent text-xs"
            >
              <option value="All">All Statuses</option>
              <option value="Checked Out">Checked Out</option>
              <option value="Checked in">Checked in</option>
              <option value="Cancelled">Cancelled</option>
              <option value="Schedule">Schedule</option>
            </select>
          </div>

          <div className="pt-2 flex items-center justify-between border-t">
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs"
              onClick={onReset}
            >
              Reset
            </Button>
            <Button
              size="sm"
              className="h-7 text-xs rounded-xs bg-primary text-white"
              onClick={() => onOpenChange(false)}
            >
              Apply Filter
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};
