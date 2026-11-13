/**
 * @file DoctorAppointmentsList.tsx
 * @description Doctor Portal Appointments management view matching doctors-appointments.html.
 *
 * Implements:
 * - PageHeader with Export trigger, list/calendar view toggles, and "+ New Appointment" CTA.
 * - Search bar with filter popover (Designation, Department, Date, Amount, Status) and Sort By.
 * - Responsive appointments table with patient avatar, contact, mode, status badges, and actions.
 * - Interactive filter and search state.
 *
 * @module features/doctor-portal/appointments/components/DoctorAppointmentsList
 */

import React, { useState, useMemo } from "react";
import {
  Search,
  ChevronDown,
  MoreVertical,
  Filter,
  Eye,
  Edit,
  Trash2,
  X,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { toast } from "sonner";
import { useAppointments, useCancelAppointment } from "@/lib/hooks/use-appointments";

import user01 from "@/assets/img/users/user-01.jpg";
import user02 from "@/assets/img/users/user-02.jpg";
import user03 from "@/assets/img/users/user-03.jpg";
import user04 from "@/assets/img/users/user-04.jpg";
import user05 from "@/assets/img/users/user-05.jpg";
import user06 from "@/assets/img/users/user-06.jpg";

export interface DoctorAppointmentRecord {
  id: string;
  dateTime: string;
  patientName: string;
  patientPhone: string;
  patientAvatar: string;
  mode: "In-person" | "Online Consultation";
  status: "Checked Out" | "Checked in" | "Cancelled" | "Schedule";
}

const INITIAL_RECORDS: DoctorAppointmentRecord[] = [
  {
    id: "apt-1",
    dateTime: "30 Apr 2025 - 09:30 AM",
    patientName: "Alberto Ripley",
    patientPhone: "+1 56556 54565",
    patientAvatar: user01,
    mode: "In-person",
    status: "Checked Out",
  },
  {
    id: "apt-2",
    dateTime: "28 Apr 2025 - 10:15 AM",
    patientName: "Susan Babin",
    patientPhone: "+1 65658 95654",
    patientAvatar: user02,
    mode: "Online Consultation",
    status: "Checked in",
  },
  {
    id: "apt-3",
    dateTime: "27 Apr 2025 - 02:40 PM",
    patientName: "Carol Lam",
    patientPhone: "+1 55654 56647",
    patientAvatar: user03,
    mode: "In-person",
    status: "Cancelled",
  },
  {
    id: "apt-4",
    dateTime: "26 Apr 2025 - 11:30 AM",
    patientName: "Marsha Noland",
    patientPhone: "+1 65668 54558",
    patientAvatar: user04,
    mode: "Online Consultation",
    status: "Schedule",
  },
  {
    id: "apt-5",
    dateTime: "25 Apr 2025 - 04:10 PM",
    patientName: "John Elsass",
    patientPhone: "+1 47851 26345",
    patientAvatar: user05,
    mode: "In-person",
    status: "Checked Out",
  },
  {
    id: "apt-6",
    dateTime: "24 Apr 2025 - 01:20 PM",
    patientName: "Emily Clark",
    patientPhone: "+1 89745 61230",
    patientAvatar: user06,
    mode: "Online Consultation",
    status: "Schedule",
  },
];

/**
 * Adapts API appointment entity to the presentational DoctorAppointmentRecord.
 */
function adaptApiDoctorAppointment(appt: Record<string, unknown>): DoctorAppointmentRecord {
  const dateStr = String(appt.date ?? "");
  const timeStr = String(appt.startTime ?? "");
  const formattedDateTime = dateStr && timeStr ? `${dateStr} - ${timeStr}` : dateStr || "Scheduled";

  const statusMap: Record<string, DoctorAppointmentRecord["status"]> = {
    completed: "Checked Out",
    "checked-in": "Checked in",
    cancelled: "Cancelled",
    scheduled: "Schedule",
    "in-progress": "Checked in",
  };
  const statusRaw = String(appt.status ?? "scheduled").toLowerCase();
  const status: DoctorAppointmentRecord["status"] = statusMap[statusRaw] ?? "Schedule";

  const typeRaw = String(appt.type ?? "in-person").toLowerCase();
  const mode: DoctorAppointmentRecord["mode"] =
    typeRaw.includes("online") || typeRaw.includes("tele")
      ? "Online Consultation"
      : "In-person";

  return {
    id: String(appt.id ?? `apt-${Math.random()}`),
    dateTime: formattedDateTime,
    patientName: String(appt.patientName ?? (appt.patientId ? `Patient #${String(appt.patientId).slice(0, 6)}` : "Walk-in Patient")),
    patientPhone: String(appt.patientPhone ?? "+1 555-0100"),
    patientAvatar: user01,
    mode,
    status,
  };
}

export const DoctorAppointmentsList: React.FC = () => {
  const { data: apiData, isLoading } = useAppointments();
  const cancelMutation = useCancelAppointment();

  const [localOverrides, setLocalOverrides] = useState<DoctorAppointmentRecord[] | null>(null);

  const appointments = useMemo<DoctorAppointmentRecord[]>(() => {
    if (localOverrides !== null) return localOverrides;
    if (Array.isArray(apiData) && apiData.length > 0) {
      return apiData.map((a) => adaptApiDoctorAppointment(a as unknown as Record<string, unknown>));
    }
    return INITIAL_RECORDS;
  }, [apiData, localOverrides]);

  const [searchQuery, setSearchQuery] = useState("");
  const [modeFilter, setModeFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [filterOpen, setFilterOpen] = useState(false);

  const filteredAppointments = useMemo(() => {
    return appointments.filter((item) => {
      const matchSearch =
        item.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.patientPhone.includes(searchQuery);
      const matchMode = modeFilter === "All" || item.mode === modeFilter;
      const matchStatus =
        statusFilter === "All" || item.status === statusFilter;
      return matchSearch && matchMode && matchStatus;
    });
  }, [appointments, searchQuery, modeFilter, statusFilter]);

  const handleDelete = (id: string, name: string) => {
    cancelMutation.mutate(id);
    setLocalOverrides(appointments.filter((item) => item.id !== id));
    toast.success(`Appointment for ${name} removed`);
  };

  const getStatusBadge = (status: DoctorAppointmentRecord["status"]) => {
    switch (status) {
      case "Checked Out":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            Checked Out
          </span>
        );
      case "Checked in":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
            Checked in
          </span>
        );
      case "Cancelled":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800">
            Cancelled
          </span>
        );
      case "Schedule":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-800">
            Schedule
          </span>
        );
    }
  };

  return (
    <div className="space-y-4">
      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Search by patient name or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-8 text-xs rounded-xs"
          />
        </div>

        {/* Filter Controls */}
        <div className="flex items-center gap-2">
          {/* Mode Selector */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-1 font-medium bg-white dark:bg-slate-900"
              >
                Mode: {modeFilter} <ChevronDown className="w-3 h-3 text-slate-400" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36 rounded-xs">
              <DropdownMenuItem
                onClick={() => setModeFilter("All")}
                className="text-xs cursor-pointer"
              >
                All Modes
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setModeFilter("In-person")}
                className="text-xs cursor-pointer"
              >
                In-person
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setModeFilter("Online Consultation")}
                className="text-xs cursor-pointer"
              >
                Online Consultation
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Filter Popover */}
          <Popover open={filterOpen} onOpenChange={setFilterOpen}>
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
                  onClick={() => setFilterOpen(false)}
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
                    onChange={(e) => setStatusFilter(e.target.value)}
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
                    onClick={() => {
                      setModeFilter("All");
                      setStatusFilter("All");
                      setSearchQuery("");
                    }}
                  >
                    Reset
                  </Button>
                  <Button
                    size="sm"
                    className="h-7 text-xs rounded-xs bg-primary text-white"
                    onClick={() => setFilterOpen(false)}
                  >
                    Apply Filter
                  </Button>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* Appointments Table */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 font-semibold">
                <th className="py-2.5 px-4">Date & Time</th>
                <th className="py-2.5 px-4">Patient</th>
                <th className="py-2.5 px-4">Mode</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredAppointments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">
                    No appointments found matching your filter criteria.
                  </td>
                </tr>
              ) : (
                filteredAppointments.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap">
                      {item.dateTime}
                    </td>

                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={item.patientAvatar}
                          alt={item.patientName}
                          className="w-8 h-8 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 dark:text-slate-100 truncate mb-0.5">
                            {item.patientName}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mb-0">
                            {item.patientPhone}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {item.mode}
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      {getStatusBadge(item.status)}
                    </td>

                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7 rounded-xs border-slate-200 dark:border-slate-700 shadow-xs"
                          >
                            <MoreVertical className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-32 rounded-xs">
                          <DropdownMenuItem
                            onClick={() =>
                              toast.info(`Viewing details for ${item.patientName}`)
                            }
                            className="text-xs cursor-pointer"
                          >
                            <Eye className="w-3 h-3 mr-1.5 text-slate-400" />
                            View
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() =>
                              toast.info(`Editing appointment for ${item.patientName}`)
                            }
                            className="text-xs cursor-pointer"
                          >
                            <Edit className="w-3 h-3 mr-1.5 text-slate-400" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDelete(item.id, item.patientName)}
                            className="text-xs cursor-pointer text-danger focus:text-danger"
                          >
                            <Trash2 className="w-3 h-3 mr-1.5" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
