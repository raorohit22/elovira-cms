/**
 * @file AppointmentRequestsView.tsx
 * @description Doctor Portal Appointment Requests workflow matching doctors-appointment-requests.html.
 *
 * Implements:
 * - 4 Summary KPI counters: New Requests, Accepted Today, Declined Today, Avg Response Time.
 * - Search bar and type filtering.
 * - Interactive request cards with "Accept" and "Decline" workflows and reactive metric updates.
 *
 * @module features/doctor-portal/requests/components/AppointmentRequestsView
 */

import React, { useState, useMemo } from "react";
import {
  CalendarPlus,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  ChevronDown,
  Calendar,
  Check,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

import user01 from "@/assets/img/users/user-01.jpg";
import user02 from "@/assets/img/users/user-02.jpg";
import user03 from "@/assets/img/users/user-03.jpg";
import user05 from "@/assets/img/users/user-05.jpg";
import user07 from "@/assets/img/users/user-07.jpg";
import user08 from "@/assets/img/users/user-08.jpg";

interface RequestCardItem {
  id: string;
  patientName: string;
  patientPhone: string;
  patientAvatar: string;
  ageGender: string;
  type: "In Person" | "Online";
  slot: string;
  reason: string;
}

const INITIAL_REQUESTS: RequestCardItem[] = [
  {
    id: "req-1",
    patientName: "Alberto Ripley",
    patientPhone: "+1 56556 54565",
    patientAvatar: user01,
    ageGender: "34 Yrs • Male",
    type: "In Person",
    slot: "30 Apr 2025, 09:30 AM",
    reason: "Severe chest discomfort after exercising, shortness of breath.",
  },
  {
    id: "req-2",
    patientName: "Susan Babin",
    patientPhone: "+1 65658 95654",
    patientAvatar: user02,
    ageGender: "29 Yrs • Female",
    type: "Online",
    slot: "28 Apr 2025, 11:00 AM",
    reason: "Follow-up consultation for prescribed hypertension medication.",
  },
  {
    id: "req-3",
    patientName: "Carol Lam",
    patientPhone: "+1 55654 56647",
    patientAvatar: user03,
    ageGender: "42 Yrs • Female",
    type: "In Person",
    slot: "29 Apr 2025, 02:30 PM",
    reason: "Routine electrocardiogram evaluation and cardiac checkup.",
  },
  {
    id: "req-4",
    patientName: "John Elsass",
    patientPhone: "+1 47851 26345",
    patientAvatar: user05,
    ageGender: "51 Yrs • Male",
    type: "Online",
    slot: "29 Apr 2025, 04:00 PM",
    reason: "Reviewing blood lipid panel and cholesterol monitoring.",
  },
  {
    id: "req-5",
    patientName: "Ezra Belcher",
    patientPhone: "+1 33256 89745",
    patientAvatar: user07,
    ageGender: "38 Yrs • Male",
    type: "In Person",
    slot: "01 May 2025, 10:00 AM",
    reason: "Persistent palpitations and fatigue during work hours.",
  },
  {
    id: "req-6",
    patientName: "Bernard Griffith",
    patientPhone: "+1 66524 12389",
    patientAvatar: user08,
    ageGender: "47 Yrs • Male",
    type: "Online",
    slot: "02 May 2025, 03:15 PM",
    reason: "Second opinion on echocardiography test results.",
  },
];

export const AppointmentRequestsView: React.FC = () => {
  const [requests, setRequests] = useState<RequestCardItem[]>(INITIAL_REQUESTS);
  const [acceptedCount, setAcceptedCount] = useState(9);
  const [declinedCount, setDeclinedCount] = useState(2);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("All Types");

  const filteredRequests = useMemo(() => {
    return requests.filter((r) => {
      const matchSearch =
        r.patientName.toLowerCase().includes(search.toLowerCase()) ||
        r.patientPhone.includes(search);
      const matchType =
        typeFilter === "All Types" || r.type === typeFilter;
      return matchSearch && matchType;
    });
  }, [requests, search, typeFilter]);

  const handleAccept = (id: string, name: string) => {
    setRequests((prev) => prev.filter((r) => r.id !== id));
    setAcceptedCount((prev) => prev + 1);
    toast.success(`Accepted appointment request from ${name}`);
  };

  const handleDecline = (id: string, name: string) => {
    setRequests((prev) => prev.filter((r) => r.id !== id));
    setDeclinedCount((prev) => prev + 1);
    toast.info(`Declined appointment request from ${name}`);
  };

  return (
    <div className="space-y-4">
      {/* 4 Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">
              New Requests
            </p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-0">
              {requests.length}
            </h2>
          </div>
          <span className="w-10 h-10 rounded-xs border border-amber-300 dark:border-amber-700 text-amber-500 flex items-center justify-center shrink-0">
            <CalendarPlus className="w-5 h-5" />
          </span>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">
              Accepted Today
            </p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-0">
              {acceptedCount}
            </h2>
          </div>
          <span className="w-10 h-10 rounded-xs border border-emerald-300 dark:border-emerald-700 text-emerald-500 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </span>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">
              Declined Today
            </p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-0">
              {declinedCount}
            </h2>
          </div>
          <span className="w-10 h-10 rounded-xs border border-rose-300 dark:border-rose-700 text-rose-500 flex items-center justify-center shrink-0">
            <XCircle className="w-5 h-5" />
          </span>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">
              Avg. Response Time
            </p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-0">
              14 min
            </h2>
          </div>
          <span className="w-10 h-10 rounded-xs border border-sky-300 dark:border-sky-700 text-sky-500 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Search by patient name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-8 text-xs rounded-xs"
          />
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-1 font-medium bg-white dark:bg-slate-900"
            >
              {typeFilter} <ChevronDown className="w-3 h-3 text-slate-400" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-32 rounded-xs">
            <DropdownMenuItem
              onClick={() => setTypeFilter("All Types")}
              className="text-xs cursor-pointer"
            >
              All Types
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setTypeFilter("In Person")}
              className="text-xs cursor-pointer"
            >
              In Person
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setTypeFilter("Online")}
              className="text-xs cursor-pointer"
            >
              Online
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Requests Grid */}
      {filteredRequests.length === 0 ? (
        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-8 text-center text-slate-500">
          No pending appointment requests.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredRequests.map((r) => (
            <div
              key={r.id}
              className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-4 flex flex-col justify-between"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={r.patientAvatar}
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
                  onClick={() => handleDecline(r.id, r.patientName)}
                  className="h-8 text-xs font-semibold rounded-xs border-slate-200 dark:border-slate-700 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 shadow-xs"
                >
                  <X className="w-3.5 h-3.5 mr-1" />
                  Decline
                </Button>
                <Button
                  size="sm"
                  onClick={() => handleAccept(r.id, r.patientName)}
                  className="h-8 text-xs font-semibold rounded-xs bg-primary hover:bg-primary/95 text-white shadow-xs"
                >
                  <Check className="w-3.5 h-3.5 mr-1" />
                  Accept Request
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
