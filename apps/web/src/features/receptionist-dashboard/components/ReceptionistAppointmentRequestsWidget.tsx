/**
 * @file ReceptionistAppointmentRequestsWidget.tsx
 * @description Pending incoming appointment requests widget matching receptionist-dashboard.html lines 713-787.
 *
 * @module features/receptionist-dashboard/components/ReceptionistAppointmentRequestsWidget
 */

import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface RequestItem {
  id: string;
  patientName: string;
  doctorName: string;
  requestedTime: string;
  channel: "Online" | "Phone" | "Walk-in";
  channelBadge: string;
}

const initialRequests: RequestItem[] = [
  {
    id: "1",
    patientName: "Emily Clark",
    doctorName: "Dr. Sarah Patel",
    requestedTime: "Today, 03:30 PM",
    channel: "Online",
    channelBadge: "bg-primary/10 text-primary border border-primary/20",
  },
  {
    id: "2",
    patientName: "David Anderson",
    doctorName: "Dr. Michael Smith",
    requestedTime: "Tomorrow, 10:00 AM",
    channel: "Phone",
    channelBadge: "bg-blue-500/10 text-blue-600 border border-blue-500/20",
  },
  {
    id: "3",
    patientName: "Michael Johnson",
    doctorName: "Dr. Sarah Patel",
    requestedTime: "Tomorrow, 11:45 AM",
    channel: "Walk-in",
    channelBadge: "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700",
  },
  {
    id: "4",
    patientName: "David Lee",
    doctorName: "Dr. Emily Carter",
    requestedTime: "Tomorrow, 11:55 AM",
    channel: "Walk-in",
    channelBadge: "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700",
  },
  {
    id: "5",
    patientName: "Mick Thompson",
    doctorName: "Dr. Sarah Johnson",
    requestedTime: "Tomorrow, 12:30 PM",
    channel: "Walk-in",
    channelBadge: "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700",
  },
];

export const ReceptionistAppointmentRequestsWidget: React.FC = () => {
  const [requests, setRequests] = useState<RequestItem[]>(initialRequests);

  const handleAccept = (id: string, name: string) => {
    setRequests((prev) => prev.filter((r) => r.id !== id));
    toast.success(`Appointment request for ${name} accepted and confirmed.`);
  };

  const handleDecline = (id: string, name: string) => {
    setRequests((prev) => prev.filter((r) => r.id !== id));
    toast.info(`Appointment request for ${name} declined.`);
  };

  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs h-full">
      <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <CardTitle className="text-sm font-semibold text-foreground">
          Appointment Requests
        </CardTitle>
        <Button
          asChild
          variant="outline"
          size="sm"
          className="h-7 text-xs font-medium rounded-xs border-slate-200 dark:border-slate-800 text-foreground"
        >
          <Link to="/receptionist-appointment-requests">View All</Link>
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-semibold">Patient</th>
                <th className="px-4 py-3 font-semibold">Preferred Doctor</th>
                <th className="px-4 py-3 font-semibold">Requested Time</th>
                <th className="px-4 py-3 font-semibold">Channel</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {requests.map((r) => (
                <tr
                  key={r.id}
                  className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors"
                >
                  <td className="px-4 py-3 font-medium text-foreground">
                    {r.patientName}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {r.doctorName}
                  </td>
                  <td className="px-4 py-3 text-foreground">
                    {r.requestedTime}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded-xs text-[10px] font-semibold",
                        r.channelBadge
                      )}
                    >
                      {r.channel}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        onClick={() => handleAccept(r.id, r.patientName)}
                        size="sm"
                        className="h-6 px-2 text-[11px] font-semibold rounded-xs bg-primary text-white hover:bg-primary/95"
                      >
                        Accept
                      </Button>
                      <Button
                        onClick={() => handleDecline(r.id, r.patientName)}
                        variant="outline"
                        size="sm"
                        className="h-6 px-2 text-[11px] font-medium rounded-xs border-slate-200 dark:border-slate-800 text-foreground"
                      >
                        Decline
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
};
