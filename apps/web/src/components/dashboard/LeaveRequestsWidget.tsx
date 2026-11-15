/**
 * @file LeaveRequestsWidget.tsx
 * @description Staff leave approval management widget connected to PostgreSQL HRM records via useLeaveRequests().
 *
 * @module components/dashboard/LeaveRequestsWidget
 */

import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronDown, Check, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLeaveRequests, useUpdateLeaveStatus } from "@/lib/hooks/use-staff";

import avatar16 from "@/assets/img/profiles/avatar-16.jpg";

export const LeaveRequestsWidget: React.FC = () => {
  const [period, setPeriod] = useState<string>("Today");
  const { data: leaves = [], isLoading } = useLeaveRequests();
  const updateLeaveStatus = useUpdateLeaveStatus();

  const handleAction = (id: string, staffName: string, status: "approved" | "rejected") => {
    updateLeaveStatus.mutate(
      { id, status },
      {
        onSuccess: () => {
          toast.success(`Leave request for ${staffName} marked as ${status}`);
        },
        onError: () => {
          toast.error(`Failed to update leave request status`);
        },
      }
    );
  };

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col justify-between h-full">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Leave Requests
        </h5>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-xs rounded-xs border-slate-200 dark:border-slate-700 shadow-xs flex items-center gap-1"
            >
              {period} <ChevronDown className="w-3 h-3 text-slate-400" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-32 rounded-xs">
            <DropdownMenuItem onClick={() => setPeriod("Today")} className="text-xs cursor-pointer">
              Today
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setPeriod("This Week")} className="text-xs cursor-pointer">
              This Week
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setPeriod("This Month")} className="text-xs cursor-pointer">
              This Month
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Body */}
      <div className="p-4 space-y-3 flex-1 divide-y divide-slate-100 dark:divide-slate-800/60">
        {isLoading ? (
          <div className="py-8 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Loading leave requests...</span>
          </div>
        ) : leaves.length === 0 ? (
          <div className="py-8 text-center text-xs text-muted-foreground">
            No pending leave requests
          </div>
        ) : (
          leaves.slice(0, 5).map((item, index) => {
            const staffName = item.staffName || "Staff Member";
            const reasonText = item.reason || `${item.leaveType || "Casual"} Leave`;

            return (
              <div
                key={item.id}
                className={`flex items-center justify-between gap-3 ${
                  index > 0 ? "pt-3" : ""
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Link to="/clinic/doctors/doctor-details">
                    <img
                      src={avatar16}
                      alt={staffName}
                      className="w-9 h-9 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                    />
                  </Link>
                  <div className="min-w-0">
                    <h6 className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate hover:text-primary">
                      <Link to="/clinic/doctors/doctor-details">{staffName}</Link>
                    </h6>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {reasonText}
                    </p>
                  </div>
                </div>

                {/* Interactive Actions or Final Badge */}
                {item.status === "pending" ? (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleAction(item.id, staffName, "rejected")}
                      aria-label={`Reject leave for ${staffName}`}
                      className="w-7 h-7 rounded-full bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/50 text-rose-600 flex items-center justify-center transition-colors"
                    >
                      <X className="w-3.5 h-3.5 stroke-[2.5]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAction(item.id, staffName, "approved")}
                      aria-label={`Approve leave for ${staffName}`}
                      className="w-7 h-7 rounded-full bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/50 text-emerald-600 flex items-center justify-center transition-colors"
                    >
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    </button>
                  </div>
                ) : item.status === "approved" ? (
                  <Badge
                    variant="outline"
                    className="text-[10px] rounded-xs font-semibold border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5"
                  >
                    Approved
                  </Badge>
                ) : (
                  <Badge
                    variant="outline"
                    className="text-[10px] rounded-xs font-semibold border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/30 px-2 py-0.5"
                  >
                    Rejected
                  </Badge>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
