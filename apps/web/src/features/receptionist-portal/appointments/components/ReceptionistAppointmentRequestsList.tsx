/**
 * @file ReceptionistAppointmentRequestsList.tsx
 * @description Patient appointment requests directory matching receptionist-appointment-requests.html.
 *
 * @module features/receptionist-portal/appointments/components/ReceptionistAppointmentRequestsList
 */

import React, { useState } from "react";
import { Search, Check, X, Phone, Globe, User } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface RequestRecord {
  id: string;
  patientName: string;
  phone: string;
  doctorName: string;
  department: string;
  requestedDateTime: string;
  channel: "Online Portal" | "Telephone" | "Walk-in";
  notes: string;
}

const mockRequests: RequestRecord[] = [
  {
    id: "1",
    patientName: "Emily Clark",
    phone: "+1 555 987 6543",
    doctorName: "Dr. Sarah Patel",
    department: "Pediatrics",
    requestedDateTime: "16 Apr 2025, 03:30 PM",
    channel: "Online Portal",
    notes: "Follow-up checkup after medication course.",
  },
  {
    id: "2",
    patientName: "David Anderson",
    phone: "+1 555 876 5432",
    doctorName: "Dr. Michael Smith",
    department: "Cardiology",
    requestedDateTime: "17 Apr 2025, 10:00 AM",
    channel: "Telephone",
    notes: "Complaining of mild palpitations in morning.",
  },
  {
    id: "3",
    patientName: "Michael Johnson",
    phone: "+1 555 765 4321",
    doctorName: "Dr. Sarah Patel",
    department: "Pediatrics",
    requestedDateTime: "17 Apr 2025, 11:45 AM",
    channel: "Walk-in",
    notes: "Requesting same-day immunization consultation.",
  },
  {
    id: "4",
    patientName: "David Lee",
    phone: "+1 555 654 3210",
    doctorName: "Dr. Emily Carter",
    department: "Neurology",
    requestedDateTime: "17 Apr 2025, 11:55 AM",
    channel: "Walk-in",
    notes: "Migraine evaluation and prescription refill.",
  },
];

export const ReceptionistAppointmentRequestsList: React.FC = () => {
  const [requests, setRequests] = useState<RequestRecord[]>(mockRequests);
  const [search, setSearch] = useState("");
  const [channelFilter, setChannelFilter] = useState("All");

  const filtered = requests.filter((r) => {
    const matchesSearch =
      r.patientName.toLowerCase().includes(search.toLowerCase()) ||
      r.doctorName.toLowerCase().includes(search.toLowerCase());
    const matchesChannel =
      channelFilter === "All" || r.channel === channelFilter;
    return matchesSearch && matchesChannel;
  });

  const handleAccept = (id: string, name: string) => {
    setRequests((prev) => prev.filter((r) => r.id !== id));
    toast.success(`Request accepted and confirmed for ${name}.`);
  };

  const handleDecline = (id: string, name: string) => {
    setRequests((prev) => prev.filter((r) => r.id !== id));
    toast.info(`Request declined for ${name}.`);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-lg font-bold text-foreground">Appointment Requests</h1>
          <p className="text-xs text-muted-foreground">
            Review and confirm incoming booking requests from various channels
          </p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patient, doctor..."
            className="pl-8 h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {["All", "Online Portal", "Telephone", "Walk-in"].map((ch) => (
            <button
              key={ch}
              onClick={() => setChannelFilter(ch)}
              className={cn(
                "px-2.5 py-1 text-xs rounded-xs font-medium transition-colors border",
                channelFilter === ch
                  ? "bg-primary text-white border-primary"
                  : "bg-white dark:bg-slate-900 text-muted-foreground border-slate-200 dark:border-slate-800 hover:text-foreground"
              )}
            >
              {ch}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Patient</th>
                  <th className="px-4 py-3 font-semibold">Preferred Doctor</th>
                  <th className="px-4 py-3 font-semibold">Requested Slot</th>
                  <th className="px-4 py-3 font-semibold">Channel</th>
                  <th className="px-4 py-3 font-semibold">Notes</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((r) => (
                  <tr
                    key={r.id}
                    className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <span className="font-semibold text-foreground block">
                        {r.patientName}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {r.phone}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium text-foreground block">
                        {r.doctorName}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {r.department}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-foreground font-medium">
                      {r.requestedDateTime}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-xs text-[10px] font-semibold bg-primary/10 text-primary border border-primary/20">
                        {r.channel === "Online Portal" && <Globe className="h-3 w-3" />}
                        {r.channel === "Telephone" && <Phone className="h-3 w-3" />}
                        {r.channel === "Walk-in" && <User className="h-3 w-3" />}
                        {r.channel}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground max-w-xs truncate">
                      {r.notes}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          onClick={() => handleAccept(r.id, r.patientName)}
                          size="sm"
                          className="h-6 px-2.5 text-[11px] font-semibold rounded-xs bg-primary text-white hover:bg-primary/95"
                        >
                          <Check className="h-3 w-3 mr-1" />
                          Accept
                        </Button>
                        <Button
                          onClick={() => handleDecline(r.id, r.patientName)}
                          variant="outline"
                          size="sm"
                          className="h-6 px-2.5 text-[11px] font-medium rounded-xs border-slate-200 dark:border-slate-800 text-foreground"
                        >
                          <X className="h-3 w-3 mr-1" />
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
    </div>
  );
};
